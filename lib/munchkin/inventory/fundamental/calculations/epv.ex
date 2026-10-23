defmodule Munchkin.Inventory.Fundamental.Calculations.EPV do
  defstruct [
    :period,
    :ebit,
    :off_charges,
    :sga,
    :rnd,
    :depreciation_and_amortization,
    :capex,
    :cash,
    :sti,
    :total_assets,
    :goodwill,
    :total_sales,
    :tax_rate,
    :marketing_expenses,
    :marketing_expenses_of_sales,
    :non_interest_liabilities,
    :interest_liabilities,
    :outstanding_shares,
    :market_capital
  ]

  alias Munchkin.Inventory.Fundamental.{
    BalanceSheet,
    Cashflow,
    IncomeStatement,
    Schema,
    Calculator
  }

  def calculate(ticker_or_fundamental_data, opts \\ [])

  def calculate(ticker, opts) when is_bitstring(ticker) do
    curr_year = Date.utc_today().year
    params = Keyword.drop(opts, [:current_price, :outstanding_shares])
    period = Keyword.get(opts, :period, 10)
    start = curr_year - (period + 1)
    last_trade = Munchkin.Inventory.get_last_trade_history(ticker)

    options =
      Keyword.put(params, :current_price, Decimal.to_integer(last_trade.close))
      |> Keyword.put(:outstanding_shares, Decimal.to_integer(last_trade.shares))

    Munchkin.Inventory.get_fundamental_data(ticker, start..curr_year, ltm: true, type: "yearly")
    |> calculate(options)
  end

  def calculate([first | _] = raw, opts) do
    period = Keyword.get(opts, :period, 10)
    last_year = Date.utc_today().year - 1

    capitals = Munchkin.Inventory.every_last_year_trade(first.ticker)
    fundamentals = compose_fundamental_required_data(raw, capitals, period)
    inputs = compose_model_inputs(fundamentals, opts)
    score = calculate_model_score(inputs)
    shares = List.last(fundamentals) |> Map.get(:outstanding_shares, 1)

    last_score =
      Enum.find(score, fn %{period: p} -> String.contains?(p, to_string(last_year)) end)
      |> case do
        map when is_map(map) -> map
        _ -> %{}
      end

    last_epv = last_score |> Map.get(:epv, 0)
    last_rep = last_score |> Map.get(:reproduction_value, 0)

    %{
      raw: fundamentals,
      inputs: inputs,
      score: score,
      result: %{
        asset: last_rep / shares,
        income: last_epv / shares
      }
    }
  end

  defp calculate_model_score(inputs) do
    Enum.map(inputs, fn i ->
      epv = Map.get(i, :adjusted_epv, %{}) |> Map.get(:value, 0)
      reproduction_value = Map.get(i, :reproduction_value, %{}) |> Map.get(:value, 0)
      difference = epv - reproduction_value

      moat =
        case difference do
          d when d > 0 -> true
          _ -> false
        end

      %{
        reproduction_value: reproduction_value,
        epv: epv,
        difference: difference,
        moat?: moat,
        period: Map.get(i, :period)
      }
    end)
  end

  defp compose_model_inputs(fundamentals, opts) do
    capex_maintenance = Keyword.get(opts, :capex_maintenance, 0.25)
    cost_of_equity = Keyword.get(opts, :cost_of_equity, 0.06)
    cash_required_rate = Keyword.get(opts, :cash_of_operation, 0.02)

    Enum.with_index(fundamentals, fn
      elem, index when index > 2 ->
        normalized_income = calculate_normalized_income(elem, opts)
        capex_adjusted = capex_maintenance * elem.capex
        unadjusted_epv = (capex_adjusted + Map.get(normalized_income, :total)) / cost_of_equity
        cash_in_excess = (elem.cash + elem.sti - elem.total_sales) * cash_required_rate
        adjusted_epv = Enum.sum([unadjusted_epv, cash_in_excess, elem.interest_liabilities])

        reproduction_value =
          calculate_reproduction_value(
            [elem, Enum.at(fundamentals, index - 1), Enum.at(fundamentals, index - 2)],
            opts
          )

        %{
          unadjusted_epv: %{
            value: unadjusted_epv,
            capex_maintenance: capex_adjusted
          },
          adjusted_epv: %{
            interest_bearing: elem.interest_liabilities,
            cash_in_excess: cash_in_excess,
            value: adjusted_epv
          },
          normalized_income: normalized_income,
          reproduction_value: reproduction_value,
          period: elem.period
        }

      elem, _ ->
        %{
          unadjusted_epv: %{
            value: 0,
            capex_maintenance: 0
          },
          adjusted_epv: %{
            interest_bearing: 0,
            cash_in_excess: 0,
            value: 0
          },
          normalized_income: %{},
          reproduction_value: %{},
          period: elem.period
        }
    end)
  end

  defp calculate_reproduction_value([current | _last] = related_data, opts) do
    goodwill_rate = Keyword.get(opts, :goodwill_reproduction_value, 0.0)
    rnd_value = Keyword.get(opts, :research_development_value, 0.8)
    non_interest_value = Keyword.get(opts, :non_interest_value, 1)
    cash_required_rate = Keyword.get(opts, :cash_of_operation, 0.02)

    average_sales =
      Enum.map(related_data, & &1.marketing_expenses_of_sales)
      |> Nx.tensor()
      |> Nx.mean()
      |> Nx.to_number()

    rnd_data = Enum.reduce(related_data, 0, &Kernel.+(&1.rnd, &2)) * rnd_value
    non_interest_liabilities = current.non_interest_liabilities * non_interest_value
    cash_in_excess = current.cash + current.sti - cash_required_rate * current.total_sales

    temp = %{
      total_assets: current.total_assets,
      goodwill: current.goodwill * goodwill_rate * -1,
      marketing_expenses: current.total_sales * average_sales,
      rnd: rnd_data,
      non_interest_liabilities: non_interest_liabilities,
      cash_in_excess: cash_in_excess
    }

    total = Map.values(temp) |> Enum.sum()

    Map.put(temp, :total, total)
  end

  defp calculate_normalized_income(related_data, opts) do
    average_da = Keyword.get(opts, :average_depreciation_and_amortization, 0.25)
    average_sga = Keyword.get(opts, :average_general_administration, 0.25)
    average_rnd = Keyword.get(opts, :average_research_and_development, 0.25)

    tax_rate =
      case related_data.tax_rate do
        num when is_number(num) -> -num
        _ -> 0
      end

    temp = %{
      ebit: related_data.ebit,
      off_charges: related_data.off_charges,
      sga: related_data.sga * average_sga,
      rnd: related_data.rnd * average_rnd,
      depreciation_and_amortization: related_data.depreciation_and_amortization * average_da,
      tax_rate: tax_rate
    }

    total = Map.values(temp) |> Enum.sum()

    Map.put(temp, :total, total)
  end

  defp compose_fundamental_required_data(fundamentals, capitals, period) do
    current_year = Date.utc_today().year

    Range.new(0, period)
    |> Enum.map(fn p ->
      selected_year = current_year - p

      Enum.find(fundamentals, &String.contains?(&1.period, "#{selected_year}"))
      |> get_required_data(capitals, selected_year)
      |> Map.put(:period, "#{selected_year}FY")
    end)
    |> Enum.sort_by(& &1.period, :asc)
  end

  defp get_required_data(%Schema{} = data, capitals, year) do
    %{shares: shares, close: close} = find_capital(capitals, year, [:shares, :close])
    market_cap = shares * close

    ebit = IncomeStatement.ebit(data.income_statement)

    marketing_expenses_of_sales =
      case data.income_statement.revenue do
        num when num > 0 -> 0 / num
        _ -> 0
      end

    %__MODULE__{
      ebit: ebit,
      off_charges: 0,
      sga: data.income_statement.general_administrative,
      rnd: data.income_statement.research_development,
      depreciation_and_amortization: data.income_statement.depreciation_and_amortization,
      capex: data.cashflow.capex,
      cash: data.balance_sheet.cash_equivalent,
      sti: data.balance_sheet.short_term_investment,
      total_assets: data.balance_sheet.total_assets,
      goodwill: data.balance_sheet.intangible_assets,
      tax_rate: data.balance_sheet.deferred_tax_assets,
      total_sales: data.income_statement.revenue,
      marketing_expenses: 0,
      marketing_expenses_of_sales: marketing_expenses_of_sales,
      interest_liabilities: 0,
      non_interest_liabilities: 0,
      outstanding_shares: shares,
      market_capital: market_cap
    }
  end

  defp get_required_data(_, capitals, year) do
    %{shares: shares, close: close} = find_capital(capitals, year, [:shares, :close])
    market_cap = shares * close

    %__MODULE__{
      ebit: 0,
      off_charges: 0,
      sga: 0,
      rnd: 0,
      depreciation_and_amortization: 0,
      capex: 0,
      cash: 0,
      sti: 0,
      total_assets: 0,
      goodwill: 0,
      total_sales: 0,
      marketing_expenses: 0,
      marketing_expenses_of_sales: 0,
      interest_liabilities: 0,
      non_interest_liabilities: 0,
      outstanding_shares: shares,
      market_capital: market_cap
    }
  end

  defp find_capital(capitals, year, keys) do
    Enum.find(capitals, fn %{date: d} ->
      d.year == year
    end)
    |> case do
      map when is_map(map) -> Map.take(map, keys)
      _ -> %{close: 0, shares: 0}
    end
  end
end
