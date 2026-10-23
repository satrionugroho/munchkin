defmodule Munchkin.Inventory.Fundamental.IncomeStatement do
  @derive [JSON.Encoder, Jason.Encoder]
  defstruct [
    :name,
    :revenue,
    :cogs,
    :gross_profit,
    :sales_marketing,
    :research_development,
    :general_administrative,
    :depreciation_and_amortization,
    :other_operating_income,
    :other_operating_expense,
    :operating_income,
    :non_operating_income,
    :non_operating_expense,
    :income_before_tax,
    :income_tax_expense,
    :other_comprehensive_income,
    :net_income,
    :non_controlling_interest,
    :net_income_to_shareholders,
    :basic_eps,
    :basic_discontinued_eps,
    :diluted_eps,
    :diluted_discontinued_eps
  ]

  @type t :: %__MODULE__{
          name: String.t(),
          revenue: Decimal.t(),
          cogs: Decimal.t(),
          gross_profit: Decimal.t(),
          sales_marketing: Decimal.t(),
          research_development: Decimal.t(),
          general_administrative: Decimal.t(),
          depreciation_and_amortization: Decimal.t(),
          other_operating_income: Decimal.t(),
          other_operating_expense: Decimal.t(),
          operating_income: Decimal.t(),
          non_operating_income: Decimal.t(),
          non_operating_expense: Decimal.t(),
          income_before_tax: Decimal.t(),
          income_tax_expense: Decimal.t(),
          other_comprehensive_income: Decimal.t(),
          net_income: Decimal.t(),
          non_controlling_interest: Decimal.t(),
          net_income_to_shareholders: Decimal.t(),
          basic_eps: Decimal.t(),
          basic_discontinued_eps: Decimal.t(),
          diluted_eps: Decimal.t(),
          diluted_discontinued_eps: Decimal.t()
        }

  def ebit(data, type \\ :normal)

  def ebit(%__MODULE__{} = data, :alternative) do
    data.gross_profit - data.other_operating_expense - data.non_operating_expense
  end

  def ebit(%__MODULE__{} = data, :net_income) do
    data.net_income + data.income_tax_expense
  end

  def ebit(%__MODULE__{} = data, _) do
    data.revenue - data.cogs - data.other_operating_expense - data.non_operating_expense
  end

  def ebit(_, _), do: error("EBIT")

  def ebitda(data, type \\ :normal)

  def ebitda(%__MODULE__{} = data, :operating) do
    data.operating_income + data.depreciation_and_amortization
  end

  def ebitda(%__MODULE__{} = data, type) do
    ebit(data, type) + data.depreciation_and_amortization
  end

  def ebitda(_, _), do: error("EBITDA")

  def dividend_payout_ratio(%__MODULE__{} = data, dps) do
    case eps(data) do
      num when num > 0 -> dps / num
      _ -> 0.0
    end
  end

  def dividend_payout_ratio(_, _), do: error("dividend payout ratio")

  def retention_rate(%__MODULE__{} = data, dps) do
    case dividend_payout_ratio(data, dps) do
      num when num > 0 -> 1 - num
      _ -> 0.0
    end
  end

  def retention_rate(_, _), do: error("retention ratio")

  def sustainable_growth_rate(%__MODULE__{} = data, dps) do
    case dividend_payout_ratio(data, dps) do
      num when num > 0 ->
        nil
    end
  end

  defp eps(data) do
    cond do
      data.basic_eps != nil and data.basic_eps > 0 ->
        data.basic_eps

      data.basic_discontinued_eps != nil and data.basic_discontinued_eps > 0 ->
        data.basic_discontinued_eps

      data.diluted_eps != nil and data.diluted_eps > 0 ->
        data.diluted_eps

      data.diluted_discontinued_eps != nil and data.diluted_discontinued_eps > 0 ->
        data.diluted_discontinued_eps

      true ->
        0.0
    end
  end

  def error(type) do
    :logger.warning("cannot calculate #{type} outside the #{inspect(__MODULE__)} struct")

    0
  end

  defimpl Inspect, for: __MODULE__ do
    def inspect(%_mod{name: name}, _opts) do
      "#IncomeStatement<ticker: #{name}, rest: ...>"
    end

    def inspect(data, _opts) do
      name = Map.get(data, :name)
      "#IncomeStatement<ticker: #{name}, data: ...>"
    end
  end

  defimpl Enumerable, for: __MODULE__ do
    def count(map) do
      {:ok, map_size(map)}
    end

    def member?(map, {key, value}) do
      {:ok, match?(%{^key => ^value}, map)}
    end

    def member?(_map, _other) do
      {:ok, false}
    end

    def slice(map) do
      size = map_size(map)
      {:ok, size, &Enumerable.List.slice(&1)}
    end

    def reduce(map, acc, fun) do
      Enumerable.List.reduce(:maps.to_list(map), acc, fun)
    end
  end
end
