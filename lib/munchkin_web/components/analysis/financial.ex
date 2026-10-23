defmodule MunchkinWeb.Analysis.Financial do
  use MunchkinWeb, :live_component

  def mount(socket) do
    socket
    |> default_data()
    |> ok()
  end

  def update(assigns, socket) do
    assign(socket, assigns)
    |> then(fn s ->
      ref = s.assigns.data_ref

      assign_async(s, [:raw, :last_trade], fn ->
        {:ok, get_async_data(ref)}
      end)
    end)
    |> assign_new(:key, fn ->
      Ecto.UUID.generate()
      |> String.replace("-", "")
    end)
    |> ok()
  end

  defp get_raw_data(ref) do
    case Munchkin.Cache.get(ref) do
      {:ok, data} -> data
      _ -> []
    end
  end

  defp get_last_trade_data(ref) do
    Munchkin.Cache.get("last_trade_#{ref}")
    |> case do
      {:ok, data} -> data
      _ -> []
    end
  end

  defp get_async_data(ref) do
    %{
      raw: get_raw_data(ref),
      last_trade: get_last_trade_data(ref)
    }
  end

  defp default_data(socket) do
    assign_new(socket, :modes, fn ->
      available_valuation_calculation()
    end)
    |> assign_new(:period, fn -> 10 end)
    |> assign_new(:active_tab, fn -> "overview" end)
  end

  def handle_event("change-tab", %{"id" => id}, socket) do
    String.replace(id, "valuation_for_", "")
    |> then(&assign(socket, :active_tab, &1))
    |> noreply()
  end

  defp available_valuation_calculation do
    [
      %{
        id: 1,
        name: "dcf",
        label: "DCF",
        module: MunchkinWeb.Calculation.DCFTranslation
      },
      %{
        id: 2,
        name: "ddm",
        label: "DDM",
        module: MunchkinWeb.Calculation.DDMTranslation
      }
    ]
  end

  def render(assigns) do
    ~H"""
    <div>
      <.async_result :let={raw} assign={@raw}>
        <.async_result :let={l} assign={@last_trade}>
          <div class="tabs tabs-box">
            <.tab_item name="valuation_for_overview" checked={@active_tab == "overview"} myself={@myself} label={gettext("Overview")}>
              <.live_component 
          module={MunchkinWeb.Analysis.Overview}
          last_trade={l}
          data={raw}
          key={@key}
          id="financial_valuation_overview"
          ticker={@ticker}
          />
            </.tab_item>

            <.tab_item :for={f <- @modes} name={"valuation_for_#{f.name}"} label={f.label} checked={@active_tab == f.name} myself={@myself}>
              <.live_component 
          module={MunchkinWeb.Analysis.Valuation}
          calculation={f.module}
          last_trade={l}
          data={raw}
          id={f.name}
          key={@key}
          ticker={@ticker}
          />
            </.tab_item>
          </div>
        </.async_result>
      </.async_result>
    </div>
    """
  end

  defp tab_item(assigns) do
    ~H"""
    <input
      type="radio"
      name={@name}
      class="tab"
      aria-label={@label}
      checked={@checked}
      phx-click="change-tab"
      phx-value-id={@name}
      phx-target={@myself}
    />
    <div class="tab-content bg-base-100 border-base-300 p-3">
      {render_slot(@inner_block)}
    </div>
    """
  end
end
