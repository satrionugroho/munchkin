defmodule MunchkinWeb.UserChannel do
  use MunchkinWeb, :channel

  alias MunchkinWeb.UserHelperChannel

  @end_user_token_key Application.compile_env!(:munchkin, [Munchkin, :user_token_key])

  def join("userData:" <> token, _payload, socket) when is_bitstring(token) do
    with {:ok, id} <- decode(token),
         {:ok, user} <- get_current_user(socket.assigns.user_id),
         map_user <- UserHelperChannel.minimal_user_presentation(user),
         now <- Date.utc_today(),
         period_gap <- 11 do
      {:ok, map_user,
       assign(socket, id: id, start_year: now.year, end_year: now.year - period_gap)}
    else
      _ ->
        {:error, %{reason: "cannot join the channel. reason: User not authenticated"}}
    end
  end

  def join(_, _, _socket) do
    {:error, %{reason: "cannot join the channel"}}
  end

  def handle_in("overview_symbols", _, socket) do
    with {:ok, user} <- get_current_user(socket.assigns.user_id),
         [_ | _] = overview_tickers <- user.personalization.overview_tickers,
         ticker_symbols <- prepare_overview_tickers(overview_tickers) do
      {:reply, {:ok, %{ticker_symbols: ticker_symbols}}, socket}
    else
      _ ->
        {:reply, {:error, "cannot get overview tickers"}, socket}
    end
  end

  def handle_in("portfolio", _, socket) do
    with {:ok, user, portfolio, [_ | _] = assets} <-
           get_current_portfolio_assets(socket.assigns.user_id),
         portfolio_data <- compose_portfolio(portfolio, assets),
         total_invested <- get_total_invested(portfolio),
         unrealized_pnl <- get_unrealized_pnl(portfolio),
         {:ok, realization} <- get_user_realization(user) do
      {:reply,
       {:ok,
        %{
          portfolio: portfolio_data,
          personalization: get_personalization(user),
          stats: %{
            total_invested: total_invested,
            unrealized_pnl: unrealized_pnl,
            realization: realization
          }
        }}, socket}
    else
      {:ok, user, _portfolio, []} ->
        {:reply,
         {:ok,
          %{
            portfolio: [],
            personalization: get_personalization(user),
            stats: %{
              total_invested: 0,
              unrealized_pnl: 0,
              realization: 0
            }
          }}, socket}

      err ->
        {:reply, {:error, "cannot get user portfolio"}, socket}
    end
  end

  def handle_in("get_transactions:" <> type, _payload, socket)
      when type in ["executed", "pending", "ongoing", "queue"] do
    transactions = get_specific_transactions(socket, type, [])
    {:reply, {:ok, %{transactions: transactions}}, socket}
  end

  def handle_in("sell_transaction:get_current_portfolio", %{"ticker" => ticker}, socket) do
    with {:ok, user} <- get_current_user(socket.assigns.user_id),
         {:ok, portfolio} <- Munchkin.Inventory.user_portfolio(user),
         related <- filter_related_portfolio(portfolio, ticker) do
      {:reply, {:ok, %{portfolio: related}}, socket}
    else
      _ -> {:reply, {:error, "cannot find portfolio with current ticker"}, socket}
    end
  end

  def handle_in("screener", _, socket) do
    {:reply, {:ok, []}, socket}
  end

  defp get_current_portfolio_assets(user_id) do
    with {:ok, user} <- get_current_user(user_id),
         {:ok, portfolio} <- Munchkin.Inventory.user_portfolio(user),
         assets <- get_assets(portfolio) do
      {:ok, user, portfolio, assets}
    else
      _ -> {:error, nil, [], []}
    end
  end

  defp filter_related_portfolio(portfolio, ticker) do
    Enum.filter(portfolio, fn {_key, val} ->
      Map.get(val, :ticker)
      |> String.contains?(ticker)
    end)
    |> Enum.map(fn {id, m} -> Map.put(m, :id, id) end)
  end

  defp prepare_overview_tickers(tickers) do
    Enum.map(tickers, fn t ->
      %{
        "proName" => t,
        "title" => ""
      }
    end)
  end

  defp compose_portfolio(portfolio, assets) do
    Enum.map(portfolio, fn {key, data} ->
      asset = Enum.find(assets, &Kernel.==(&1.id, key))

      %{
        id: key,
        asset_name: asset.name,
        value: Map.get(data, :asset_value) |> Decimal.to_float(),
        average_price: Map.get(data, :average_price) |> Decimal.to_float(),
        current_value: Map.get(data, :current_value) |> Decimal.to_float(),
        estimated_pnl: Map.get(data, :estimated_pnl) |> Decimal.to_float(),
        quantity: Map.get(data, :quantity) |> Decimal.to_integer()
      }
    end)
  end

  defp get_assets(portfolio) do
    Map.keys(portfolio)
    |> case do
      [_ | _] = asset_ids -> Munchkin.Inventory.get_multiple_assets(asset_ids)
      _ -> []
    end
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

  defp get_specific_transactions(socket, type, opts) do
    page = Keyword.get(opts, :page, 1)
    limit = Keyword.get(opts, :limit, 10)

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
  end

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

  defp decode(token) do
    Phoenix.Token.verify(MunchkinWeb.Endpoint, @end_user_token_key, token)
  end
end
