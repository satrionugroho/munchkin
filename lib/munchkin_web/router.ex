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
    plug(:put_root_layout, html: {MunchkinWeb.Layouts, :react})
    plug(:protect_from_forgery)
    plug(:put_secure_browser_headers)
    plug(MunchkinWeb.FetchCurrentUser, type: :cookies, user: :normal)
  end

  pipeline :authenticated_bench_user do
    plug(:accepts, ["html"])
    plug(:fetch_session)
    plug(:fetch_live_flash)
    plug(:put_root_layout, html: {MunchkinWeb.Layouts, :root})
    plug(:protect_from_forgery)
    plug(:put_secure_browser_headers)
    plug(MunchkinWeb.FetchCurrentUser, type: :bench, user: :normal)
  end

  pipeline :api do
    plug(:accepts, ["json"])
  end

  pipeline :restricted_api do
    plug(:accepts, ["json"])
    plug(MunchkinWeb.FetchCurrentUser)
  end

  if Application.compile_env(:munchkin, :dev_routes) do
    import Phoenix.LiveDashboard.Router

    scope "/dev" do
      pipe_through(:browser)

      live_dashboard("/dashboard", metrics: MunchkinWeb.Telemetry)
      forward("/mailbox", Plug.Swoosh.MailboxPreview)
    end

    scope "/.well-known" do
      pipe_through(:browser)

      get("/appspecific/:test", MunchkinWeb.AppSpecificController, :show)
    end
  end

  scope "/admin", MunchkinWeb.AdminUser do
    pipe_through(:browser)

    resources("/signin", SessionController, only: [:index, :create])

    get("/accounts/verification", EmailVerificationController, :index)
  end

  scope "/admin", MunchkinWeb.AdminUser do
    pipe_through(:admin_browser)

    post("/logout", RootController, :logout)
    match(:*, "*_", RootController, :home)

    resources("/admins", AdminController, only: [:index, :new, :create])
  end

  scope "/", MunchkinWeb.EndUser do
    pipe_through(:browser)

    resources("/signin", SessionController, only: [:index, :create, :delete])
    resources("/registrations", RegistrationController, [:index, :create])

    get("/user_verifications", EmailVerificationController, :index)
  end

  scope "/", MunchkinWeb.EndUser do
    pipe_through(:authenticated_bench_user)

    get("/bench", HomeController, :bench)
    post("/logout", HomeController, :logout)
  end

  scope "/", MunchkinWeb.EndUser do
    pipe_through(:authenticated_user)

    match(:*, "*_", HomeController, :index)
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
end
