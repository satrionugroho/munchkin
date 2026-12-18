defmodule Munchkin.Inventory.Technical.Dataframe do
  def shift(df, column, shift \\ 1) do
    keys = Explorer.DataFrame.names(df)

    case Enum.member?(keys, column) do
      true ->
        Explorer.DataFrame.pull(df, column)
        |> Explorer.Series.shift(shift)

      _ ->
        raise ArgumentError, message: "Dataframe not have specified column, #{inspect(column)}"
    end
  end

  def sort(df, opts \\ []) do
    Explorer.DataFrame.sort_with(df, &[asc: &1["date"]], stable: true)
  end

  def return(df, opts \\ []) do
    sort(df)
    |> then(fn d ->
      case Keyword.get(opts, :return_type) do
        "simple" -> simple_return(d, opts)
        _ -> log_return(d, opts)
      end
    end)
  end

  def log_return(df, opts \\ []) do
    prev_close = shift(df, "close")

    Explorer.Series.divide(df["close"], prev_close)
    |> Explorer.Series.log()
    |> then(&Explorer.DataFrame.put(df, "return", &1))
    |> then(fn d ->
      case Keyword.get(opts, nil) do
        :stay -> d
        _ -> Explorer.DataFrame.drop_nil(d, ["return"])
      end
    end)
    |> then(fn d ->
      case Keyword.get(opts, :output) do
        :series -> d["return"]
        _ -> d
      end
    end)
  end

  def simple_return(df, opts \\ []) do
    prev_close = shift(df, "close")

    Explorer.Series.subtract(df["close"], prev_close)
    |> Explorer.Series.divide(prev_close)
    |> then(&Explorer.DataFrame.put(df, "return", &1))
    |> then(fn d ->
      case Keyword.get(opts, nil) do
        :stay -> d
        _ -> Explorer.DataFrame.drop_nil(d, ["return"])
      end
    end)
    |> then(fn d ->
      case Keyword.get(opts, :output) do
        :series -> d["return"]
        _ -> d
      end
    end)
  end

  def pct_change(df, opts \\ []), do: simple_return(df, opts)

  def volatility(df, opts \\ []) do
    return_col = Keyword.get(opts, :column, "return")
    Explorer.Series.standard_deviation(df[return_col])
  end

  def variance(df, opts \\ []) do
    return_col = Keyword.get(opts, :column, "return")
    Explorer.Series.variance(df[return_col])
  end

  def beta(raw_market_df, raw_stock_df, opts \\ []) do
    return_col = Keyword.get(opts, :column, "return")
    {stock_df, market_df} = decide_min_max_data(raw_stock_df, raw_market_df)
    market_cov = Explorer.Series.covariance(stock_df[return_col], market_df[return_col])
    market_var = variance(market_df, opts)

    Nx.divide(market_cov, market_var)
    |> Nx.to_number()
  end

  defp decide_min_max_data(first_df, sec_df) do
    f_col = Explorer.Series.distinct(first_df["date"])
    s_col = Explorer.Series.distinct(sec_df["date"])

    f_cou = Explorer.Series.count(f_col)
    s_cou = Explorer.Series.count(s_col)

    case f_cou > s_cou do
      true ->
        {
          sanitize_dataframe(first_df, s_col),
          sanitize_dataframe(sec_df, s_col)
        }

      _ ->
        {
          sanitize_dataframe(first_df, f_col),
          sanitize_dataframe(sec_df, f_col)
        }
    end
  end

  defp sanitize_dataframe(df, col) do
    Explorer.DataFrame.filter_with(df, &Explorer.Series.in(&1["date"], col))
    |> Explorer.DataFrame.drop_nil(:date)
  end

  def window_max(df, key, period, opts \\ []) do
    case has_key?(df, key) do
      true ->
        Explorer.Series.window_max(df[key], period, opts)
        |> then(&Explorer.DataFrame.put(df, "#{String.capitalize(key)}_#{period}", &1))

      _ ->
        :logger.error("cannot calculate the rolling window")
        df
    end
  end

  def green_bar(df, opts \\ []) do
    f_col = Keyword.get(opts, :first_column, "close")
    s_col = Keyword.get(opts, :second_column, "open")

    case has_key?(df, [f_col, s_col]) do
      true ->
        Explorer.Series.greater(df[f_col], df[s_col])
        |> then(&Explorer.DataFrame.put(df, "GreenBar", &1))

      _ ->
        :logger.error("cannot calculate the green bar")

        df
    end
  end

  def has_key?(df, [_h | _t] = columns) do
    key = Explorer.DataFrame.names(df)

    Enum.reduce(columns, true, fn k, acc ->
      Enum.member?(key, k)
      |> Kernel.and(acc)
    end)
  end

  def has_key?(df, column), do: has_key?(df, [column])
end
