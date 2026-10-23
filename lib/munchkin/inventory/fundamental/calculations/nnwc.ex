defmodule Munchkin.Inventory.Fundamental.Calculations.NNWC do
  defstruct [
    :period,
    :cash,
    :sti,
    :total_receivable,
    :inventory,
    :total_liabilities,
    :outstanding_shares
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

    fundamentals = compose_fundamental_required_data(raw, capitals, period, ltm_data)
    model_input = model_inputs(fundamentals)
    model_score = calculate_score(model_input)

    result =
      Enum.find(model_score, fn %{period: p} -> p == "LTM" end)
      |> case do
        map when is_map(map) -> Map.get(map, :fair_value, 0.0)
        _ -> 0.0
      end

    %{
      raw: fundamentals,
      inputs: model_input,
      score: model_score,
      result: result
    }
  end

  defp calculate_score(inputs) do
    Enum.map(inputs, fn i ->
      Map.take(i, [:cash_and_marketable_sec, :receivable, :inventory])
      |> Map.values()
      |> Enum.sum()
      |> then(fn res ->
        res - Map.get(i, :total_liabilities, 0)
      end)
      |> then(fn res ->
        case i.outstanding_shares do
          num when num > 0 -> res / num
          _ -> 0.0
        end
        |> then(fn fair ->
          %{
            result: res,
            fair_value: fair,
            period: i.period
          }
        end)
      end)
    end)
  end

  defp model_inputs(fundamentals) do
    Enum.map(fundamentals, fn f ->
      %{
        cash_and_marketable_sec: f.cash + f.sti,
        receivable: f.total_receivable * 0.75,
        inventory: f.inventory * 0.5,
        total_liabilities: f.total_liabilities,
        outstanding_shares: f.outstanding_shares,
        period: f.period
      }
    end)
  end

  defp compose_fundamental_required_data(raw_data, capitals, period, ltm) do
    current_year = Date.utc_today().year

    Range.new(0, period)
    |> Enum.map(fn p ->
      selected_year = current_year - p

      Enum.find(raw_data, &String.contains?(&1.period, "#{selected_year}"))
      |> get_required_data(capitals, selected_year)
      |> Map.put(:period, "#{selected_year}FY")
    end)
    |> then(fn data ->
      ltm_data = get_required_data(ltm, capitals, current_year) |> Map.put(:period, "LTM")
      [ltm_data | data]
    end)
    |> Enum.sort_by(& &1.period, :asc)
  end

  defp get_required_data(%Schema{} = fd, capitals, year) do
    %{shares: shares} = find_capital(capitals, year, [:shares])

    %__MODULE__{
      cash: fd.balance_sheet.cash_equivalent,
      sti: fd.balance_sheet.short_term_investment,
      total_receivable: BalanceSheet.total_receivable(fd.balance_sheet),
      inventory: fd.balance_sheet.inventories,
      total_liabilities: fd.balance_sheet.total_liabilities,
      outstanding_shares: shares
    }
  end

  defp get_required_data(_, capitals, year) do
    %{shares: shares} = find_capital(capitals, year, [:shares])

    %__MODULE__{
      cash: 0,
      sti: 0,
      total_receivable: 0,
      inventory: 0,
      total_liabilities: 0,
      outstanding_shares: shares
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
