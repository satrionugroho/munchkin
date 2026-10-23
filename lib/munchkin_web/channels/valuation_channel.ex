defmodule MunchkinWeb.ValuationChannel do
  use MunchkinWeb, :channel

  alias Munchkin.Inventory.Asset

  def join("valuation:" <> ticker, payload, socket) when is_bitstring(ticker) do
    default_year = Date.utc_today().year
    default_period_gap = 11

    period_gap = Map.get(payload, "period_gap", default_period_gap)
    year = Map.get(payload, "max_year", default_year)

    {:ok, assign(socket, ticker: ticker, current_year: year, period_gap: period_gap)}
  end

  def join(_, payload, socket) do
    {:error, %{reason: "Just join the lobby"}}
  end

  def handle_in("evaluation", payload, socket) do
    with current_eval <- socket.assigns.evaluation,
         evaluation <- Map.merge(current_eval, payload) do
      broadcast!(socket, "evaluation", %{evaluation: evaluation})
      {:noreply, assign(socket, :evaluation, evaluation)}
    end
  end

  def handle_in("corporate_action", _payload, socket) do
    with ticker <- Munchkin.Inventory.transform_ticker(socket.assigns.ticker, to: :plain),
         {:ok, corporate_action} <- Munchkin.Engine.Jkse.Company.corporate_action(ticker) do
      broadcast(socket, "corporate_action", %{corporate_action: corporate_action})

      {:noreply, socket}
    end
  end

  def handle_in("get_data", _payload, socket) do
    with ticker <- socket.assigns.ticker,
         start_year <- socket.assigns.current_year,
         end_year <- start_year - socket.assigns.period_gap,
         fundamental <- get_fundamental_data(ticker, start_year, end_year),
         asset <- get_related_asset(socket.assigns.ticker) do
      broadcast(socket, "fundamental", %{fundamental: fundamental})

      broadcast(socket, "translation", %{
        general_data: get_general_data(),
        columns: get_fundamental_columns(),
        main_tab: get_analyze_tab_translation(),
        valuation: get_valuation_tab_translation(),
        statements: get_statements_tab_translation(),
        statement_items: get_statements_item_translation()
      })

      broadcast(socket, "asset", %{asset: asset})
      {:noreply, assign(socket, fundamental: fundamental)}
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

  defp get_general_data do
    MunchkinWeb.Helpers.AssetTranslation.items()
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

  defp get_analyze_tab_translation do
    MunchkinWeb.Helpers.AnalyzeTranslation.tab()
  end

  defp get_valuation_tab_translation do
    MunchkinWeb.Helpers.AnalyzeTranslation.active_valuation()
  end

  defp get_statements_tab_translation do
    MunchkinWeb.Helpers.AnalyzeTranslation.statements()
  end

  defp get_statements_item_translation do
    MunchkinWeb.Helpers.AnalyzeTranslation.valuation_items()
  end
end
