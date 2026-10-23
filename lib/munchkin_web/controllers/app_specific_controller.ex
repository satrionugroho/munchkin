defmodule MunchkinWeb.AppSpecificController do
  use MunchkinWeb, :controller

  def show(conn, %{"test" => test}) do
    render(conn, "show.json", type: test)
  end
end
