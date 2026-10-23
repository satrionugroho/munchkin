defmodule MunchkinWeb.Analysis.General do
  use MunchkinWeb, :live_component

  alias Phoenix.LiveView.AsyncResult

  def update(assign, socket) do
    assign(socket, assign)
    |> assign(data: AsyncResult.loading())
    |> then(fn s ->
      ticker = s.assigns.ticker

      start_async(s, :get_data, fn ->
        get_data(ticker)
      end)
    end)
    |> ok()
  end

  def handle_async(:get_data, {:ok, data}, socket) do
    prev = socket.assigns.data

    assign(socket, data: AsyncResult.ok(prev, data))
    |> noreply()
  end

  defp get_data(ticker) do
    %{
      symbol: Munchkin.Inventory.transform_ticker(ticker, to: :trading_view, symbol: true),
      ticker: Munchkin.Inventory.transform_ticker(ticker, to: :trading_view, symbol: true)
    }
  end

  def render(assigns) do
    ~H"""
    <div>
    GENERAL
    </div>
    """
  end
end
