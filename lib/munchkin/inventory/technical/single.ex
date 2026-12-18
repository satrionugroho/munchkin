defmodule Munchkin.Inventory.Technical.Single do
  alias Munchkin.Inventory.Technical.Momentum
  alias Munchkin.Inventory.Technical.Dataframe, as: DF
  alias Explorer.{DataFrame, Series}

  def analyze(df, market, opts \\ []) do
    prepare_necessary_data(df, opts)
    |> calculate(market, opts)
  end

  defp prepare_necessary_data(df, opts) do
    short_momentum = Keyword.get(opts, :short_period, 7)
    long_momentum = Keyword.get(opts, :long_period, 14)

    DataFrame.sort_with(df, &[asc: &1["date"]], stable: true)
    |> DataFrame.distinct(["date"], keep_all: true)
    |> DF.return()
    |> Momentum.ema([short_momentum, long_momentum])
    |> DF.window_max("high", short_momentum, min_periods: 5)
    |> DF.green_bar()
    |> calculate_high_low_change("High_#{short_momentum}")
    |> Momentum.rvold(period: long_momentum)
    |> Momentum.slopes(["EMA_#{short_momentum}", "EMA_#{long_momentum}"])
    |> calculate_convictions(opts)
  end

  defp calculate_high_low_change(df, key) do
    Series.subtract(df["close"], df[key])
    |> Series.divide(df[key])
    |> then(&Explorer.DataFrame.put(df, "CloseHigh", &1))
  end

  defp calculate(df, market, opts) do
    ticker = DataFrame.pull(df, "ticker")[-1]

    %{
      ticker: ticker,
      slope: slope_decider(df, opts),
      rsi: rsi_decider(df, opts),
      volatility: calculate_volatility(df, market, opts),
      rvold: rvold_decider(df, opts),
      conviction: conviction_decider(df, opts)
    }
  end

  defp slope_decider(df, _opts) do
    matcher = ~r/slope/i

    column_matcher(df, matcher)
  end

  defp rvold_decider(df, _opts) do
    matcher = ~r/rvold/i

    column_matcher(df, matcher)
    |> Map.values()
    |> List.last()
  end

  defp rsi_decider(df, _opts) do
    matcher = ~r/rsi/i

    column_matcher(df, matcher)
    |> Map.values()
    |> List.last()
  end

  defp conviction_decider(df, _opts) do
    matcher = ~r/conviction/i

    column_matcher(df, matcher)
    |> Map.values()
    |> List.last()
  end

  defp calculate_volatility(df, market_df, opts) do
    %{
      "alpha" => DF.volatility(df),
      "beta" => DF.beta(market_df, df, opts)
    }
  end

  defp column_matcher(df, matcher) do
    DataFrame.names(df)
    |> Enum.filter(&String.match?(&1, matcher))
    |> Enum.reduce(%{}, fn k, acc ->
      col = DataFrame.pull(df, k)
      res = col[-1]
      key = String.downcase(k)
      Map.put(acc, key, res)
    end)
  end

  defp calculate_trends(df, opts) do
    breakout_points = Keyword.get(opts, :breakout_point, 0.08)

    [shortpos, longpos] =
      DataFrame.names(df) |> Enum.filter(&String.match?(&1, ~r/^ema/i)) |> Enum.sort(:desc)

    DataFrame.mutate_with(df, fn ldf ->
      close_short =
        Series.greater(ldf["close"], ldf[shortpos])
        |> Series.cast(:integer)
        |> Series.multiply(15)

      short_long =
        Series.greater_equal(ldf[shortpos], ldf[longpos])
        |> Series.cast(:integer)
        |> Series.multiply(10)

      bp =
        Series.greater_equal(ldf["CloseHigh"], -breakout_points)
        |> Series.cast(:integer)
        |> Series.multiply(5)

      res =
        Series.add(close_short, short_long)
        |> Series.add(bp)
        |> Series.fill_missing(0)

      [TrendPoint: res]
    end)
  end

  defp calculate_rsi_point(df, opts) do
    long_momentum = Keyword.get(opts, :long_period, 14)
    [short, long] = Keyword.get(opts, :rsi_bounds, [50, 72])
    key = "RSI_#{long_momentum}"

    Momentum.rsi(df, long_momentum)
    |> DataFrame.mutate_with(fn ldf ->
      first_point =
        between_comparison_series(ldf[key], short, long, [:greater_equal, :less_equal])
        |> Series.cast(:integer)
        |> Series.multiply(15)

      second_point =
        between_comparison_series(ldf[key], 40, short, [:greater_equal, :less])
        |> Series.cast(:integer)
        |> Series.multiply(8)

      last_point =
        Series.less(ldf[key], 40)
        |> Series.cast(:integer)
        |> Series.multiply(3)

      res =
        Series.add(first_point, second_point)
        |> Series.add(last_point)
        |> Series.fill_missing(0)

      [MomentumPoint: res]
    end)
  end

  defp between_comparison_series(series, min, max, [ff, sf]) do
    a = apply(Series, ff, [series, min])
    b = apply(Series, sf, [series, max])

    Series.and(a, b)
  end

  defp calculate_volume_point(df, _opts) do
    DataFrame.names(df)
    |> Enum.filter(&String.match?(&1, ~r/^rsi/i))
    |> Enum.sort(:desc)
    |> Enum.at(0)
    |> case do
      key when is_bitstring(key) ->
        Series.subtract(df[key], 0.8)
        |> Series.divide(1.2)
        |> Series.clip(0.0, 1.0)
        |> then(fn s ->
          Series.select(Series.is_nan(s), 0.0, s)
        end)
        |> Series.multiply(12.0)
        |> then(fn s ->
          Series.cast(df["GreenBar"], {:s, 32})
          |> Series.multiply(8)
          |> Series.fill_missing(0)
          |> Series.add(s)
        end)
        |> then(&DataFrame.put(df, "VolumePoint", &1))

      _ ->
        :logger.error("cannot calculate volume point")

        df
    end
  end

  defp calculate_convictions(df, opts) do
    # sentiment = df["SentimentPoint"]

    conv_df =
      df
      |> calculate_trends(opts)
      |> calculate_rsi_point(opts)
      |> calculate_volume_point(opts)

    trends = conv_df["TrendPoint"]
    momentum = conv_df["MomentumPoint"]
    volume = conv_df["VolumePoint"]

    Series.add(trends, momentum)
    |> Series.add(volume)
    # |> Series.add(sentiment)
    |> Series.cast(:s32)
    |> then(&DataFrame.put(df, "Conviction", &1))
  end
end
