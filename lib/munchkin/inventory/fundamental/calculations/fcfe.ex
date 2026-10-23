defmodule Munchkin.Inventory.Fundamental.Calculations.FCFE do
  defstruct [
    :period,
    :net_income,
    :depreciation_and_amortization,
    :capex,
    :net_debt,
    :market_capital,
    :outstanding_shares,
    :fcfe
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
    growth_rate = Keyword.get(opts, :growth_rate, 0.05)
    decay_rate = Keyword.get(opts, :decay_rate, 0.2)
    period = Keyword.get(opts, :period, 10)
    outstanding_shares = Keyword.get(opts, :outstanding_shares, 1)
    sustain_growth_rate = Keyword.get(opts, :sustainable_growth_rate, 0.0)
    current_price = Keyword.get(opts, :current_price, 1)
    cost_of_equity = Keyword.get(opts, :cost_of_equity, 0.06)

    capitals = Munchkin.Inventory.every_last_year_trade(first.ticker)

    fundamentals = compose_fundamental_required_data(raw, capitals, period)
    rolling = calculate_rolling_period(fundamentals, period)
    score = calculate_model_score(fundamentals, period, growth_rate, decay_rate)

    eval =
      calculate_evalutaion(score, outstanding_shares, cost_of_equity, sustain_growth_rate, period)

    %{
      raw: fundamentals,
      rolling: rolling,
      score: score,
      evaluation: eval,
      result: Map.get(eval, :fair_value)
    }
  end

  defp calculate_evalutaion(scores, shares, discount, sustain_growth_rate, period) do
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

    equity_value = sum_pv + terminal_value
    fair_value = equity_value / shares

    %{
      sum_pv: sum_pv,
      terminal_value: terminal_value,
      equity_value: equity_value,
      fair_value: fair_value,
      outstanding_shares: shares
    }
  end

  defp calculate_model_score(fundamentals, period, growth_rate, decay_rate) do
    half = period / 2
    current_year = Date.utc_today().year

    selected_fundamentals =
      Enum.reject(fundamentals, &String.contains?(&1.period, ["LTM", to_string(current_year)]))

    cashflows =
      selected_fundamentals
      |> Enum.with_index(fn f, index ->
        %{
          period: get_number(f.period),
          cashflow: Map.get(f, :fcfe, 0),
          growth: calculate_growth_score(f, index, Enum.at(selected_fundamentals, index - 1))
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

  defp get_number(string) do
    String.replace(string, "FY", "")
    |> String.to_integer()
  end

  defp calculate_growth_score(_data, 0, _), do: 0.0

  defp calculate_growth_score(current, _, prev) do
    curr = Map.get(current, :fcfe)

    case Map.get(prev, :fcfe) do
      num when num > 0 -> curr / num
      _ -> 0.0
    end
  end

  defp calculate_rolling_period(data, period) do
    Range.new(1, period)
    |> Enum.map(fn p ->
      Range.new(p, period)
      |> Enum.map(fn i ->
        curr = Enum.at(data, i) |> Map.get(:fcfe)

        Enum.at(data, i - p)
        |> Map.get(:fcfe)
        |> case do
          num when num > 0 -> curr / num
          _ -> 0.0
        end
      end)
      |> then(fn res ->
        ten = Nx.tensor(res)

        %{
          name: "#{p}Y Rolling",
          data: res,
          mean: Nx.mean(ten) |> Nx.to_number(),
          median: Nx.median(ten) |> Nx.to_number()
        }
      end)
    end)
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

    fcfe =
      [
        data.income_statement.net_income,
        data.income_statement.depreciation_and_amortization,
        -data.cashflow.capex,
        data.cashflow.issuance_stocks
      ]
      |> Enum.sum()

    %__MODULE__{
      net_income: data.income_statement.net_income,
      depreciation_and_amortization: data.income_statement.depreciation_and_amortization,
      capex: data.cashflow.capex,
      net_debt: data.cashflow.issuance_stocks,
      fcfe: fcfe,
      market_capital: market_cap,
      outstanding_shares: shares
    }
  end

  defp get_required_data(_, capitals, year) do
    %{shares: shares, close: close} = find_capital(capitals, year, [:shares, :close])
    market_cap = shares * close

    %__MODULE__{
      net_income: -0,
      depreciation_and_amortization: 0,
      capex: 0,
      net_debt: 0,
      fcfe: 0,
      market_capital: market_cap,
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

  defp get_rolling_data(data, type) do
    Map.get(data, type, 0)
  end
end
