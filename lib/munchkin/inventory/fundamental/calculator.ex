defmodule Munchkin.Inventory.Fundamental.Calculator do
  alias Munchkin.Inventory.Fundamental.{BalanceSheet, Schema}

  def wacc(%BalanceSheet{} = bs, beta, opts \\ []) do
    tax_rate = Keyword.get(opts, :tax_rate, 0.22)
    cost_of_debt = Keyword.get(opts, :cost_of_debt, 0.05)

    weight_equity = bs.total_equity / bs.total_liabilities_and_equity
    weight_debt = bs.total_liabilities / bs.total_liabilities_and_equity

    cost_of_equity = cost_of_equity(beta, opts)

    weight_equity
    |> Kernel.*(cost_of_equity)
    |> then(fn res ->
      weight_debt
      |> Kernel.*(cost_of_debt)
      |> Kernel.*(1 - tax_rate)
      |> then(&Kernel.+(res, &1))
    end)
  end

  def cost_of_equity(beta, opts \\ []) do
    market_risk = Keyword.get(opts, :market_risk, 0.05)
    risk_free_rate = Keyword.get(opts, :risk_free_rate, 0.04)

    beta
    |> Kernel.*(market_risk - risk_free_rate)
    |> Kernel.+(risk_free_rate)
  end

  def fcff_net_income(%Schema{} = fd1, %Schema{} = fd2, opts \\ []) do
    tax_rate = Keyword.get(opts, :tax_rate, 0.22)

    wo = change_in_working_capital(fd1.balance_sheet, fd2.balance_sheet)

    interest_expense =
      case fd1.income_statement.income_tax_expense do
        num when num > 0 -> num
        num -> Kernel.*(num, -1)
      end
      |> Kernel.*(1 - tax_rate)

    fd1.income_statement.net_income
    |> Kernel.+(fd1.income_statement.depreciation_and_amortization)
    |> Kernel.-(fd1.cashflow.capex)
    |> Kernel.-(wo)
    |> Kernel.+(interest_expense)
  end

  def fcff_net_income(_, _, _), do: 0

  def fcff_cfo(%Schema{} = fd1, opts \\ []) do
    tax_rate = Keyword.get(opts, :tax_rate, 0.22)

    interest_expense =
      case fd1.income_statement.income_tax_expense do
        num when num > 0 -> num
        num -> Kernel.*(num, -1)
      end
      |> Kernel.*(1 - tax_rate)

    fd1.cashflow.net_cash_operating
    |> Kernel.+(interest_expense)
    |> Kernel.-(fd1.cashflow.capex)
  end

  def fcff_nopat(%Schema{} = fd1, %Schema{} = fd2) do
    wo = change_in_working_capital(fd1.balance_sheet, fd2.balance_sheet)

    fd1.cashflow.net_cash_operating
    |> Kernel.+(fd1.income_statement.depreciation_and_amortization)
    |> Kernel.-(fd1.cashflow.capex)
    |> Kernel.-(wo)
  end

  def fcff_nopat(_, _), do: 0

  def fcfe_net_income(%Schema{} = fd1, %Schema{} = fd2) do
    wo = change_in_working_capital(fd1.balance_sheet, fd2.balance_sheet)

    fcfe_cfo(fd1)
    |> Kernel.+(fd1.income_statement.depreciation_and_amortization)
    |> Kernel.-(wo)
  end

  def fcfe_net_income(_, _), do: 0

  def fcfe_cfo(%Schema{} = fd1) do
    fd1.cashflow.net_cash_operating
    |> Kernel.-(fd1.cashflow.capex)
    |> Kernel.+(fd1.cashflow.net_cash_financing)
  end

  def fcfe_cfo(_), do: 0

  def fcfe(%Schema{} = fd) do
    [
      fd.income_statement.net_income,
      fd.cashflow.depreciation_and_amortization,
      -fd.cashflow.capex,
      net_debt(fd)
    ]
    |> Enum.sum()
  end

  defp change_in_working_capital(%BalanceSheet{} = bs1, %BalanceSheet{} = bs2) do
    bs1.total_current_assets
    |> Kernel.-(bs1.total_liabilities)
    |> then(fn v ->
      bs2.total_current_assets
      |> Kernel.-(bs2.total_liabilities)
      |> then(&Kernel.-(v, &1))
    end)
  end

  defp change_in_working_capital(%BalanceSheet{} = _bs1, _), do: 0

  def net_debt(%Schema{} = fd) do
    fd.balance_sheet.short_term_debt
    |> Kernel.+(fd.balance_sheet.long_term_debt)
    |> Kernel.-(fd.balance_sheet.cash_equivalent)
  end

  def net_present_value([_ | _] = data, discount) do
    Enum.with_index(data, fn
      0, _ ->
        0

      el, index ->
        :math.pow(1 + discount, index + 1)
        |> then(&(el / &1))
    end)
    |> Enum.sum()
  end
end
