defmodule Munchkin.Inventory.Technical.Momentum do
  alias Munchkin.Inventory.Technical.Dataframe, as: D
  alias Explorer.DataFrame, as: DF
  alias Explorer.Series

  def roc(df, n) do
    prev_close = D.shift(df, "close", n)

    Series.divide(df["close"], prev_close)
    |> Series.subtract(1)
    |> Series.multiply(100)
    |> then(&DF.put(df, "ROC", &1))
  end

  def rsi(df, n \\ 14) do
    delta =
      D.shift(df, "close", 1)
      |> then(&Series.subtract(df["close"], &1))

    up = Series.clip(delta, 0, Float.max_finite())
    down = Series.clip(delta, Float.min_finite(), 0) |> Series.abs()

    ma_up = Series.window_mean(up, n)
    ma_down = Series.window_mean(down, n)

    Series.divide(ma_up, ma_down)
    |> Series.add(1)
    |> then(&Series.divide(100, &1))
    |> then(&Series.subtract(100, &1))
    |> then(&DF.put(df, "RSI_#{n}", &1))
  end

  def sma(df, n) do
    if !D.has_key?(df, "close") do
      raise ArgumentError, message: "Dataframe not have specified column"
    end

    Series.window_mean(df["close"], n)
    |> then(&DF.put(df, "SMA_#{n}", &1))
  end

  def ema(df, [_short | _rest] = periods) do
    Enum.reduce(periods, df, fn x, acc ->
      ema(acc, x)
    end)
  end

  def ema(df, n) do
    if !D.has_key?(df, "close") do
      raise ArgumentError, message: "Dataframe not have specified column"
    end

    alpha = 2 / (n + 1)

    Series.ewm_mean(df["close"],
      min_periods: 0,
      alpha: alpha,
      adjust: false,
      ignore_nils: false
    )
    |> then(&DF.put(df, "EMA_#{n}", &1))
  end

  def macd(df, opts \\ []) do
    short = Keyword.get(opts, :short, 12)
    long = Keyword.get(opts, :long, 26)
    signal = Keyword.get(opts, :signal, 9)

    new_df =
      Enum.reduce([short, long], df, fn {d, acc} ->
        ema(acc, d)
      end)
      |> trending_distance(keys: ["EMA_#{short}", "EMA_#{long}"], signal: signal)

    sign =
      Series.ewm_mean(new_df["TrendingDistance"], alpha: 2 / (signal + 1), adjust: false)

    histo = Series.subtract(new_df["TrendingDistance"], sign)

    DF.new(%{
      date: df["date"],
      macd: new_df["TrendingDistance"],
      signal: sign,
      histogram: histo
    })
  end

  def rvold(df, opts \\ []) do
    period = Keyword.get(opts, :period, 14)
    rvold_period = Keyword.get(opts, :rvold_period, period)

    case Keyword.get(opts, :type, :mean) do
      :std -> Series.window_standard_deviation(df["volume"], rvold_period)
      _ -> Series.window_mean(df["volume"], period)
    end
    |> then(&Series.divide(df["volume"], &1))
    |> then(&DF.put(df, "RVOLD_#{rvold_period}", &1))
  end

  def trending_distance(df, opts \\ []) do
    required_keys = ["Long_MA", "Short_MA"]
    needed_keys = Keyword.get(opts, :keys, required_keys)
    keys = DF.names()

    Enum.reduce(needed_keys, true, fn {key, acc} ->
      Enum.member?(keys, key)
      |> Kernel.&&(acc)
    end)
    |> case do
      true ->
        do_calculate_trending_distance(df, keys, opts)

      _ ->
        :logger.error("cannot calculate the trending distance")
        df
    end
  end

  defp do_calculate_trending_distance(df, [first, last], opts) do
    Series.subtract(df[first], df[last])
    |> then(&DF.put(df, "TrendingDistance", &1))
  end

  def slope(df, column) do
    case D.has_key?(df, column) do
      true ->
        D.shift(df, column)
        |> then(&Series.subtract(df[column], &1))
        |> then(&DF.put(df, "Slope_#{column}", &1))

      _ ->
        :logger.error("cannot calculate slope for #{inspect(column)}")
        df
    end
  end

  def slopes(df, [_ | _] = columns) do
    Enum.reduce(columns, df, fn c, acc ->
      slope(acc, c)
    end)
  end

  def slopes(df, col), do: slopes(df, [col])
end
