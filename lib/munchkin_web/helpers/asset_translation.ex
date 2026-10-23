defmodule MunchkinWeb.Helpers.AssetTranslation do
  use Gettext, backend: MunchkinWeb.Gettext

  def items do
    [
      %{id: 1, key: "id", label: gettext("Name (ID)")},
      %{id: 2, key: "address", label: gettext("Address")},
      %{id: 3, key: "email", label: gettext("Email")},
      %{id: 4, key: "type", label: gettext("Type")},
      %{id: 5, key: "industry", label: gettext("Industry (Subindustry)")},
      %{id: 6, key: "sector", label: gettext("Sector (Subsector)")}
    ]
  end
end
