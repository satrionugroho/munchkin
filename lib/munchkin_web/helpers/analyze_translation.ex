defmodule MunchkinWeb.Helpers.AnalyzeTranslation do
  use Gettext, backend: MunchkinWeb.Gettext

  def tab do
    [
      %{id: :overview, name: gettext("Overview")},
      %{id: :general, name: gettext("General")},
      %{id: :statement, name: gettext("Statements")},
      %{id: :valuation, name: gettext("Valuations")}
    ]
  end

  def active_valuation do
    [
      %{id: :summary, name: gettext("Summary")},
      %{id: :dcf, name: gettext("DCF")},
      %{id: :ddm, name: gettext("DDM")},
      %{id: :epv, name: gettext("EPV")},
      %{id: :peg, name: gettext("PEG")}
    ]
  end

  def statements do
    [
      %{id: :balance_sheet, name: gettext("Balance Sheet")},
      %{id: :income_statement, name: gettext("Income Statement")},
      %{id: :cashflow, name: gettext("Cashflow")}
    ]
  end

  def valuation do
    [
      %{id: :overview, name: gettext("Overview")},
      %{id: :dcf, name: gettext("DCF")},
      %{id: :ddm, name: gettext("DDM")},
      %{id: :epv, name: gettext("EPV")},
      %{id: :peg, name: gettext("PEG")}
    ]
  end

  def valuation_items do
    [
      %{id: :ebit, name: gettext("EBIT")},
      %{id: :cash_taxes_paid, name: gettext("Cash Taxes Paid")},
      %{id: :change_in_working_capital, name: gettext("Change in Working Capital")},
      %{id: :capex, name: gettext("Capital Expenditure")},
      %{id: :market_capital, name: gettext("Market Capital")},
      %{id: :enterprise_value, name: gettext("Enterprise Value")},
      %{id: :debt, name: gettext("Debt")},
      %{id: :cash, name: gettext("Cash")},
      %{id: :sti, name: gettext("Short-term Investment")},
      %{id: :cash_sti, name: gettext("Cash & Short-term Investment")},
      %{id: :non_controlling_interest, name: gettext("Non-controlling Interest")},
      %{id: :outstanding_shares, name: gettext("Outstanding Shares")},
      %{id: :tax_rate, name: gettext("Tax Rate")},
      %{id: :operating_cashflow, name: gettext("Operating Cashflow")},
      %{id: :free_cashflow, name: gettext("Free Cashflow")},
      %{id: :cashflow_to_firm, name: gettext("Cashflow to Firm")},
      %{id: :growth_rate, name: gettext("Growth Rate")},
      %{id: :decay_rate, name: gettext("Decay Rate")},
      %{id: :sustainable_growth_rate, name: gettext("Sustainable Growth Rate")},
      %{id: :cashflow_type, name: gettext("Cashflow Type")},
      %{id: :cost_of_equity, name: gettext("Cost of Equity")},
      %{id: :evaluation, name: gettext("Evaluation")},
      %{id: :score, name: gettext("Score")},
      %{id: :dps, name: gettext("Dividend Per Share")},
      %{id: :period, name: gettext("Period")},
      %{id: :retention_rate, name: gettext("Retention Rate")},
      %{id: :capex_maintenance, name: gettext("Capital Expenditure Maintenance")},
      %{id: :cash_of_operation, name: gettext("Cash of Operation")},
      %{
        id: :avarage_depreciation_and_amortization,
        name: gettext("Average Depreciation & Amortization")
      },
      %{id: :average_general_administration, name: gettext("Average General & Administrative")},
      %{id: :average_research_and_development, name: gettext("Average Research & Development")},
      %{id: :goodwill_reproduction_value, name: gettext("Goodwill Reproduction Value")},
      %{id: :research_development_value, name: gettext("Research & Development")},
      %{id: :non_interest_value, name: gettext("Non-interest Value")},
      %{id: :sga, name: gettext("General & Administrative")},
      %{id: :rnd, name: gettext("Research & Development")},
      %{id: :model_score, name: gettext("Model Score")},
      %{id: :rolling, name: gettext("Rolling Components")},
      %{id: :raw_data, name: gettext("Model RAW Data")},
      %{id: :cashflow, name: gettext("Cashflow")},
      %{id: :growth, name: gettext("Growth")},
      %{id: :period, name: gettext("Period")},
      %{id: :sum_pv, name: gettext("Sum of PV")},
      %{id: :terminal_value, name: gettext("Terminal Value")},
      %{id: :equity_value, name: gettext("Equity Value")},
      %{id: :fair_value, name: gettext("Intrinsic Fair Value")},
      %{id: :depreciation_and_amortization, name: gettext("Depreciation & Amortization")},
      %{id: :ticker, name: gettext("Ticker")},
      %{id: :price, name: gettext("Current Price")},
      %{id: :average_volume, name: gettext("Average Volume (Last 3-Months)")},
      %{id: :highest_price, name: gettext("52-Week Highest Price")},
      %{id: :lowest_price, name: gettext("52-Week Lowest Price")},
      %{id: :last_price, name: gettext("Last Close Price")},
      %{id: :latest_market_cap, name: gettext("Latest Market Capital")},
      %{id: :general_statistic, name: gettext("General Statistic Data")},
      %{id: :key_financial, name: gettext("Key Financials")},
      %{id: :ebitda, name: gettext("EV/EBITDA")},
      %{id: :revenue, name: gettext("Revenue")},
      %{id: :gross_profit, name: gettext("Gross Profit")},
      %{id: :net_income, name: gettext("Net Income")},
      %{id: :cash_equivalent, name: gettext("Cash & Cash Equivalent")},
      %{id: :current_asset, name: gettext("Current Asset")},
      %{id: :non_current_asset, name: gettext("Non-current Asset")},
      %{id: :total_assets, name: gettext("Total Asset")},
      %{id: :short_term_debt, name: gettext("Short-term Debt")},
      %{id: :current_liabilities, name: gettext("Current Liabilities")},
      %{id: :long_term_debt, name: gettext("Long-term Debt")},
      %{id: :total_equity, name: gettext("Total Equity")},
      %{id: :total_liabilities, name: gettext("Total Liabilities")},
      %{id: :non_current_liabilities, name: gettext("Non-current Liabilities")},
      %{id: :net_cash_operating, name: gettext("Cash from Operating")},
      %{id: :net_cash_investing, name: gettext("Cash from Investing")},
      %{id: :net_cash_financing, name: gettext("Cash from Financing")},
      %{id: :change_in_cash, name: gettext("Net Change in Cash")},
      %{id: :epv, name: gettext("EPV")},
      %{id: :moat, name: gettext("Moat")},
      %{id: :reproduction_value, name: gettext("Reproduction Value")},
      %{id: :marketing_expenses_of_sales, name: gettext("% Marketing Expenses of Sales")},
      %{id: :off_charges, name: gettext("Off Charges")},
      %{id: :goodwill, name: gettext("Goodwill")},
      %{id: :historical_growth, name: gettext("Historical Growth")},
      %{id: :total_sales, name: gettext("Total Sales")},
      %{id: :marketing_expenses, name: gettext("Marketing Expenses")},
      %{id: :interest_liabilities, name: gettext("Interest Bearing Liabilities")},
      %{id: :non_interest_liabilities, name: gettext("Non-interest Bearinig Liabilities")},
      %{id: :epv_value_on_asset, name: gettext("Fair-Value on Asset")},
      %{id: :epv_value_on_income, name: gettext("Fair-Value on Income")},
      %{id: :epv_title, name: gettext("Earning Power Value")},
      %{
        id: :epv_description,
        name:
          gettext(
            "It is a financial valuation model to determines a stock's worth based on current earnings without factoring in future growth"
          )
      },
      %{id: :ddm_title, name: gettext("Dividend Discounted Model")},
      %{
        id: :ddm_description,
        name:
          gettext(
            "It calculates a stock's intrinsic value by finding the present value of all its expected future dividend payments"
          )
      },
      %{id: :dcf_title, name: gettext("Discounted Cashflow Model")},
      %{
        id: :dcf_description,
        name:
          gettext(
            "It is a valuation model used to estimate the value of an investment or company based on its expected future cash flows adjusted for the time value of money"
          )
      }
    ]
  end
end
