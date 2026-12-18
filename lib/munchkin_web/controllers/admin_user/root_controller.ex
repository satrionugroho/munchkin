defmodule MunchkinWeb.AdminUser.RootController do
  use MunchkinWeb, :controller

  def home(conn, _params) do
    render(conn, "index.html")
  end

  def logout(conn, _params) do
    conn
    |> configure_session(drop: true)
    |> redirect(to: ~p"/")
  end
end
