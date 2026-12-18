defmodule MunchkinWeb.AppSpecificJSON do
  def render("show.json", %{type: "com.chrome.devtools.json"}) do
    %{
      "workspace" => %{
        "root" => Application.app_dir(:munchkin),
        "uuid" => "test"
      }
    }
  end
end
