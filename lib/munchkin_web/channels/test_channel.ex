defmodule MunchkinWeb.TestChannel do
  use MunchkinWeb, :channel

  def join("test:lobby", payload, socket) do
    IO.inspect(payload)

    {:ok, socket}
  end
end
