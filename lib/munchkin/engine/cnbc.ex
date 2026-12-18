defmodule Munchkin.Engine.CNBC do
  alias Munchkin.Engine.Jkse.{Config, Session}

  def get(url, opts \\ []) do
    text = do_get(url, opts)

    LazyHTML.from_document(text)
    |> LazyHTML.query(".detail-text .detail-text")
    |> LazyHTML.query("p")
    |> Enum.map(&LazyHTML.text/1)
  end

  defp do_get(path, opts) do
    timeout = Keyword.get(opts, :timeout, 30_000)
    command = System.find_executable("node")
    execfile = Config.runtime_dir() |> Path.join("cnbc.js")

    options = [
      execfile,
      "--user='#{Config.user_agent()}'",
      "--browser='#{Config.driver()}'",
      path
    ]

    GenServer.call(Session, {:text, command, options}, timeout)
  end
end
