defmodule Munchkin.Inventory.Fundamental.Calculations.DDM do
  defstruct [
    :period,
    :dps,
    :retention_rate,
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

  def params do
    [
      growth_rate: 0.05,
      decay_rate: 0.2,
      sustainable_growth_rate: 0.0,
      cost_of_equity: 0.06
    ]
  end

  def name do
    %{
      long: "Dividend Discount Model",
      short: "DDM"
    }
  end

  def calculate(ticker_or_fundamental_data, opts \\ [])

  def calculate(ticker, opts) when is_bitstring(ticker) do
    curr_year = Date.utc_today().year
    params = Keyword.drop(opts, [:current_price, :outstanding_shares])
    period = Keyword.get(opts, :period, 10)
    start = curr_year - (period + 1)
    last_trade = Munchkin.Inventory.get_last_trade_history(ticker)

    options =
      Keyword.put(params, :current_price, last_trade.close)
      |> Keyword.put(:outstanding_shares, last_trade.shares)

    Munchkin.Inventory.get_fundamental_data(ticker, start..curr_year, ltm: true, type: "yearly")
    |> calculate(options)
  end

  def calculate([first | _] = raw, opts) do
    period = Keyword.get(opts, :period, 10)
    outstanding_shares = Keyword.get(opts, :outstanding_shares, 1)
    current_price = Keyword.get(opts, :current_price, 1)
    growth_rate = Keyword.get(opts, :growth_rate, 0.05)
    decay_rate = Keyword.get(opts, :decay_rate, 0.2)
    cost_of_equity = Keyword.get(opts, :cost_of_equity, 0.06)
    sustainable_growth_rate = Keyword.get(opts, :sustainable_growth_rate, 0.0)

    capitals = Munchkin.Inventory.every_last_year_trade(first.ticker)

    ltm_data = get_ltm_data(raw)
    fundamentals = compose_fundamental_required_data(raw, capitals, period, ltm_data)
    rolling = calculate_rolling_period(fundamentals, period)
    score = calculate_model_score(fundamentals, period, growth_rate, decay_rate)
    eval = calculate_evaluation(score, period, cost_of_equity, sustainable_growth_rate)

    %{
      raw: fundamentals,
      rolling: rolling,
      score: score,
      evaluation: eval,
      period: period,
      result: Map.get(eval, :fair_value)
    }
  end

  defp calculate_evaluation(scores, period, discount, sustainable_growth_rate) do
    current_year = Date.utc_today().year

    raw = Enum.reject(scores, fn %{period: p} -> p < current_year end)
    last_val = List.last(raw)

    sum_pv =
      Enum.map(raw, &Map.get(&1, :dps)) |> Calculator.net_present_value(discount)

    terminal_value =
      Map.get(last_val, :dps, 0) * (1 + sustainable_growth_rate) /
        (discount - sustainable_growth_rate) / :math.pow(1 + discount, period)

    fair_value = sum_pv + terminal_value

    %{
      sum_pv: sum_pv,
      terminal_value: terminal_value,
      fair_value: fair_value
    }
  end

  defp calculate_model_score(fundamentals, period, growth_rate, decay_rate) do
    half = period / 2
    current_year = Date.utc_today().year

    selected_fd =
      Enum.reject(fundamentals, &String.contains?(&1.period, ["LTM", to_string(current_year)]))

    prev_dps =
      selected_fd
      |> Enum.with_index(fn f, index ->
        %{
          period: get_number(f.period),
          dps: f.dps,
          growth: calculate_growth(f, index, Enum.at(selected_fd, index - 1))
        }
      end)

    max_projected =
      case length(prev_dps) do
        n when n >= period -> period
        n -> n
      end

    last_dps = Enum.find(prev_dps, fn %{period: p} -> p == current_year - 1 end)

    Range.new(0, max_projected - 1)
    |> Enum.reduce([last_dps], fn
      p, acc when p >= half ->
        last = List.first(acc)
        growth = growth_rate * :math.pow(1 - decay_rate, p + 1 - half)

        [
          %{
            period: current_year + p,
            growth: growth,
            dps: Map.get(last, :dps, 0) * growth
          }
          | acc
        ]

      p, acc ->
        last = List.first(acc)

        [
          %{
            period: current_year + p,
            growth: growth_rate,
            dps: Map.get(last, :dps, 0.0) * growth_rate
          }
          | acc
        ]
    end)
    |> :lists.merge(prev_dps)
    |> Enum.uniq_by(&Map.get(&1, :period))
    |> Enum.sort_by(&Map.get(&1, :period), :asc)
  end

  defp calculate_growth(_current, 0, _), do: 0.0

  defp calculate_growth(current, _, prev) do
    case prev.dps do
      num when num > 0 -> current.dps / num
      _ -> 0.0
    end
  end

  defp get_number(str) do
    String.replace(str, "FY", "")
    |> String.to_integer()
  end

  defp calculate_rolling_period(data, period) do
    Range.new(1, period)
    |> Enum.map(fn p ->
      Range.new(p, period)
      |> Enum.map(fn i ->
        curr = Enum.at(data, i) |> Map.get(:dps)

        Enum.at(data, i - p)
        |> Map.get(:dps)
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

    dps = Cashflow.dividend_per_share(data.cashflow, shares)

    %__MODULE__{
      outstanding_shares: shares,
      market_capital: market_cap,
      dps: dps,
      retention_rate: IncomeStatement.retention_rate(data.income_statement, dps)
    }
  end

  defp get_required_data(_, capitals, year) do
    %{shares: shares, close: close} = find_capital(capitals, year, [:shares, :close])
    market_cap = shares * close

    %__MODULE__{
      outstanding_shares: shares,
      market_capital: market_cap,
      dps: 0.0,
      retention_rate: 0.0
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
