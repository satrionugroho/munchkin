defmodule MunchkinWeb.EndUser.AnalyzeController do
  alias Munchkin.Inventory
  use MunchkinWeb, :controller

  def index(conn, _params) do
    form =
      %Munchkin.Inventory.Asset{}
      |> Munchkin.Inventory.Asset.changeset(%{})
      |> Phoenix.Component.to_form()

    render(conn, :index, form: form)
  end

  def show(conn, %{"ticker" => id}) do
    case String.contains?(id, ".") do
      false ->
        ticker = Inventory.transform_ticker(id)
        redirect(conn, to: "/analyze/#{ticker}")

      _ ->
        render_show(conn, id)
    end
  end

  def test(conn, _) do
    render(conn, :test)
  end

  defp render_show(conn, id) do
    with ticker <- Inventory.transform_ticker(id),
         tv_ticker <- Inventory.transform_ticker(id, to: :trading_view),
         tv_symbol <- Inventory.transform_ticker(id, to: :trading_view, symbol: true),
         {:ok, asset} <- find_correlated_asset(ticker) do
      render(conn, :show,
        ticker: ticker,
        tv_ticker: tv_ticker,
        tv_symbol: tv_symbol,
        asset: asset
      )
    end
  end

  defp find_correlated_asset(ticker) do
    case Munchkin.Inventory.get_asset(ticker) do
      %Munchkin.Inventory.Asset{} = a ->
        {:ok, a}

      _ ->
        {:error, gettext("asset not found")}
    end
  end
end
