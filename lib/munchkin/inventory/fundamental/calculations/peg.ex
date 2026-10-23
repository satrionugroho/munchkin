defmodule Munchkin.Inventory.Fundamental.Calculations.PEG do
  defstruct [:market_capital, :net_income, :diluted_shares, :price_earning, :growth, :period]

  alias Munchkin.Inventory.Fundamental.{Schema, Calculator}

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
    is_ltm_data = get_ltm_data(raw)

    fundamentals = compose_fundamental_required_data(raw, capitals, period)
    rolling_growth = calculate_rolling_growth(fundamentals, period)

    avg_growth =
      Enum.map(rolling_growth, &Map.get(&1, :mean)) |> Nx.tensor() |> Nx.mean() |> Nx.to_number()

    median_growth =
      Enum.map(rolling_growth, &Map.get(&1, :median))
      |> Nx.tensor()
      |> Nx.median()
      |> Nx.to_number()

    one_year_growth = Enum.at(rolling_growth, 0) |> Map.get(:data, [])

    peg_data =
      Enum.with_index(fundamentals, fn
        el, 0 ->
          Map.put(el, :growth, 0.0)

        el, index ->
          pe = Map.get(el, :price_earning, 0.0)

          case Enum.at(one_year_growth, index) do
            num when num != 0 and not is_nil(num) -> num * 100
            _ -> 0
          end
          |> then(fn
            0 -> Map.put(el, :growth, 0.0)
            res -> Map.put(el, :growth, pe / res)
          end)
      end)

    growth_data = Enum.map(peg_data, & &1.growth) |> Nx.tensor()
    mean = Nx.mean(growth_data) |> Nx.to_number()
    median = Nx.median(growth_data) |> Nx.to_number()

    net_income_ltm = is_ltm_data.net_income

    peg_mean = mean * avg_growth * 100 * net_income_ltm
    peg_median = median * median_growth * 100 * net_income_ltm

    %{
      raw: peg_data,
      rolling: rolling_growth,
      score: Enum.map(peg_data, &Map.take(&1, [:period, :price_earning, :growth])),
      evaluation: %{
        mean: %{
          multiplier: mean,
          value: peg_mean
        },
        median: %{
          multiplier: median,
          value: peg_median
        }
      },
      result: %{
        mean: peg_mean,
        median: peg_median
      }
    }
  end

  defp compose_fundamental_required_data(raw_data, capitals, period) do
    current_year = Date.utc_today().year

    Range.new(0, period)
    |> Enum.map(fn p ->
      selected_year = current_year - p
      cap = find_capital(capitals, selected_year, [:shares, :close])

      case Enum.find(raw_data, &String.contains?(&1.period, to_string(selected_year))) do
        %Munchkin.Inventory.Fundamental.Schema{} = f ->
          f.income_statement.net_income

        _ ->
          0
      end
      |> then(fn ni ->
        shares = Map.get(cap, :shares, 0)
        close = Map.get(cap, :close, 0)

        %__MODULE__{
          net_income: ni,
          diluted_shares: shares,
          market_capital: shares * close,
          period: "#{selected_year}FY",
          price_earning: calculate_pe(shares * close, ni)
        }
      end)
    end)
  end

  defp find_capital(capitals, year, keys) do
    Enum.find(capitals, fn %{date: d} ->
      d.year == year
    end)
    |> case do
      map when is_map(map) -> Map.take(map, keys)
      _ -> %{}
    end
  end

  defp calculate_pe(cap, ni) when ni > 0, do: cap / ni
  defp calculate_pe(_, _), do: 0

  defp calculate_rolling_growth(data, period) do
    raw = Enum.sort_by(data, & &1.period, :asc)

    Range.new(1, period)
    |> Enum.map(fn p ->
      Range.new(p, period)
      |> Enum.map(fn i ->
        prev = Enum.at(raw, i - p) |> get_net_income()
        curr = Enum.at(raw, i) |> get_net_income()

        case prev do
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

  defp get_net_income(data) when is_map(data) do
    Map.get(data, :net_income, 0)
  end

  defp get_net_income(_), do: 0

  defp get_ltm_data(raw) do
    Enum.find(raw, &String.contains?(&1.period, "LTM"))
    |> Map.get(:income_statement)
  end
end
