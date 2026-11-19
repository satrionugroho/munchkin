defmodule MunchkinWeb.SearchTickerChannel do
  use MunchkinWeb, :channel

  def join("searchTicker:" <> _token, _, socket) do
    {:ok, socket}
  end

  def handle_in("get", _payload, socket) do
    {:noreply, socket}
  end

  def handle_in("search:" <> ticker, _payload, socket) do
    case Munchkin.Inventory.get_asset(ticker) do
      %Munchkin.Inventory.Asset{} = a ->
        IO.inspect(a)
        {:reply, {:ok, [%{value: ticker, label: "#{a.name}"}]}, socket}

      _ ->
        {:reply, {:error, []}, socket}
    end
  end
end
