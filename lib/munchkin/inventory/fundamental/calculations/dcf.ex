defmodule Munchkin.Inventory.Fundamental.Calculations.DCF do
  defstruct [
    :period,
    :ebit,
    :cash_taxes_paid,
    :depreciation_and_amortization,
    :change_in_working_capital,
    :capex,
    :market_capital,
    :enterprise_value,
    :debt,
    :cash_sti,
    :non_controlling_interest,
    :tax_rate,
    :outstanding_shares,
    :operating_cashflow,
    :free_cashflow,
    :cashflow_to_firm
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
    cashflow_type = Keyword.get(opts, :type, :free_cashflow)
    growth_rate = Keyword.get(opts, :growth_rate, 0.05)
    decay_rate = Keyword.get(opts, :decay_rate, 0.2)
    period = Keyword.get(opts, :period, 10)
    outstanding_shares = Keyword.get(opts, :outstanding_shares, 1)
    current_price = Keyword.get(opts, :current_price, 1)
    wacc = Keyword.get(opts, :cost_of_equity, 0.06)
    sustain_growth_rate = Keyword.get(opts, :sustainable_growth_rate, 0.0)

    capitals = Munchkin.Inventory.every_last_year_trade(first.ticker)

    ltm_data = get_ltm_data(raw)
    fundamentals = compose_fundamental_required_data(raw, capitals, period, ltm_data)
    rolling = calculate_rolling_period(fundamentals, period, cashflow_type)
    score = calculate_model_score(fundamentals, cashflow_type, period, growth_rate, decay_rate)

    eval =
      calculate_evalutaion(score, ltm_data, outstanding_shares, wacc, sustain_growth_rate, period)

    %{
      raw: fundamentals,
      rolling: rolling,
      score: score,
      evaluation: eval,
      result: Map.get(eval, :fair_value),
      period: period
    }
  end

  defp calculate_evalutaion(scores, ltm, shares, discount, sustain_growth_rate, period) do
    current_year = Date.utc_today().year

    raw =
      Enum.reject(scores, fn %{period: p} ->
        p < current_year
      end)

    last_val = List.last(raw)

    sum_pv = Enum.map(raw, &Map.get(&1, :cashflow)) |> Calculator.net_present_value(discount)

    terminal_value =
      Map.get(last_val, :cashflow, 0) * (1 + sustain_growth_rate) /
        (discount - sustain_growth_rate) /
        :math.pow(1 + discount, period)

    enterprise_value = sum_pv + terminal_value
    debt = BalanceSheet.debt(ltm.balance_sheet) * -1
    cash_sti = BalanceSheet.cash_sti(ltm.balance_sheet)
    minority_interest = ltm.balance_sheet.non_controlling_interest * -1

    equity_value = Enum.sum([enterprise_value, debt, cash_sti, minority_interest])
    fair_value = equity_value / shares

    %{
      sum_pv: sum_pv,
      terminal_value: terminal_value,
      enterprise_value: enterprise_value,
      debt: debt,
      cash_sti: cash_sti,
      minority_interest: minority_interest,
      equity_value: equity_value,
      fair_value: fair_value,
      outstanding_shares: shares
    }
  end

  defp calculate_model_score(fundamentals, type, period, growth_rate, decay_rate) do
    half = period / 2
    current_year = Date.utc_today().year

    selected_fundamentals =
      Enum.reject(fundamentals, &String.contains?(&1.period, ["LTM", to_string(current_year)]))

    cashflows =
      selected_fundamentals
      |> Enum.with_index(fn f, index ->
        %{
          period: get_number(f.period),
          type: type,
          cashflow: get_cashflow_type(f, type),
          growth:
            calculate_growth_score(f, index, type, Enum.at(selected_fundamentals, index - 1))
        }
      end)
      |> Enum.sort_by(&Map.get(&1, :period), :asc)

    max_projected =
      case length(cashflows) do
        n when n >= period -> period
        n -> n
      end

    last_cf = List.last(cashflows)

    Range.new(0, max_projected - 1)
    |> Enum.reduce([last_cf], fn
      p, acc when p >= half ->
        last = List.first(acc)
        growth = growth_rate * :math.pow(1 - decay_rate, p + 1 - half)

        [
          %{
            period: current_year + p,
            type: type,
            growth: growth,
            cashflow: Map.get(last, :cashflow) * growth
          }
          | acc
        ]

      p, acc ->
        last = List.first(acc)

        [
          %{
            period: current_year + p,
            type: type,
            growth: growth_rate,
            cashflow: Map.get(last, :cashflow) * growth_rate
          }
          | acc
        ]
    end)
    |> :lists.merge(cashflows)
    |> Enum.uniq_by(&Map.get(&1, :period))
    |> Enum.sort_by(&Map.get(&1, :period), :asc)
  end

  defp get_cashflow_type(data, type) when is_atom(type) do
    Map.get(data, type, 0)
  end

  defp get_cashflow_type(data, "operating_cashflow"),
    do: get_cashflow_type(data, :operating_cashflow)

  defp get_cashflow_type(data, "free_cashflow"), do: get_cashflow_type(data, :free_cashflow)
  defp get_cashflow_type(data, "cashflow_to_firm"), do: get_cashflow_type(data, :cashflow_to_firm)
  defp get_cashflow_type(data, _), do: 0.0

  defp get_number(string) do
    String.replace(string, "FY", "")
    |> String.to_integer()
  end

  defp calculate_growth_score(_data, 0, _, _), do: 0.0

  defp calculate_growth_score(current, _, type, prev) do
    curr = Map.get(current, type)

    case Map.get(prev, type) do
      num when num > 0 -> curr / num
      _ -> 0.0
    end
  end

  defp calculate_rolling_period(data, period, type) do
    Range.new(1, period)
    |> Enum.map(fn p ->
      Range.new(p, period)
      |> Enum.map(fn i ->
        curr = Enum.at(data, i) |> get_rolling_data(type)

        Enum.at(data, i - p)
        |> get_rolling_data(type)
        |> case do
          num when num > 0 -> curr / num
          _ -> 0.0
        end
      end)
      |> then(fn res ->
        ten = Nx.tensor(res)

        %{
          name: "#{p}Y Rolling",
          data: flatten(res, period),
          mean: Nx.mean(ten) |> Nx.to_number(),
          median: Nx.median(ten) |> Nx.to_number()
        }
      end)
    end)
  end

  defp flatten(data, period) do
    res = :lists.reverse(data)

    Range.new(0, period - 1)
    |> Enum.map(fn i ->
      case Enum.at(res, i) do
        data when not is_nil(data) -> data
        _ -> nil
      end
    end)
    |> :lists.reverse()
  end

  defp compose_fundamental_required_data(fundamentals, capitals, period, ltm) do
    current_year = Date.utc_today().year

    Range.new(0, period)
    |> Enum.map(fn p ->
      selected_year = current_year - p

      Enum.find(fundamentals, &String.contains?(&1.period, "#{selected_year}"))
      |> get_required_data(capitals, selected_year)
      |> Map.put(:period, "#{selected_year}FY")
    end)
    |> then(fn data ->
      ltm_data = get_required_data(ltm, capitals, current_year) |> Map.put(:period, "LTM")
      [ltm_data | data]
    end)
    |> Enum.sort_by(& &1.period, :asc)
  end

  defp get_required_data(%Schema{} = data, capitals, year) do
    %{shares: shares, close: close} = find_capital(capitals, year, [:shares, :close])
    market_cap = shares * close

    balance_sheet =
      Map.put(data.balance_sheet, :market_capital, market_cap)
      |> Map.put(:outstanding_shares, shares)

    ebit = IncomeStatement.ebit(data.income_statement)

    %__MODULE__{
      ebit: ebit,
      cash_taxes_paid: data.balance_sheet.deferred_tax_liabilities,
      depreciation_and_amortization: data.balance_sheet.depreciation_and_amortization,
      change_in_working_capital: data.cashflow.change_in_cash,
      capex: data.cashflow.capex,
      market_capital: market_cap,
      enterprise_value: BalanceSheet.enterprise_value(balance_sheet),
      debt: BalanceSheet.debt(balance_sheet),
      cash_sti: BalanceSheet.cash_sti(balance_sheet),
      non_controlling_interest: balance_sheet.non_controlling_interest,
      outstanding_shares: shares,
      tax_rate: nil,
      operating_cashflow: data.cashflow.net_cash_operating,
      free_cashflow: Cashflow.free_cashflow(data.cashflow),
      cashflow_to_firm: Cashflow.cashflow_to_firm(data.cashflow, ebit)
    }
  end

  defp get_required_data(_, capitals, year) do
    %{shares: shares, close: close} = find_capital(capitals, year, [:shares, :close])
    market_cap = shares * close

    %__MODULE__{
      ebit: 0.0,
      cash_taxes_paid: 0,
      depreciation_and_amortization: 0,
      change_in_working_capital: 0,
      capex: 0,
      market_capital: market_cap,
      enterprise_value: 0,
      debt: 0,
      cash_sti: 0,
      non_controlling_interest: 0,
      outstanding_shares: shares,
      tax_rate: nil,
      operating_cashflow: 0,
      free_cashflow: 0,
      cashflow_to_firm: 0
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

  defp get_ltm_data(raw) do
    Enum.find(raw, &String.contains?(&1.period, "LTM"))
  end

  defp get_rolling_data(data, type) do
    Map.get(data, type, 0)
  end
end
