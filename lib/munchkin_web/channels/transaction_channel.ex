defmodule MunchkinWeb.TransactionChannel do
  use MunchkinWeb, :channel

  def join("transaction:" <> user_id, _payload, socket) when is_bitstring(user_id) do
    {:ok, assign(socket, limit: 10, page: 1)}
  end

  def join(_, _, socket) do
    {:error, %{reason: "unable to join the channel"}}
  end

  def handle_in("get_" <> type, _payload, socket)
      when type in ["executed", "pending", "ongoing", "queue"] do
    single_broadcast!(socket, type, [])

    {:noreply, socket}
  end

  def handle_in("get_stats", _payload, socket) do
    with {:ok, total} <- get_total_user_transactions(socket),
         {:ok, current_month} <- get_current_month_transaction(socket) do
      broadcast!(socket, "stats", %{detailed: total, total_transaction: current_month})

      {:noreply, socket}
    else
      _ ->
        {:noreply, socket}
    end
  end

  def handle_in("get_ticker", %{"ticker" => tick}, socket) do
    with [first | _last] = assets <- Munchkin.Inventory.search_ticker(tick),
         market <- get_market(first) do
      {:reply, {:ok, %{assets: assets, market: market}}, socket}
    else
      _ -> {:noreply, socket}
    end
  end

  def handle_in("get_current_portfolio", %{"ticker" => tick}, socket) do
  end

  def handle_in("insert_buy_transaction", params, socket) do
    with {:ok, current_user} <- get_current_user(socket.assigns.user_id),
         asset <- get_asset(params),
         market <- get_market(params, asset),
         {:ok, trx} <- insert_buy_transaction(current_user, asset, market, params),
         type <- to_string(trx.status.key),
         transactions <- get_user_transaction(current_user.id, type: type) do
      broadcast!(socket, type, %{transactions: transactions})
      {:reply, {:ok, "sucess"}, socket}
    else
      err ->
        IO.inspect(err)
        {:reply, {:error, "cannot insert transaction"}, socket}
    end
  end

  def handle_in("settlement_action", params, socket) do
    with {:ok, current_user} <- get_current_user(socket.assigns.user_id),
         %Munchkin.Inventory.Transaction{} = trx <- get_current_transaction(params),
         {:ok, %{updated_trx: transaction}} <- settle_transaction(params) do
      broadcaster!(socket, [trx.status.key, transaction.status.key])

      {:reply, {:ok, "sucess"}, socket}
    else
      err ->
        IO.inspect(err)
        {:reply, {:error, "cannot update transaction"}, socket}
    end
  end

  defp broadcaster!(socket, types) do
    Enum.map(types, &single_broadcast!(socket, to_string(&1), []))
    :ok
  end

  defp single_broadcast!(socket, type, opts)
       when type in ["executed", "pending", "ongoing", "queue"] do
    page = Keyword.get(opts, :page, 1)
    limit = Keyword.get(opts, :limit, 10)

    transactions =
      get_user_transaction(socket.assigns.user_id, page: page, limit: limit, type: type)
      |> Enum.map(fn data ->
        Map.take(data, [
          :id,
          :transaction_date,
          :settlement_date,
          :reference_id,
          :market_id,
          :price,
          :quantity,
          :fee,
          :others,
          :realizations,
          :total_value,
          :current_quantity,
          :asset_id,
          :status,
          :transaction_type
        ])
        |> Map.put(:asset_name, data.asset.name)
      end)

    broadcast!(socket, type, %{transactions: transactions})
  end

  defp settle_transaction(%{"transaction_id" => id} = params) do
    Munchkin.Inventory.set_transaction_settlement(id, params)
  end

  defp get_current_transaction(%{"transaction_id" => id}) do
    Munchkin.Inventory.get_transaction(id)
  end

  defp broadcast_transaction(transaction, socket) do
  end

  defp get_asset(%{"asset_id" => asset_id}), do: get_asset(asset_id)
  defp get_asset(asset_id), do: Munchkin.Inventory.get_asset(asset_id)

  defp get_user_transaction(user_id, opts) do
    page = Keyword.get(opts, :page)
    limit = Keyword.get(opts, :limit)
    {:ok, user} = MunchkinWeb.FetchCurrentUser.get_current_user(user_id)

    Munchkin.Inventory.get_user_transactions(user,
      status: Keyword.get(opts, :type),
      limit: limit,
      offset: (page - 1) * limit
    )
  end

  defp get_market(%{default_market: id}) do
    Munchkin.Inventory.get_market(id)
    |> case do
      %Munchkin.Inventory.Market{} = data -> Map.take(data, [:id, :name])
      _ -> nil
    end
  end

  defp get_market(%{"market_id" => market_id}, asset), do: get_market(market_id, asset)

  defp get_market("", asset) do
    asset.tickers
    |> Enum.at(0)
    |> Munchkin.Repo.preload([:market])
    |> Map.get(:market)
    |> case do
      nil -> get_market(1000, asset)
      market -> market
    end
  end

  defp get_market(market_id, asset) do
    case Munchkin.Inventory.get_market(market_id) do
      %Munchkin.Inventory.Market{} = m -> m
      _ -> asset.tickers |> Enum.at(0) |> Munchkin.Repo.preload([:market]) |> Map.get(:market)
    end
  end

  defp insert_buy_transaction(user, asset, market, params) do
    Map.take(params, [
      "price",
      "reference_id",
      "quantity",
      "settlement_date",
      "transaction_date",
      "asset_id"
    ])
    |> Map.put("market", market)
    |> Map.put("asset", asset)
    |> Map.put("user", user)
    |> Map.put("transaction_type", Munchkin.Inventory.TransactionType.buy())
    |> Map.put("user_id", user.id)
    |> Munchkin.Inventory.add_transactions()
  end

  defp get_total_user_transactions(socket) do
    get_current_user(socket.assigns.user_id)
    |> elem(1)
    |> Munchkin.Inventory.get_total_user_transactions()
    |> then(fn
      {:ok, total} when is_map(total) ->
        tab = "executed"
        trx = Enum.reduce(total, 0, fn {_, val}, acc -> val + acc end)
        max_page = socket.assigns.limit
        current_total = Map.get(total, tab, 0)

        {:ok,
         %{total_detailed: total, total_transaction: trx, paginated?: current_total > max_page}}

      _ ->
        {:ok, %{total_detailed: 0, total_transaction: 0, paginated?: false}}
    end)
  end

  defp get_current_month_transaction(socket) do
    get_current_user(socket.assigns.user_id)
    |> elem(1)
    |> Munchkin.Inventory.get_current_month_amount_user_transactions()
    |> then(fn
      {:ok, _total} = data -> data
      _ -> {:ok, 0}
    end)
  end
end
