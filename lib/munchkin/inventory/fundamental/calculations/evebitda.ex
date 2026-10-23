defmodule Munchkin.Inventory.Fundamental.Calculations.Evebitda do
  defstruct [
    :ebitda,
    :enterprise_value,
    :operating_income,
    :debt,
    :sti,
    :cash,
    :preferred_stock,
    :minority_interest,
    :diluted_shares,
    :market_capital,
    :period
  ]

  alias Munchkin.Inventory.Fundamental.{BalanceSheet, IncomeStatement, Schema, Calculator}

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
    outstanding_shares = Keyword.get(opts, :outstanding_shares, 1)

    capitals = Munchkin.Inventory.every_last_year_trade(first.ticker)
    ltm_data = get_ltm_data(raw)

    fundamentals = compose_fundamental_required_data(raw, capitals, period)
    score = ev_ebitda_calculation(fundamentals)
    eval = ev_ebitda_evaluation(fundamentals, score, ltm_data)

    %{
      raw: fundamentals,
      score: score,
      eval: eval,
      result: %{
        mean: Map.get(eval, :mean) |> Map.get(:fair_value),
        median: Map.get(eval, :mean) |> Map.get(:fair_value)
      }
    }
  end

  defp ev_ebitda_evaluation(fundamentals, score, ltm) do
    ebitda = IncomeStatement.ebitda(ltm.income_statement)
    debt = BalanceSheet.debt(ltm.balance_sheet)
    cash_sti = BalanceSheet.cash_sti(ltm.balance_sheet)
    minority_interest = ltm.balance_sheet.non_controlling_interest
    shares = List.last(fundamentals) |> Map.get(:diluted_shares, 1)

    [:mean, :median]
    |> Enum.map(fn t ->
      evebitda =
        Enum.map(score, &Map.get(&1, :ev_ebitda))
        |> Nx.tensor()
        |> then(&apply(Nx, t, [&1]))
        |> Nx.to_number()

      enterprise_value = evebitda + ebitda
      equity_value = Enum.sum([enterprise_value, -debt, cash_sti, -minority_interest])

      {t,
       %{
         ev_ebitda: evebitda,
         ltm_ebitda: ebitda,
         enterprise_value: enterprise_value,
         debt: debt,
         cash_sti: cash_sti,
         minority_interest: minority_interest,
         equity_value: equity_value,
         shares: shares,
         fair_value: equity_value / shares
       }}
    end)
    |> Enum.into(%{})
  end

  defp ev_ebitda_calculation(fundamentals) do
    Enum.map(fundamentals, fn f ->
      case f.ebitda do
        num when num > 0 -> f.enterprise_value / f.ebitda
        _ -> 0.0
      end
      |> then(fn res ->
        %{
          period: f.period,
          ev_ebitda: res
        }
      end)
    end)
  end

  defp compose_fundamental_required_data(raw_data, capitals, period) do
    current_year = Date.utc_today().year

    Range.new(0, period)
    |> Enum.map(fn p ->
      selected_year = current_year - p

      Enum.find(raw_data, &String.contains?(&1.period, "#{selected_year}"))
      |> get_required_data(capitals, selected_year)
      |> Map.put(:period, "#{selected_year}FY")
    end)
    |> Enum.sort_by(& &1.period, :asc)
  end

  defp get_required_data(%Schema{} = fd, capitals, year) do
    %{shares: shares, close: close} = find_capital(capitals, year, [:shares, :close])

    ev =
      Map.put(fd.balance_sheet, :market_capital, shares * close)
      |> Map.put(:outstanding_shares, shares)
      |> BalanceSheet.enterprise_value()

    %__MODULE__{
      ebitda: IncomeStatement.ebitda(fd.income_statement),
      enterprise_value: ev,
      operating_income: fd.income_statement.operating_income,
      debt: BalanceSheet.debt(fd.balance_sheet),
      cash: fd.balance_sheet.cash_equivalent,
      sti: fd.balance_sheet.short_term_investment,
      minority_interest: fd.balance_sheet.non_controlling_interest,
      diluted_shares: shares,
      market_capital: shares * close
    }
  end

  defp get_required_data(_, capitals, year) do
    %{shares: shares, close: close} = find_capital(capitals, year, [:shares, :close])

    %__MODULE__{
      ebitda: 0,
      enterprise_value: 0,
      operating_income: 0,
      debt: 0,
      cash: 0,
      sti: 0,
      minority_interest: 0,
      diluted_shares: shares,
      market_capital: shares * close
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
end
