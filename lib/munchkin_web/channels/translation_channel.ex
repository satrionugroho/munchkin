defmodule MunchkinWeb.TranslationChannel do
  use MunchkinWeb, :channel

  @app_name Application.compile_env!(:munchkin, [Munchkin, :name])

  def join("language:" <> _, _, socket) do
    send(self(), :after_join)
    {:ok, socket}
  end

  def join(_, _, socket) do
    {:ok, socket}
  end

  def handle_in("get", _payload, socket) do
    broadcast!(socket, "translation", translation_data())

    {:noreply, socket}
  end

  def handle_info(:after_join, socket) do
    data =
      [
        transaction_status(),
        transaction_labels(),
        transaction_list_items(),
        portfolio_list_items(),
        analyze_tab_items(),
        valuation_items(),
        analyze_tab_items(),
        asset_translation_items(),
        analyze_overview_items(),
        valuation_components_items(),
        admin_user_list()
      ]
      |> :lists.flatten()
      |> Enum.uniq_by(& &1.key)

    segmented =
      [
        balance_sheet_items(),
        income_statement_items(),
        cashflow_items()
      ]
      |> :lists.flatten()

    broadcast!(socket, "language", %{languages: data, segmented: segmented})
    {:noreply, socket}
  end

  defp translation_data do
    %{
      transaction_status: transaction_status(),
      analize_tab: analize_tab()
    }
  end

  defp transaction_status do
    [
      %{label: gettext("Pending"), key: "pending"},
      %{label: gettext("Queue"), key: "queue"},
      %{label: gettext("Ongoing"), key: "ongoing"},
      %{label: gettext("Executed"), key: "executed"}
    ]
  end

  defp transaction_labels do
    [
      %{label: gettext("Total transactions"), key: "transaction_primary_title"},
      %{label: gettext("Number of transactions"), key: "transaction_primary_subtitle"},
      %{label: gettext("Total number of transactions"), key: "transaction_primary_description"},
      %{label: gettext("Current Month"), key: "transaction_current_title"},
      %{label: gettext("Current Month transactions"), key: "transaction_current_subtitle"},
      %{
        label: gettext("Total current month transactions amount "),
        key: "transaction_current_description"
      }
    ]
  end

  defp transaction_list_items do
    [
      %{label: gettext("Asset ID"), key: "asset_id"},
      %{label: gettext("Quantity (LOT)"), key: "qty_lot"},
      %{label: gettext("Average Price"), key: "average_price"},
      %{label: gettext("Current Value"), key: "current_value"},
      %{label: gettext("Quantity @ Price"), key: "qty_price"},
      %{label: gettext("Transaction Date"), key: "trx_date"},
      %{label: gettext("Fee"), key: "fee"},
      %{label: gettext("Total transaction"), key: "total_transaction"},
      %{label: gettext("Unique ID"), key: "unique_transaction_id"},
      %{label: gettext("Asset Name"), key: "asset_name"},
      %{label: gettext("Transaction Status"), key: "trx_status"},
      %{label: gettext("Net Value"), key: "net_value"},
      %{label: gettext("Settlement Date"), key: "settlement_date"}
    ]
  end

  defp portfolio_list_items do
    [
      %{label: gettext("Realized Amount"), key: "portfolio_realization_title"},
      %{label: gettext("Your actual gain"), key: "portfolio_realization_subtitle"},
      %{
        label: gettext("Realized amount within period of time"),
        key: "portfolio_realization_description"
      },
      %{label: gettext("Unrealized Amount"), key: "portfolio_unrealized_title"},
      %{label: gettext("Your vague gain"), key: "portfolio_unrealized_subtitle"},
      %{
        label: gettext("Unrealized amount in current time"),
        key: "portfolio_unrealized_description"
      },
      %{label: gettext("All your invested amount"), key: "portfolio_invested_title"},
      %{label: gettext("Your wealth"), key: "portfolio_invested_subtitle"},
      %{label: gettext("All amount invested in"), key: "portfolio_invested_description"}
    ]
  end

  defp analyze_tab_items do
    [
      %{key: "overview_tab", name: gettext("Overview")},
      %{key: "general_tab", name: gettext("General")},
      %{key: "statement_tab", name: gettext("Statements")},
      %{key: "valuation_tab", name: gettext("Valuations")},
      %{key: "quality_tab", name: gettext("Quality")}
    ]
  end

  defp analyze_overview_items do
    [
      %{key: "general_statistic", name: gettext("Valuations")},
      %{key: "yearly", name: gettext("Yearly")},
      %{key: "quarterly", name: gettext("Quarterly")},
      %{key: "currency_default", name: gettext("Short")},
      %{key: "currency_full", name: gettext("Full")}
    ]
  end

  defp asset_translation_items do
    [
      %{id: 1, key: "id", label: gettext("Name (ID)")},
      %{id: 2, key: "address", label: gettext("Address")},
      %{id: 3, key: "email", label: gettext("Email")},
      %{id: 4, key: "type", label: gettext("Type")},
      %{id: 5, key: "industry", label: gettext("Industry (Subindustry)")},
      %{id: 6, key: "sector", label: gettext("Sector (Subsector)")},
      %{id: 6, key: "general_information", label: gettext("General Information")}
    ]
  end

  defp balance_sheet_items do
    MunchkinWeb.Helpers.BalanceSheetTranslation.displayed()
    |> Enum.map(fn m -> Map.put(m, :type, "bs") end)
  end

  defp cashflow_items do
    MunchkinWeb.Helpers.CashflowTranslation.displayed()
    |> Enum.map(fn m -> Map.put(m, :type, "cf") end)
  end

  defp income_statement_items do
    MunchkinWeb.Helpers.IncomeStatementTranslation.displayed()
    |> Enum.map(fn m -> Map.put(m, :type, "is") end)
  end

  def valuation_items do
    [
      %{key: :statements, name: gettext("Financial Statements")},
      %{key: :balance_sheet, name: gettext("Balance Sheet")},
      %{key: :income_statement, name: gettext("Income Statement")},
      %{key: :ebit, name: gettext("EBIT")},
      %{key: :cash_taxes_paid, name: gettext("Cash Taxes Paid")},
      %{key: :change_in_working_capital, name: gettext("Change in Working Capital")},
      %{key: :capex, name: gettext("Capital Expenditure")},
      %{key: :market_capital, name: gettext("Market Capital")},
      %{key: :enterprise_value, name: gettext("Enterprise Value")},
      %{key: :debt, name: gettext("Debt")},
      %{key: :cash, name: gettext("Cash")},
      %{key: :sti, name: gettext("Short-term Investment")},
      %{key: :cash_sti, name: gettext("Cash & Short-term Investment")},
      %{key: :non_controlling_interest, name: gettext("Non-controlling Interest")},
      %{key: :outstanding_shares, name: gettext("Outstanding Shares")},
      %{key: :tax_rate, name: gettext("Tax Rate")},
      %{key: :operating_cashflow, name: gettext("Operating Cashflow")},
      %{key: :free_cashflow, name: gettext("Free Cashflow")},
      %{key: :cashflow_to_firm, name: gettext("Cashflow to Firm")},
      %{key: :growth_rate, name: gettext("Growth Rate")},
      %{key: :decay_rate, name: gettext("Decay Rate")},
      %{key: :sustainable_growth_rate, name: gettext("Sustainable Growth Rate")},
      %{key: :cashflow_type, name: gettext("Cashflow Type")},
      %{key: :cost_of_equity, name: gettext("Cost of Equity")},
      %{key: :evaluation, name: gettext("Evaluation")},
      %{key: :score, name: gettext("Score")},
      %{key: :dps, name: gettext("Dividend Per Share")},
      %{key: :period, name: gettext("Period")},
      %{key: :retention_rate, name: gettext("Retention Rate")},
      %{key: :capex_maintenance, name: gettext("Capital Expenditure Maintenance")},
      %{key: :cash_of_operation, name: gettext("Cash of Operation")},
      %{
        key: :average_depreciation_and_amortization,
        name: gettext("Average Depreciation & Amortization")
      },
      %{key: :average_general_administration, name: gettext("Average General & Administrative")},
      %{key: :average_research_and_development, name: gettext("Average Research & Development")},
      %{key: :goodwill_reproduction_value, name: gettext("Goodwill Reproduction Value")},
      %{key: :research_development_value, name: gettext("Research & Development")},
      %{key: :non_interest_value, name: gettext("Non-interest Value")},
      %{key: :sga, name: gettext("General & Administrative")},
      %{key: :rnd, name: gettext("Research & Development")},
      %{key: :model_score, name: gettext("Model Score")},
      %{key: :model_input, name: gettext("Model Input")},
      %{key: :rolling, name: gettext("Rolling Components")},
      %{key: :raw_data, name: gettext("Model RAW Data")},
      %{key: :cashflow, name: gettext("Cashflow")},
      %{key: :growth, name: gettext("Growth")},
      %{key: :period, name: gettext("Period")},
      %{key: :sum_pv, name: gettext("Sum of PV")},
      %{key: :difference, name: gettext("Difference")},
      %{key: :terminal_value, name: gettext("Terminal Value")},
      %{key: :equity_value, name: gettext("Equity Value")},
      %{key: :fair_value, name: gettext("Intrinsic Fair Value")},
      %{key: :depreciation_and_amortization, name: gettext("Depreciation & Amortization")},
      %{key: :ticker, name: gettext("Ticker")},
      %{key: :price, name: gettext("Current Price")},
      %{key: :average_volume, name: gettext("Average Volume (Last 3-Months)")},
      %{key: :highest_price, name: gettext("52-Week Highest Price")},
      %{key: :lowest_price, name: gettext("52-Week Lowest Price")},
      %{key: :last_price, name: gettext("Last Close Price")},
      %{key: :latest_market_cap, name: gettext("Latest Market Capital")},
      %{key: :general_statistic, name: gettext("General Statistic Data")},
      %{key: :key_financial, name: gettext("Key Financials")},
      %{key: :ebitda, name: gettext("EBITDA")},
      %{key: :revenue, name: gettext("Revenue")},
      %{key: :gross_profit, name: gettext("Gross Profit")},
      %{key: :net_income, name: gettext("Net Income")},
      %{key: :cash_equivalent, name: gettext("Cash & Cash Equivalent")},
      %{key: :current_asset, name: gettext("Current Asset")},
      %{key: :non_current_asset, name: gettext("Non-current Asset")},
      %{key: :total_assets, name: gettext("Total Asset")},
      %{key: :short_term_debt, name: gettext("Short-term Debt")},
      %{key: :current_liabilities, name: gettext("Current Liabilities")},
      %{key: :long_term_debt, name: gettext("Long-term Debt")},
      %{key: :total_equity, name: gettext("Total Equity")},
      %{key: :total_liabilities, name: gettext("Total Liabilities")},
      %{key: :non_current_liabilities, name: gettext("Non-current Liabilities")},
      %{key: :net_cash_operating, name: gettext("Cash from Operating")},
      %{key: :net_cash_investing, name: gettext("Cash from Investing")},
      %{key: :net_cash_financing, name: gettext("Cash from Financing")},
      %{key: :change_in_cash, name: gettext("Net Change in Cash")},
      %{key: :epv, name: gettext("EPV")},
      %{key: :moat, name: gettext("Moat")},
      %{key: :reproduction_value, name: gettext("Reproduction Value")},
      %{key: :marketing_expenses_of_sales, name: gettext("% Marketing Expenses of Sales")},
      %{key: :off_charges, name: gettext("Off Charges")},
      %{key: :goodwill, name: gettext("Goodwill")},
      %{key: :historical_growth, name: gettext("Historical Growth")},
      %{key: :total_sales, name: gettext("Total Sales")},
      %{key: :marketing_expenses, name: gettext("Marketing Expenses")},
      %{key: :interest_liabilities, name: gettext("Interest Bearing Liabilities")},
      %{key: :non_interest_liabilities, name: gettext("Non-interest Bearinig Liabilities")},
      %{key: :calculate, name: gettext("Calculate")},
      %{key: :cash_and_marketable, name: gettext("Cash and Marketable")},
      %{key: :receivable, name: gettext("Receivables")},
      %{key: :idx_chart_data, name: gettext("IDX Chart Data")},
      %{key: :idx_performance, name: gettext("IDX Performance")},
      %{key: :analyze_detail_pages_title, name: gettext("Analyze Detail for")},
      %{key: :analyze_pages_title, name: gettext("Analyze | %{name}", name: @app_name)},
      %{key: :overview_pages_title, name: gettext("Overview | %{name}", name: @app_name)},
      %{key: :portfolio_pages_title, name: gettext("Portfolio | %{name}", name: @app_name)},
      %{key: :screener_pages_title, name: gettext("Screener | %{name}", name: @app_name)},
      %{key: :transaction_pages_title, name: gettext("Transactions | %{name}", name: @app_name)},
      %{key: :total_portfolio_title, name: gettext("Total Portfolio")},
      %{key: :total_portfolio_subtitle, name: gettext("Number of portfolio in your account")},
      %{
        key: :total_portfolio_description,
        name: gettext("Portfolio is a asset you have in your account")
      },
      %{key: :total_transaction_title, name: gettext("Total Transactions")},
      %{
        key: :total_transaction_subtitle,
        name: gettext("Number of transactions you already deals")
      },
      %{
        key: :total_transaction_description,
        name: gettext("Total of transactions you have done")
      },
      %{key: :reports_title, name: gettext("Reports")},
      %{key: :reports_subtitle, name: gettext("Your detailed reports")},
      %{
        key: :reports_description,
        name: gettext("Reports can shows you a lot of detailed history, transactions, and etc")
      },
      %{key: :epv_value_on_asset, name: gettext("Fair-Value on Asset")},
      %{key: :epv_value_on_income, name: gettext("Fair-Value on Income")},
      %{key: :epv_title, name: gettext("Earning Power Value")},
      %{
        key: :epv_description,
        name:
          gettext(
            "It is a financial valuation model to determines a stock's worth based on current earnings without factoring in future growth"
          )
      },
      %{key: :ddm_title, name: gettext("Dividend Discounted Model")},
      %{
        key: :ddm_description,
        name:
          gettext(
            "It calculates a stock's intrinsic value by finding the present value of all its expected future dividend payments"
          )
      },
      %{key: :dcf_title, name: gettext("Discounted Cashflow Model")},
      %{
        key: :dcf_description,
        name:
          gettext(
            "It is a valuation model used to estimate the value of an investment or company based on its expected future cash flows adjusted for the time value of money"
          )
      },
      %{key: :peg_title, name: gettext("Power Earning Growth")},
      %{key: :peg_score_title, name: gettext("PEG Score")},
      %{key: :pe_score_title, name: gettext("PE Score")},
      %{
        key: :peg_description,
        name:
          gettext(
            "It is a stock valuation metric that divides a company's Price-to-Earnings (P/E) ratio by its expected earnings growth rate."
          )
      },
      %{key: :mean_intrinsic_value, name: gettext("Intrinsic Fair-Value (Mean)")},
      %{key: :median_intrinsic_value, name: gettext("Intrinsic Fair-Value (Median)")},
      %{key: :bgf_title, name: gettext("Benjamin Graham Model")},
      %{key: :evebitda_title, name: gettext("EVEBITDA")},
      %{
        key: :evebitda_description,
        name:
          gettext(
            "a financial valuation ratio used to measure a company's total value relative to its core operating earnings"
          )
      },
      %{key: :nnwc_title, name: gettext("Net-Working Capital")},
      %{
        key: :nnwc_description,
        name:
          gettext(
            "a highly conservative asset-based valuation measure popularized by Benjamin Graham. It estimates what a company’s current assets might be worth in a liquidation-style scenario after applying discounts to less certain assets and subtracting all liabilities in full"
          )
      },
      %{key: :ncav_title, name: gettext("Net-Current Asset Value")},
      %{
        key: :ncav_description,
        name:
          gettext(
            "are an important financial metric when evaluating a company's financial health"
          )
      },
      %{key: :am_title, name: gettext("Acquirer's Multiple")},
      %{
        key: :am_description,
        name:
          gettext(
            "AM is a quantitative value investing metric developed by Tobias Carlisle to identify undervalued stocks and potential takeover targets."
          )
      },
      %{key: :current_share_price, name: gettext("Current Share Price")},
      %{key: :diluted_shares, name: gettext("Diluted Shares")},
      %{
        key: :bgf_description,
        name: gettext("Formula from The Intelligent Investor and Security Analysis.")
      },
      %{
        key: :piotrosky_description,
        name:
          gettext(
            "To determine strength of firm's financial position. Score between 0 - 9; the higher the score, the better."
          )
      },
      %{
        key: :piotrosky_title,
        name: gettext("Piotrosky F-Score")
      },
      %{
        key: :shareholder_yield_description,
        name:
          gettext(
            "3 ways that profits can be returned to shareholders - (1) Dividends, (2) Stock buyback, (3) Debt paydown."
          )
      },
      %{
        key: :shareholder_yield_title,
        name: gettext("Shareholder's Yield")
      },
      %{
        key: :beneish_description,
        name:
          gettext(
            "To determine whether a company has manipulated its profits; a score greater than -2.22 means possible/likely manipulation, while a score greater than -1.78 indicates a strong likelihood of manipulation."
          )
      },
      %{
        key: :beneish_title,
        name: gettext("Beneish M-Score")
      },
      %{
        key: :altman_description,
        name:
          gettext(
            "Predictor of bankruptcy, originally developed for manufacturing companies; score >= 3.0 means safe, score 2.7 - 3.0 means probably safe, score 1.8 - 2.7 means company is likely to bankrupt within 2 years, score <= 1.8 means highly likely to be bankrupt"
          )
      },
      %{
        key: :altman_title,
        name: gettext("Altman Z-Score")
      },
      %{
        key: :dupont_description,
        name: gettext("To determine the valuation of a company if it were to be liquidated.")
      },
      %{
        key: :dupont_title,
        name: gettext("Dupont Analysis")
      },
      %{
        key: :unholy_description,
        name:
          gettext(
            "Uses three risk factors to identify stocks that might be overvalued, financially weak and poorly managed."
          )
      },
      %{
        key: :unholy_title,
        name: gettext("Unholy Trinity")
      },
      %{
        key: :bs_accrual_description,
        name:
          gettext(
            "Earnings growth due to accrual growth is not sustainable. Safe = -10% to 10%; Warning = -25% to - 10% or 10% to 25%; Danger = <-25% or >25%"
          )
      },
      %{
        key: :bs_accrual_title,
        name: gettext("Balance Sheet Accruals")
      },
      %{
        key: :cf_accrual_description,
        name:
          gettext(
            "Earnings growth due to accrual growth is not sustainable. Safe = -10% to 10%; Warning = -25% to - 10% or 10% to 25%; Danger = <-25% or >25%"
          )
      },
      %{
        key: :cf_accrual_title,
        name: gettext("Cashflow Accruals")
      },
      %{
        key: :sloan_description,
        name:
          gettext(
            "Earnings growth due to accrual growth is not sustainable. Safe = -10% to 10%; Warning = -25% to - 10% or 10% to 25%; Danger = <-25% or >25%"
          )
      },
      %{
        key: :sloan_title,
        name: gettext("Sloan Ratio")
      },
      %{
        key: :tlta_description,
        name: gettext("Common measure of company's leverage")
      },
      %{
        key: :tlta_title,
        name: gettext("Total Liabilities / Total Assets")
      },
      %{
        key: :magic_formula_description,
        name:
          gettext(
            "Screen cheap stocks with a high earnings yield and high return on capital for a given basket of market cap"
          )
      },
      %{
        key: :magic_formula_title,
        name: gettext("Magic FOrmula")
      },
      %{key: :fully_diluted_eps, name: gettext("Fully Diluted EPS")},
      %{key: :pe_stock_growth, name: gettext("PE of Stock with 0% Growth")},
      %{key: :growth_pe, name: gettext("Growth PE")},
      %{key: :total_pe, name: gettext("Total PE")},
      %{key: :yield_adjustment, name: gettext("Yield Adjustment")},
      %{key: :stock_growth, name: gettext("PE of Stock with 0% Growth")},
      %{key: :growth_multiplier, name: gettext("Growth Multiplier")},
      %{key: :minimum_rate_return, name: gettext("Minimum Required Rate of Return")},
      %{key: :corporate_bond_rate, name: gettext("AAA Corporate Bond Rate")},
      %{key: :eps, name: gettext("EPS")},
      %{key: :mean, name: gettext("Mean")},
      %{key: :median, name: gettext("Median")},
      %{key: :minority_interest, name: gettext("Non-controlling Interest")},
      %{key: :ev_ebit, name: gettext("EV/EBIT")},
      %{key: :adjusted_epv, name: gettext("EV/EBIT")},
      %{key: :unadjusted_epv, name: gettext("EV/EBIT")},
      %{key: :pe_value, name: gettext("P/E Value")},
      %{key: :peg_value, name: gettext("P/EG Value")},
      %{key: :ev_ebitda, name: gettext("EV/EBITDA")},
      %{key: :rolling_value, name: gettext("Rolling Growth")},
      %{key: :nnwc, name: gettext("Net-Working Capital")},
      %{key: :ncav, name: gettext("Net-Asset Capital")},
      %{key: :inventory, name: gettext("Inventory")},
      %{key: :restricted_cash, name: gettext("Restricted Cash")},
      %{key: :total_receivables, name: gettext("Total Receivables")},
      %{key: :evs, name: gettext("EV/S")},
      %{key: :povere, name: gettext("P/E")},
      %{key: :pfcf, name: gettext("P/FCF")},
      %{key: :pbv, name: gettext("P/B")},
      %{key: :avg_5y, name: gettext("5Y AVG")},
      %{key: :yield, name: gettext("Yield's")},
      %{key: :buyback_yield, name: gettext("Buyback Yield")},
      %{key: :dividend_yield, name: gettext("Dividend Yield")},
      %{key: :possible_manipulation, name: gettext("Possible manipulation (> -2.22)")},
      %{key: :strong_manipulation, name: gettext("Strong manipulation (> -1.78)")},
      %{key: :day_sales_receivables, name: gettext("Days Sales in Receivables")},
      %{key: :asset_quality, name: gettext("Asset Quality")},
      %{key: :sales_growth, name: gettext("Sales Growth")},
      %{key: :depreciation, name: gettext("Depreciation Index")},
      %{key: :sales_ga, name: gettext("Sales, General and Administrative")},
      %{key: :total_accruals, name: gettext("Total accruals to Total Assets")},
      %{key: :net_receivables, name: gettext("Net Receivables")},
      %{key: :net_ppe, name: gettext("Net PPE")},
      %{key: :sga_expenses, name: gettext("SG&A Expenses")},
      %{key: :total_current_asset, name: gettext("Total current asset")},
      %{key: :total_current_liabilities, name: gettext("Total current liabilities")},
      %{key: :working_capital, name: gettext("Working Capital")},
      %{key: :restricted_earning, name: gettext("Restricted Earning")},
      %{key: :working_total_asset, name: gettext("Working Capital / Total Assets")},
      %{key: :restircted_earning_total_asset, name: gettext("Retained Earning / Total Asset")},
      %{key: :ebit_total_asset, name: gettext("EBIT / Total Assets")},
      %{key: :mv_total_liabilities, name: gettext("MV of Equity / BV of Total Liabilities")},
      %{key: :sales_total_asset, name: gettext("Sales / Total Assets")},
      %{key: :high_bankrupt, name: gettext("Highly likely to be bankrupt (<= 1.8)")},
      %{key: :likely_bankrupt, name: gettext("Likely to be bankrupt (1.8 - 2.7)")},
      %{key: :net_profit, name: gettext("Net Profit Margin")},
      %{key: :equity_multiplier, name: gettext("Equity Multiplier")},
      %{key: :shareholders_equity, name: gettext("Total Shareholder's Equity")},
      %{key: :ok, name: gettext("Total Shareholder's Equity")},
      %{key: :price_to_sales, name: gettext("Price to Sales Ratio")},
      %{key: :f_score, name: gettext("Piotrosky F-Score")},
      %{key: :total_asset, name: gettext("Total Assets")},
      %{key: :net_operating_asset, name: gettext("Net Operating Assets")},
      %{key: :total_debt, name: gettext("Total Debt")},
      %{key: :condition, name: gettext("Condition (Check)")},
      %{key: :operating, name: gettext("Cashflow from Operations")},
      %{key: :investing, name: gettext("Cashflow from Investing")},
      %{key: :earning_yield, name: gettext("Earning Yield")},
      %{key: :return_on_capital, name: gettext("Return on Capital")},
      %{key: :net_fixed_asset, name: gettext("Net Fixed Assets")},
      %{key: :search, name: gettext("Search")}
    ]
  end

  defp valuation_components_items do
    [
      %{key: "summary_abbr", name: gettext("Summary")},
      %{key: "ddm_abbr", name: gettext("DDM")},
      %{key: "dcf_abbr", name: gettext("DCF")},
      %{key: "epv_abbr", name: gettext("EPV")},
      %{key: "peg_abbr", name: gettext("PEG")},
      %{key: "quality_model_abbr", name: gettext("Quality Models")},
      %{key: "altman_abbr", name: gettext("Altman Z-Score")},
      %{key: "beneish_abbr", name: gettext("Beneish")},
      %{key: "bs_accrual_abbr", name: gettext("BS Accrual")},
      %{key: "cf_accrual_abbr", name: gettext("CF Accrual")},
      %{key: "dupont_abbr", name: gettext("Dupont")},
      %{key: "evebitda_abbr", name: gettext("EVEBITDA")},
      %{key: "magic_formula_abbr", name: gettext("Magic Formula")},
      %{key: "ncav_abbr", name: gettext("Net Asset")},
      %{key: "nnwc_abbr", name: gettext("Net Working")},
      %{key: "piotrosky_abbr", name: gettext("Piotrosky F-Score")},
      %{key: "yield_abbr", name: gettext("Shareholder's Yield")},
      %{key: "sloan_abbr", name: gettext("Sloan Ratio")},
      %{key: "tlta_abbr", name: gettext("TLTA")},
      %{key: "unholy_abbr", name: gettext("Unholy Trinity")},
      %{key: "bgf_abbr", name: gettext("BGF")},
      %{key: "am_abbr", name: gettext("AM")},
      %{key: "accruals", name: gettext("Accruals")},
      %{key: "asset_turnover", name: gettext("Asset Turnover")},
      %{key: "cogs", name: gettext("Cost of Good Sold")},
      %{key: "current_ratio", name: gettext("Current Ratio")},
      %{key: "gross_margin", name: gettext("Gross Margin")},
      %{key: "leverage", name: gettext("Leverage")},
      %{key: "roa", name: gettext("Return of Asset")},
      %{key: "sales", name: gettext("Sales")},
      %{key: "profitability", name: gettext("Profitability")},
      %{key: "positive_roa", name: gettext("Posifive ROA")},
      %{key: "positive_ocf", name: gettext("Positive OCF")},
      %{key: "positive_change_roa", name: gettext("Positive change in ROA")},
      %{key: "leverage_liquidity", name: gettext("Leverage, Liquidity, and Source of funds")},
      %{key: "reduction", name: gettext("Reduction in leverage")},
      %{key: "increase_current_ratio", name: gettext("Increase in current ratio")},
      %{key: "new_shares", name: gettext("No new shares issued")},
      %{key: "operating_efficiency", name: gettext("Operating Efficiency")},
      %{key: "positive_gross_margin", name: gettext("Positive change in gross margin")},
      %{key: "positive_asset_change", name: gettext("Positive change in asset turnover")},
      %{key: "dashboard", name: gettext("Dashboard")},
      %{key: "welcome", name: gettext("Welcome")},
      %{key: "home", name: gettext("Overview")},
      %{key: "portfolio", name: gettext("Portfolio")},
      %{key: "reports", name: gettext("Reports")},
      %{key: "screener", name: gettext("Screener")},
      %{key: "transactions", name: gettext("Transactions")},
      %{key: "analyze", name: gettext("Analyze")},
      %{key: "settings", name: gettext("Settings")},
      %{key: "logout", name: gettext("Logout")}
    ]
  end

  defp admin_user_list do
    [
      %{key: "users", name: gettext("Users")},
      %{key: "user_id", name: gettext("User ID")},
      %{key: "fullname", name: gettext("Fullname")},
      %{key: "email_and_source", name: gettext("Email (Source)")},
      %{key: "verified", name: gettext("Verified")},
      %{key: "not_verified", name: gettext("Not Verified")},
      %{key: "subscription", name: gettext("Subscription")},
      %{key: "subscribed", name: gettext("Subscribed")},
      %{key: "not_subscribed", name: gettext("Not Subscribe")},
      %{key: "user_information", name: gettext("User Information")},
      %{key: "real_id", name: gettext("ID")},
      %{key: "subscription_list", name: gettext("Subscription History")},
      %{key: "tier", name: gettext("Tier")},
      %{key: "name", name: gettext("Name")},
      %{key: "admin_dashboard", name: gettext("Admin")},
      %{key: "user_detail", name: gettext("User Detail")},
      %{key: "change_subscription", name: gettext("Change Subscription")},
      %{key: "token_list", name: gettext("Bounded Tokens")},
      %{key: "preferred_theme", name: gettext("Preferred Theme")},
      %{key: "portfolio_calculation_method", name: gettext("Default Calculation Method")},
      %{key: "overview_tickers", name: gettext("Overview Tickers")}
    ]
  end

  defp analize_tab do
    MunchkinWeb.Helpers.AnalyzeTranslation.tab()
  end
end
