defmodule MunchkinWeb.DataSocket do
  use Phoenix.Socket

  channel("valuation:*", MunchkinWeb.ValuationChannel)
  channel("price:*", MunchkinWeb.PriceChannel)
  channel("transaction:*", MunchkinWeb.TransactionChannel)
  channel("language:*", MunchkinWeb.TranslationChannel)
  channel("portfolio:*", MunchkinWeb.PortfolioChannel)
  channel("searchTicker:*", MunchkinWeb.SearchTickerChannel)
  channel("test:*", MunchkinWeb.TestChannel)

  def connect(params, socket, %{session: session}) do
    case Map.get(session, "_current_user") do
      str when is_bitstring(str) -> {:ok, assign(socket, :user_id, str)}
      _ -> {:error, "cannot connect to a data socket"}
    end
  end

  def connect(params, socket, _) do
    {:error, "cannot connect to a data socket"}
  end

  def id(socket) do
    case Map.get(socket.assigns, :user_id) do
      id when not is_nil(id) -> "user_id:#{socket.assigns.user_id}"
      _ -> "user_id:anonymous"
    end
  end
end
