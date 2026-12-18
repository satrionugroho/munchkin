defmodule MunchkinWeb.AssetChannel do
  use MunchkinWeb, :channel

  alias Munchkin.Inventory.Asset

  @end_user_token_key Application.compile_env!(:munchkin, [Munchkin, :user_token_key])

  def join("asset:" <> token, _payload, socket) when is_bitstring(token) do
    with {:ok, id} <- decode(token),
         now <- Date.utc_today(),
         period_gap <- 11 do
      {:ok, assign(socket, id: id, start_year: now.year, end_year: now.year - period_gap)}
    else
      _ ->
        {:error, %{reason: "cannot join the channel. reason: User not authenticated"}}
    end
  end

  def join(_, _, _socket) do
    {:error, %{reason: "cannot join the channel"}}
  end

  def handle_in("asset", %{"ticker" => ticker}, socket) do
    with asset when is_map(asset) <- get_related_asset(ticker),
         price <- get_current_price(asset.id),
         keystats <- get_keystats(asset.id) do
      broadcast!(socket, "latest_price", %{price: price, ticker: ticker})
      broadcast!(socket, "keystats", %{keystats: keystats, ticker: ticker})

      {:reply, {:ok, %{asset: asset, ticker: ticker}}, socket}
    else
      _ ->
        {:reply, {:error, %{}}, socket}
    end
  end

  def handle_in("fundamental", %{"ticker" => ticker}, socket) do
    with start_year <- socket.assigns.start_year,
         end_year <- socket.assigns.end_year,
         [_ | _] = fundamental <- get_fundamental_data(ticker, start_year, end_year) do
      {:reply,
       {:ok,
        %{
          fundamental: fundamental,
          columns: get_fundamental_columns()
        }}, socket}
    else
      _ -> {:reply, {:error, %{}}, socket}
    end
  end

  def handle_in("corporate_action", %{"ticker" => ticker}, socket) do
    with ticker <- Munchkin.Inventory.transform_ticker(ticker, to: :plain),
         {:ok, corporate_action} <- Munchkin.Engine.Jkse.Company.corporate_action(ticker) do
      {:reply, {:ok, %{corporate_action: corporate_action}}, socket}
    end
  end

  defp get_fundamental_data(ticker, start_year, end_year) do
    Range.new(start_year, end_year)
    |> Enum.into([])
    |> then(&Munchkin.Inventory.get_fundamental_data(ticker, &1, ltm: true))
  end

  defp get_fundamental_columns do
    %{
      "balance_sheet" => MunchkinWeb.Helpers.BalanceSheetTranslation.displayed(),
      "income_statement" => MunchkinWeb.Helpers.IncomeStatementTranslation.displayed(),
      "cashflow" => MunchkinWeb.Helpers.CashflowTranslation.displayed()
    }
  end

  defp get_related_asset(ticker) do
    Munchkin.Inventory.get_asset(ticker)
    |> case do
      %Asset{} = asset ->
        Map.take(asset, [
          :id,
          :name,
          :type_id,
          :address,
          :email,
          :issued_date,
          :website,
          :sector,
          :subsector,
          :industry,
          :subindustry
        ])

      _ ->
        %{}
    end
  end

  defp get_current_price(id) do
    case Munchkin.Inventory.get_last_trade_history(id) do
      %{close: close} -> close
      _ -> nil
    end
  end

  defp get_keystats(id) do
    Munchkin.Inventory.key_stat(id)
  end

  defp decode(token) do
    Phoenix.Token.verify(MunchkinWeb.Endpoint, @end_user_token_key, token)
  end
end
