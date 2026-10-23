defmodule MunchkinWeb.PriceChannel do
  use MunchkinWeb, :channel

  def join("price:" <> ticker, _payload, socket) when is_bitstring(ticker) do
    with asset when not is_nil(asset) <- Munchkin.Inventory.get_asset(ticker) do
      {:ok, %{ticker: ticker, price: get_current_price(ticker)},
       assign(socket, ticker: ticker, asset: asset)}
    else
      _ ->
        {:error, %{reason: "cannot join the channel. reason: Asset not found"}}
    end
  end

  def join(_, _, socket) do
    {:error, %{reason: "cannot join the channel"}}
  end

  def handle_in("get", _payload, socket) do
    with price <- get_current_price(socket.assigns.asset.id),
         key_stat <- get_key_stat(socket.assigns.asset.id) do
      broadcast!(socket, "update", %{price: price, key_stat: key_stat})

      {:noreply, socket}
    end
  end

  defp get_current_price(id) do
    case Munchkin.Inventory.get_last_trade_history(id) do
      %{close: close} -> close
      _ -> nil
    end
  end

  defp get_key_stat(id) do
    Munchkin.Inventory.key_stat(id)
  end
end
