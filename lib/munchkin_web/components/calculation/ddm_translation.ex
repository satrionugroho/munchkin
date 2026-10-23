defmodule MunchkinWeb.Calculation.DDMTranslation do
  use Gettext, backend: MunchkinWeb.Gettext

  use MunchkinWeb.Calculation.Translation,
    backend: Munchkin.Inventory.Fundamental.Calculations.DDM

  @impl true
  def details do
    %{
      name: gettext("Dividend Discounted Model"),
      abbr: "DDM",
      description:
        gettext(
          "It is a quantitative method used to predict the fair price or intrinsic value of a company's stock"
        )
    }
  end

  @impl true
  def params do
    Enum.map(form_options(), fn m ->
      name = Map.get(m, :name) |> MunchkinWeb.Utils.safe_to_atom()
      {name, Map.get(m, :default)}
    end)
  end

  @impl true
  def form_options do
    [
      %{
        type: "number",
        label: gettext("Growth Rate"),
        name: "growth_rate",
        default: 0.06
      },
      %{
        type: "number",
        label: gettext("Decay Rate"),
        name: "decay_rate",
        default: 0.2
      },
      %{
        type: "number",
        label: gettext("Sustainable Growth Rate"),
        name: "sustainable_growth_rate",
        default: 0.0
      },
      %{
        type: "number",
        label: gettext("Cost of Equity"),
        name: "cost_of_equity",
        default: 0.06
      }
    ]
  end

  @impl true
  def detailed_structure do
    %{
      :score => [
        %{
          key: :period,
          name: gettext("Period"),
          format: "string"
        },
        %{
          key: :cashflow,
          name: gettext("Dividend Per Share"),
          format: "currency"
        },
        %{
          key: :growth,
          name: gettext("Growth"),
          format: "percentage"
        }
      ],
      evaluation: [
        %{
          key: :sum_pv,
          name: gettext("Present Value (SUM)"),
          format: "currency"
        },
        %{
          key: :terminal_value,
          name: gettext("Terminal Value"),
          format: "currency"
        },
        %{
          key: :fair_value,
          name: gettext("Intrinsic Fair-value"),
          format: "currency"
        }
      ],
      result: %{
        key: :result,
        name: gettext("Calculated Fair-value"),
        format: "number"
      },
      close_price: %{
        key: :close_price,
        name: gettext("Current Price"),
        format: "number"
      },
      projected: %{
        key: :projected,
        name: gettext("Projected Upside/(Downside)"),
        format: "number"
      }
    }
  end
end
