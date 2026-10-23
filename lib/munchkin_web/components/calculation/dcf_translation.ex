defmodule MunchkinWeb.Calculation.DCFTranslation do
  use Gettext, backend: MunchkinWeb.Gettext

  use MunchkinWeb.Calculation.Translation,
    backend: Munchkin.Inventory.Fundamental.Calculations.DCF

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
        type: "select",
        name: "cashflow_type",
        label: gettext("Cashflow Type"),
        default: :free_cashflow,
        options: [
          {gettext("Free Cashflow"), :free_cashflow},
          {gettext("Cashflow to Firm"), :cashflow_to_firm},
          {gettext("Operating Cashflow"), :operating_cashflow}
        ]
      },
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
      },
      %{
        type: "number",
        label: gettext("Outstanding Shares"),
        name: "outstanding_shares",
        default: nil
      }
    ]
  end

  @impl true
  def details do
    %{
      name: gettext("Discounted Cashflow"),
      abbr: "DCF",
      description:
        gettext(
          "It is a method used in finance to figure out how much an investment or a company is worth right now."
        )
    }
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
          name: gettext("Cashflow Value"),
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
          key: :enterprise_value,
          name: gettext("Enterprise Value"),
          format: "currency"
        },
        %{
          key: :debt,
          name: gettext("(-) Debt"),
          format: "currency"
        },
        %{
          key: :cash_sti,
          name: gettext("(+) Cash & Short-Term Investment"),
          format: "currency"
        },
        %{
          key: :non_controlling_interest,
          name: gettext("(-) Minority Interest"),
          format: "currency"
        },
        %{
          key: :equity_value,
          name: gettext("Equity Value"),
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
