defmodule MunchkinWeb.Router do
  use MunchkinWeb, :router

  pipeline :browser do
    plug(:accepts, ["html"])
    plug(:fetch_session)
    plug(:fetch_live_flash)
    plug(:put_root_layout, html: {MunchkinWeb.Layouts, :root})
    plug(:protect_from_forgery)
    plug(:put_secure_browser_headers)
  end

  pipeline :admin_browser do
    plug(:accepts, ["html"])
    plug(:fetch_session)
    plug(:fetch_live_flash)
    plug(:put_root_layout, html: {MunchkinWeb.Layouts, :admin})
    plug(:protect_from_forgery)
    plug(:put_secure_browser_headers)
    plug(MunchkinWeb.FetchCurrentUser, type: :cookies, user: :admin)
  end

  pipeline :authenticated_user do
    plug(:accepts, ["html"])
    plug(:fetch_session)
    plug(:fetch_live_flash)
    plug(:put_root_layout, html: {MunchkinWeb.Layouts, :user})
    plug(:protect_from_forgery)
    plug(:put_secure_browser_headers)
    plug(MunchkinWeb.FetchCurrentUser, type: :cookies, user: :normal)
  end

  pipeline :api do
    plug(:accepts, ["json"])
  end

  pipeline :restricted_api do
    plug(:accepts, ["json"])
    plug(MunchkinWeb.FetchCurrentUser)
  end

  scope "/", MunchkinWeb do
    pipe_through(:browser)

    resources("/signin", SessionController, only: [:index, :create])

    get("/accounts/verification", EmailVerificationController, :index)
  end

  scope "/app", MunchkinWeb.EndUser do
    pipe_through(:browser)

    resources("/signin", SessionController, only: [:index, :create, :delete])
    resources("/registrations", RegistrationController, [:index, :create])
  end

  scope "/", MunchkinWeb.EndUser do
    pipe_through(:authenticated_user)

    get("/", HomeController, :index)
    get("/analyzetest", AnalyzeController, :test)
    get("/analyze/:ticker", AnalyzeController, :show)

    live("/analyze", AnalyzeLive)

    resources("/portfolio", PortfolioController, only: [:index])

    get("/transactions/find-ticker", TransactionController, :find)
    get("/transactions/search-ticker", TransactionController, :search)
    resources("/transactions", TransactionController, only: [:show, :index])

    # live "/analyze/:ticker", AnalyzeLive
  end

  scope "/admin", MunchkinWeb do
    pipe_through(:admin_browser)

    get("/", PageController, :home)

    resources "/users", UserController do
      resources("/payments", PaymentController, only: [:show])
    end

    resources("/admins", AdminController, only: [:index, :new, :create])
  end

  # Other scopes may use custom stacks.
  scope "/api", MunchkinWeb.API do
    pipe_through(:api)

    scope "/v1", V1 do
      post("/registrations", RegistrationController, :create)
      post("/sessions", SessionController, :create)
      post("/verify_email", SessionController, :verify_email)

      get("/forgot_password", SessionController, :forgot_password_request)
      post("/forgot_password", SessionController, :forgot_password)

      get("/products", ProductController, :index)
    end
  end

  scope "/api", MunchkinWeb.API do
    pipe_through(:restricted_api)

    scope "/v1", V1 do
      resources("/accounts", UserController, only: [:index, :create])
      get("/accounts/two_factors", UserController, :two_factors)

      post("/analyze/:ticker/marked", AnalyzeController, :marked)
      post("/analyze/summary", AnalyzeController, :summary)

      get("/analyze/result/:id", AnalyzeController, :get_analizer_result)
      get("/analyze/summary/:id", AnalyzeController, :get_summary_result)

      get("/analyze/:ticker/:analyzer", AnalyzeController, :index)
      get("/company/:ticker", CompanyController, :show)
      get("/data/eod/", CompanyController, :ok_route)
      get("/data/eod/:ticker", CompanyController, :eod)
      get("/data/index/:ticker", CompanyController, :index)
      get("/data/last-trades/:ticker", CompanyController, :last_trade)
      get("/data/fundamentals/:ticker", CompanyController, :last_fundamental_year)
    end
  end

  # Enable LiveDashboard and Swoosh mailbox preview in development
  if Application.compile_env(:munchkin, :dev_routes) do
    # If you want to use the LiveDashboard in production, you should put
    # it behind authentication and allow only admins to access it.
    # If your application does not have an admins-only section yet,
    # you can use Plug.BasicAuth to set up some basic authentication
    # as long as you are also using SSL (which you should anyway).
    import Phoenix.LiveDashboard.Router

    scope "/" do
      pipe_through(:browser)

      get("/.well-known/appspecific/:test", MunchkinWeb.AppSpecificController, :show)
    end

    scope "/dev" do
      pipe_through(:browser)

      live_dashboard("/dashboard", metrics: MunchkinWeb.Telemetry)
      forward("/mailbox", Plug.Swoosh.MailboxPreview)
    end
  end
end
