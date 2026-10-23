defmodule MunchkinWeb.PortfolioChannel do
  use MunchkinWeb, :channel

  def join("portfolio:" <> user_id, _payload, socket) when is_bitstring(user_id) do
    {:ok, socket}
  end

  def join(_, _payload, socket) do
    {:error, %{reason: "unable to join portfolio channel"}}
  end

  def handle_in("get", _payload, socket) do
    with {:ok, user} <- get_current_user(socket.assigns.user_id),
         {:ok, portfolio} <- Munchkin.Inventory.user_portfolio(user),
         [_ | _] = assets <- get_assets(portfolio),
         portfolio_data <- compose_portfolio(portfolio, assets),
         total_invested <- get_total_invested(portfolio),
         unrealized_pnl <- get_unrealized_pnl(portfolio),
         {:ok, realization} <- get_user_realization(user),
         ticker_symbols <- get_personalization(user) do
      broadcast!(socket, "portfolio", %{portfolio: portfolio_data})
      broadcast!(socket, "personalization", %{symbols: ticker_symbols})

      broadcast!(socket, "stats", %{
        stats: %{
          total_invested: total_invested,
          unrealized_pnl: unrealized_pnl,
          realization: realization
        }
      })

      {:noreply, socket}
    end
  end

  defp get_assets(portfolio) do
    Map.keys(portfolio)
    |> Munchkin.Inventory.get_multiple_assets()
  end

  defp compose_portfolio(portfolio, assets) do
    Enum.map(portfolio, fn {key, data} ->
      asset = Enum.find(assets, &Kernel.==(&1.id, key))

      %{
        asset_id: key,
        asset_name: asset.name,
        value: Map.get(data, :asset_value) |> Decimal.to_float(),
        average_price: Map.get(data, :average_price) |> Decimal.to_float(),
        current_value: Map.get(data, :current_value) |> Decimal.to_float(),
        estimated_pnl: Map.get(data, :estimated_pnl) |> Decimal.to_float(),
        quantity: Map.get(data, :quantity) |> Decimal.to_integer()
      }
    end)
  end

  defp get_total_invested(portfolio) do
    Enum.reduce(portfolio, 0, fn {_, p}, acc ->
      Map.get(p, :asset_value, 0)
      |> Decimal.add(acc)
    end)
    |> Decimal.to_float()
  end

  defp get_unrealized_pnl(portfolio) do
    Enum.reduce(portfolio, 0, fn {_, p}, acc ->
      Map.get(p, :estimated_pnl, 0)
      |> Decimal.add(acc)
    end)
    |> Decimal.to_float()
  end

  defp get_user_realization(user) do
    with realization_number <-
           Munchkin.Accounts.get_user_realizations(user, summary: true) do
      {:ok, realization_number}
    end
  end

  defp get_personalization(user) do
    with [_ | _] = overview_tickers <- user.personalization.overview_tickers,
         ticker_symbols <-
           Enum.map(overview_tickers, fn t -> %{"proName" => t, "title" => ""} end) do
      ticker_symbols
    end
  end
end
