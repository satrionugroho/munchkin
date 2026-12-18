defmodule MunchkinWeb.EndUser.HomeController do
  use MunchkinWeb, :controller

  def index(conn, _params) do
    with user <- get_current_user(conn),
         [_ | _] = overview_tickers <- user.personalization.overview_tickers,
         ticker_symbols <- Enum.join(overview_tickers, ",") do
      render(conn, :index, ticker_symbols: ticker_symbols)
    end
  end

  def logout(conn, _params) do
    conn
    |> configure_session(drop: true)
    |> redirect(to: ~p"/")
  end

  def bench(conn, params) do
    render(conn, :bench)
  end
end
