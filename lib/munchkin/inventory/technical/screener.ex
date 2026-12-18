defmodule Munchkin.Inventory.Technical.Screener do
  alias Munchkin.Inventory.Technical.Single, as: S
  alias Munchkin.Inventory.Technical.Dataframe, as: D

  alias Explorer.Series
  alias Explorer.DataFrame, as: DF

  def analyze(df, market, opts \\ []) do
    market_df = D.return(market)

    Series.distinct(df["ticker"])
    |> Series.to_list()
    # |> Enum.filter(&String.equivalent?(&1, "BBCA"))
    |> Enum.map(fn t ->
      DF.filter_with(df, &Series.equal(&1["ticker"], t))
      |> S.analyze(market_df, opts)
    end)
    # |> Enum.at(0)

    |> DF.new()
  end
end
