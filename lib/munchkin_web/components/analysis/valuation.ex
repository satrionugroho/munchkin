defmodule MunchkinWeb.Analysis.Valuation do
  use MunchkinWeb, :live_component

  alias Phoenix.LiveView.AsyncResult

  def update(assigns, socket) do
    assign(socket, assigns)
    |> assign_new(:calculation_result, fn -> AsyncResult.loading() end)
    |> then(fn s ->
      mod = s.assigns.calculation
      last_tradable_shares = s.assigns.last_trade.shares

      assign_new(s, :params, fn -> apply(mod, :params, []) end)
      |> assign_new(:details, fn -> apply(mod, :details, []) end)
      |> assign_new(:structure, fn -> apply(mod, :detailed_structure, []) end)
      |> assign_new(:form_options, fn ->
        apply(mod, :form_options, [])
        |> Enum.map(fn
          %{name: "outstanding_shares"} = map ->
            Map.put(map, :default, last_tradable_shares)

          map ->
            map
        end)
      end)
    end)
    |> then(fn s ->
      key = "#{s.assigns.id}_#{s.assigns.key}"

      start_async(s, :calculation_result, fn ->
        Munchkin.Cache.get(key)
        |> elem(1)
      end)
    end)
    |> ok()
  end

  def handle_async(:calculation_result, {:ok, map}, socket) when is_map(map) do
    res = socket.assigns.calculation_result

    assign(socket, :calculation_result, AsyncResult.ok(res, map))
    |> noreply()
  end

  def handle_async(:calculation_result, data, socket) do
    key = "#{socket.assigns.id}_#{socket.assigns.key}"
    mod = socket.assigns.calculation
    raw = socket.assigns.data
    res = socket.assigns.calculation_result

    opts =
      Enum.map(socket.assigns.form_options, fn %{name: n, default: d} ->
        {String.to_existing_atom(n), d}
      end)

    case apply(mod, :calculate, [raw, opts]) do
      map when is_map(map) ->
        _ = put_cache(key, map)
        assign(socket, :calculation_result, AsyncResult.ok(res, map))

      err ->
        assign(socket, :calculation_result, AsyncResult.failed(res, {:exit, err}))
    end
    |> noreply()
  end

  defp put_cache(key, data) do
    _ = Munchkin.Cache.put(key, data)
    Munchkin.Cache.expire(key, :timer.minutes(5))
  end

  def handle_event("submit", form_opts, socket) do
    with res <- socket.assigns.calculation_result,
         key <- "#{socket.assigns.id}_#{socket.assigns.key}",
         mod <- socket.assigns.calculation,
         raw <- socket.assigns.data,
         opts <- parse_form_opts(socket.assigns.form_options, form_opts),
         mod when is_atom(mod) <- socket.assigns.calculation,
         result <- apply(mod, :calculate, [raw, opts]),
         _ <- put_cache(key, result) do
      assign(socket, :calculation_result, AsyncResult.ok(res, result))
      |> assign(:form_options, keyword_to_params(mod, form_opts))
      |> noreply()
    end
  end

  defp keyword_to_params(module, opts) do
    apply(module, :form_options, [])
    |> Enum.map(fn %{name: name} = map ->
      case Map.get(opts, name) do
        nil -> map
        val -> Map.put(map, :default, val)
      end
    end)
  end

  defp parse_form_opts(default, opts) do
    Enum.map(default, fn %{name: name, type: type} ->
      val = Map.get(opts, name)
      {String.to_existing_atom(name), parse_value(type, name, val)}
    end)
  end

  defp parse_value(_, _name, nil), do: 0

  defp parse_value("number", _name, val) do
    try do
      case String.contains?(val, ".") do
        true -> String.to_float(val)
        _ -> String.to_integer(val)
      end
    rescue
      ArgumentError ->
        0.0
    end
  end

  defp parse_value(_type, _name, val) do
    val
  end

  def render(assigns) do
    ~H"""
    <div>
      <div class="w-full mt-2">
        <h1 class="text-xl font-bold">{@details.name}</h1>
        <h3 class="text-md">{@details.description}</h3>
      </div>

      <.async_result :let={calculation} assign={@calculation_result}>
        <div class="mt-4 w-full grid grid-cols-2 gap-4">
          <div data-id="result" class="w-full flex flex-col">
            <.list :if={calculation.result}>
              <:item title={@structure.result.name}>
                <.valuation_field_data format="currency" value={calculation.result} />
              </:item>
              <:item title={@structure.close_price.name}>
                <.valuation_field_data format="currency" value={@last_trade.close} />
              </:item>
              <:item title={@structure.projected.name}>
                <.valuation_field_data format="percentage" value={(calculation.result/@last_trade.close) - 1 } />
              </:item>
            </.list>

            <.list :if={calculation.evaluation}>
              <:item :for={eval <- @structure.evaluation} title={eval.name}>
                <.valuation_field_data format={eval.format} value={calculation.evaluation[eval.key]} />
              </:item>
            </.list>
          </div>

          <div data-id="params">
            <.form phx-submit="submit" phx-target={@myself}>
              <div :for={f <- @form_options}>
                <.input type={f.type} value={f.default} label={f.label} name={f.name} step="0.01" :if={f.type == "number"}/>
                <.input type="number" value={f.default} label={f.label} name={f.name} step="1" :if={f.type == "integer"}/>
                <.input type={f.type} value={f.default} label={f.label} name={f.name} :if={f.type == "text"}/>
                <.input type={f.type} value={f.default} label={f.label} name={f.name} :if={f.type == "select"} options={f.options}/>
              </div>

              <div>
                <.button variant="primary" type="submit">
                  {gettext("Submit")}
                </.button>
              </div>
            </.form>
          </div>
        </div>

        <div class="w-full mt-4" :if={calculation.score && length(calculation.score) > 0}>
          <div>
            <h1>{gettext("Model Score")}</h1>
            <h3>{gettext("Detailed model calculation for this calculation")} </h3>
          </div>

          <div class="flex w-full overflow-x-auto">
            <div class="w-[250px]">
              <div :for={s <- @structure.score} class="size-max">{s.name}</div>
            </div>

            <div :for={score <- calculation.score} class="w-[250px] ml-4">
              <.valuation_field_data :for={s <- @structure.score} format={s.format} value={score[s.key]} />
            </div>
          </div>
        </div>

        <div class="mt-4" :if={calculation.rolling && length(calculation.rolling) > 0}>
          <div>
            <h1>{gettext("Rolling Data")}</h1>
            <h3>{gettext("Detailed rolling data for calculate mean or median")} </h3>
          </div>

          <div class="flex flex-col">
            <div class="flex items-center">
              <div class="size-max">{gettext("Rolling Period")}</div>
              <div :for={p <- Range.new(1,calculation.period)} class="ml-3 w-[250px]">{gettext("%{num} Y", num: p)}</div>
              <div class="ml-3 w-[250px]">{gettext("Mean")}</div>
              <div class="ml-3 w-[250px]">{gettext("Median")}</div>
            </div>
            <div :for={r <- calculation.rolling} class="flex">
              <div class="size-max">{r.name}</div>
              <div :for={d <- r.data} class="ml-3 w-[250px]">
                <.valuation_field_data :if={d} format="percentage" value={d} />
                <span :if={!d}>&nbsp;</span>
              </div>
              <div class="ml-3 w-[250px]">
                <.valuation_field_data  format="percentage" value={r.mean} />
              </div>
              <div class="ml-3 w-[250px]">
                <.valuation_field_data  format="percentage" value={r.median} />
              </div>
            </div>
          </div>
        </div>

        <div class="mt-4" :if={calculation.raw && length(calculation.raw) > 0}>
          raw table
        </div>

      </.async_result>
    </div>
    """
  end
end
