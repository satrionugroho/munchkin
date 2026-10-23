defmodule Munchkin.Inventory.Fundamental.Calculations.BGF do
  defstruct [
    :period,
    :net_income,
    :outstanding_shares,
    :price,
    :market_capital,
    :diluted_eps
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
    growth_rate = Keyword.get(opts, :growth_rate, 0.16)

    capitals = Munchkin.Inventory.every_last_year_trade(first.ticker)

    fundamentals = compose_fundamental_required_data(raw, capitals, period)
    rolling = calculate_rolling_period(fundamentals, period)
    score = calculate_model_score(fundamentals, period, growth_rate)
    eval = calculate_evaluation(score, rolling, opts)

    %{
      raw: fundamentals,
      rolling: rolling,
      score: score,
      evaluation: eval,
      result: Map.get(eval, :fair_value)
    }
  end

  defp calculate_evaluation(scores, rolling, opts) do
    pe_stock = Keyword.get(opts, :pe_stock, 7.0)
    multiplier = Keyword.get(opts, :growth_multiplier, 1.0)
    minimum_return = Keyword.get(opts, :minimum_return, 0.044)
    corporate_bond = Keyword.get(opts, :corporate_bond_rate, 0.024)
    growth_rate = calculate_growth_from_rolling(rolling, opts)

    current_year = Date.utc_today().year

    last_year = Enum.find(scores, fn %{period: p} -> p == current_year end)

    pe_growth = growth_rate * multiplier * 100
    adjustment = minimum_return / corporate_bond

    %{
      last_diluted: last_year.diluted_eps,
      pe_stock_growth: pe_stock,
      pe_growth: pe_growth,
      total_pe: pe_growth + pe_stock,
      yield_adjustment: adjustment,
      fair_value: last_year.diluted_eps * adjustment * (pe_growth + pe_stock)
    }
  end

  defp calculate_growth_from_rolling(rolling, opts) do
    method = Keyword.get(opts, :method, :mean)

    Enum.map(rolling, &Map.get(&1, method))
    |> Nx.tensor()
    |> then(&apply(Nx, method, [&1]))
    |> Nx.to_number()
    |> case do
      num when num > 0 -> num
      _ -> Keyword.get(opts, :growth_rate, 0.2)
    end
  end

  defp calculate_model_score(fundamentals, period, growth_rate) do
    current_year = Date.utc_today().year

    selected_fd =
      Enum.reject(fundamentals, &String.contains?(&1.period, ["LTM", to_string(current_year)]))

    prev_eps =
      selected_fd
      |> Enum.with_index(fn f, index ->
        %{
          period: get_number(f.period),
          eps: f.diluted_eps,
          growth: calculate_growth(f, index, Enum.at(selected_fd, index - 1))
        }
      end)

    max_projected =
      case length(prev_eps) do
        n when n >= period -> period
        n -> n
      end

    last_eps = Enum.find(prev_eps, fn %{period: p} -> p == current_year - 1 end)

    Range.new(0, max_projected - 1)
    |> Enum.reduce([last_eps], fn
      p, acc ->
        last = List.first(acc)

        [
          %{
            period: current_year + p,
            growth: growth_rate,
            diluted_eps: Map.get(last, :diluted_eps, 0.0) * growth_rate
          }
          | acc
        ]
    end)
    |> :lists.merge(prev_eps)
    |> Enum.uniq_by(&Map.get(&1, :period))
    |> Enum.sort_by(&Map.get(&1, :period), :asc)
  end

  defp calculate_growth(_current, 0, _), do: 0.0

  defp calculate_growth(current, _, prev) do
    case prev.diluted_eps do
      num when num > 0 -> current.diluted_eps / num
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
        curr = Enum.at(data, i) |> Map.get(:diluted_eps)

        Enum.at(data, i - p)
        |> Map.get(:diluted_eps)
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

    diluted_eps =
      case shares do
        num when num > 0 -> data.income_statement.net_income / num
        _ -> 0.0
      end

    %__MODULE__{
      outstanding_shares: shares,
      market_capital: market_cap,
      net_income: data.income_statement.net_income,
      diluted_eps: diluted_eps,
      price: close
    }
  end

  defp get_required_data(_, capitals, year) do
    %{shares: shares, close: close} = find_capital(capitals, year, [:shares, :close])
    market_cap = shares * close

    %__MODULE__{
      outstanding_shares: shares,
      market_capital: market_cap,
      net_income: 0.0,
      diluted_eps: 0.0,
      price: close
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
