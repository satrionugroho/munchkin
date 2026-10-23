defmodule Munchkin.Inventory.Fundamental.Provider.Factset do
  use Ecto.Schema

  import Ecto.Changeset, warn: false

  @primary_key {:id, Ecto.UUID, autogenerate: false}
  schema "fundamental_factset" do
    field :data, :map
    field :metadata, :map
  end

  def changeset(factset, attrs \\ %{}) do
    factset
    |> cast(attrs, [:data, :metadata, :id])
    |> validate_required([:id, :data])
  end

  def translate(data, :general) do
    data
  end

  def translate(data, type) do
    with {:ok, available_translations} <- Munchkin.Engine.Translation.translate(to_string(type)),
         ticker <- Map.get(data, "ticker_exchange"),
         fs_date <- Map.get(data, "date"),
         date <- Date.from_iso8601!(fs_date),
         fiscal_year <- Munchkin.Inventory.fiscal_quarter(date),
         translations <- filter_translation(available_translations),
         semi_parsed <- parse_data(data, translations),
         parsed <- precompile(semi_parsed, to_string(type)) do
      Map.put(parsed, "name", ticker)
      |> Map.put("period", "#{date.year}#{fiscal_year}")
    else
      _ -> %{}
    end
  end

  defp precompile(data, "balance_sheet") do
    Map.put(data, "total_current_liabilities", balance_sheet_total_current_liabilities(data))
    |> Map.put("deferred_tax_liabilities", balance_sheet_deferred_tax_liabilities(data))
    |> Map.put("deferred_tax_assets", balance_sheet_deferred_tax_assets(data))
  end

  defp precompile(data, "income_statement") do
    Map.put(data, "net_income_to_shareholders", income_statement_shareholders(data))
    |> Map.put("gross_profit", income_statement_gross_profit(data))
  end

  defp precompile(data, _type) do
    Map.put(data, "cash_in_end_period", cashflow_end_period(data))
    |> then(fn d ->
      Map.put(d, "net_cash_investing", cashflow_net_investing(d))
      |> Map.put("net_cash_operating", cashflow_net_operating(d))
      |> Map.put("net_cash_financing", cashflow_net_financing(d))
    end)
  end

  defp balance_sheet_deferred_tax_liabilities(data) do
    case Map.get(data, "deferred_tax_assets") do
      num when num < 0 -> abs(num)
      _ -> 0
    end
  end

  defp balance_sheet_deferred_tax_assets(data) do
    case Map.get(data, "deferred_tax_assets") do
      num when num < 0 -> 0
      num -> num
    end
  end

  defp balance_sheet_total_current_liabilities(data) do
    ap = Map.get(data, "account_payable", 0)
    std = Map.get(data, "short_term_debt", 0)
    tp = Map.get(data, "taxes_payable", 0)

    case Map.get(data, "total_current_liabilities") do
      num when num > 0 -> num - (ap + std + tp)
      _ -> 0
    end
  end

  defp income_statement_shareholders(data) do
    ni = Map.get(data, "net_income", 0)

    case Map.get(data, "non_controlling_interest") do
      num when num > 0 -> ni - num
      _ -> ni
    end
  end

  defp income_statement_gross_profit(data) do
    case Map.get(data, "gross_profit") do
      num when num > 0 ->
        case Map.get(data, "cogs") do
          cogs when is_number(cogs) -> num - cogs
          _ -> num
        end

      _ ->
        0
    end
  end

  defp cashflow_end_period(data) do
    case Map.get(data, "cash_in_beginning_period") do
      num when num > 0 ->
        s = Map.get(data, "change_in_cash", 0)
        num + s

      _ ->
        0
    end
  end

  defp cashflow_net_financing(data) do
    Map.take(data, [
      "issuance_stocks",
      "dividends_paid",
      "repurchase_stocks",
      "other_financing_activities"
    ])
    |> Map.values()
    |> Enum.reduce(0, &(&1 + &2))
  end

  defp cashflow_net_investing(data) do
    Map.take(data, [
      "investing_purchases",
      "business_acquisition",
      "fixed_assets",
      "capex",
      "other_investing_activities"
    ])
    |> Map.values()
    |> Enum.reduce(0, &(&1 + &2))
  end

  defp cashflow_net_operating(data) do
    Map.take(data, [
      "net_income",
      "stock_based_expense",
      "depreciation_and_amortization",
      "other_operating_activities"
    ])
    |> Map.values()
    |> Enum.reduce(0, &(&1 + &2))
  end

  defp filter_translation(translations) do
    Enum.reduce(translations, %{}, fn
      {key, val}, acc when is_list(val) ->
        Enum.filter(val, &String.contains?(&1, "factset"))
        |> then(&Map.put(acc, key, &1))

      {key, val}, acc when is_bitstring(val) ->
        String.contains?(val, key)
        |> then(fn
          true -> Map.put(acc, key, val)
          _ -> acc
        end)
    end)
  end

  defp parse_data(data, translations) do
    Enum.reduce(translations, %{}, fn {k, item}, acc ->
      Enum.map(item, fn i ->
        String.split(i, ":")
        |> List.last()
        |> then(&get_data(data, &1))
      end)
      |> Enum.reduce(0, &(&1 + &2))
      |> then(&Map.put(acc, k, &1))
    end)
  end

  defp get_data(data, "CALCULATED" <> rest) do
    String.replace(rest, "{", "")
    |> String.replace("}", "")
    |> String.split(",", trim: true)
    |> Enum.map(&get_actual_data(data, &1))
    |> Enum.reduce(0, &(&1 + &2))
  end

  defp get_data(data, key), do: get_actual_data(data, key)

  defp get_actual_data(data, "-" <> key) do
    get_actual_data(data, key)
    |> Kernel.*(-1)
  end

  defp get_actual_data(data, key) when is_bitstring(key) do
    case Map.get(data, "ff_#{key}", 0) do
      num when is_number(num) -> num
      _ -> 0
    end
  end

  defp get_actual_data(_data, _key), do: 0

  defp calculate_calculated_keys(data) do
    Enum.reduce(data, %{}, fn
      {key, val}, acc when is_number(val) ->
        Map.put(acc, key, val)

      {key, val}, acc when is_list(val) ->
        Enum.map(val, &get_actual_data(data, &1))
        |> Enum.sum()
        |> then(&Map.put(acc, key, &1))
    end)
  end
end
