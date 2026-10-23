defmodule MunchkinWeb.Analysis.Overview do
  use MunchkinWeb, :live_component

  def update(assigns, socket) do
    socket
    |> assign_new(:subcriber, fn ->
      Phoenix.PubSub.subscribe(Munchkin.PubSub, "analysis:BBCA")
    end)
    |> ok()
  end

  def handle_event(evt, params, socket) do
    IO.inspect({evt, params})

    noreply(socket)
  end

  def render(assigns) do
    ~H"""
        <div>
          Overview
        </div>
    """
  end
end
