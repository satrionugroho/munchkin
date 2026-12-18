defmodule MunchkinWeb.SearchTickerChannel do
  use MunchkinWeb, :channel

  @end_user_token_key Application.compile_env!(:munchkin, [Munchkin, :user_token_key])

  def join("searchTicker:" <> token, _, socket) do
    with {:ok, id} <- decode(token) do
      {:ok, assign(socket, id: id)}
    else
      _ ->
        {:error, %{reason: "cannot join the channel. reason: User not authenticated"}}
    end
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

  defp decode(token) do
    Phoenix.Token.verify(MunchkinWeb.Endpoint, @end_user_token_key, token)
  end
end
