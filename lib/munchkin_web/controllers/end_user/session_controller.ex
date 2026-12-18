defmodule MunchkinWeb.EndUser.SessionController do
  use MunchkinWeb, :controller

  alias Munchkin.Accounts

  plug(:ensure_not_logged_in)

  def index(conn, _params) do
    form = Accounts.change_user(%Accounts.User{}) |> Phoenix.Component.to_form()

    render(conn, :index, form: form, errors: [])
  end

  def create(conn, params) do
    form = Accounts.change_user(%Accounts.User{}, params) |> Phoenix.Component.to_form()

    with email <- Map.get(params, "email"),
         _source <- Map.get(params, "source", "web"),
         password when is_bitstring(password) <- Map.get(params, "password"),
         _otp <- Map.get(params, "code"),
         {:ok, user} <- find_user_by_email(email, password) do
      Munchkin.DelayedJob.delay(fn ->
        delayed_job_fun(user)
      end)

      conn
      |> put_current_user(user)
    else
      {:error, errors} ->
        render(conn, :index, form: form, errors: errors)
    end
  end

  defp find_user_by_email(email, password) do
    case Accounts.get_user_by_email(email) do
      %Accounts.User{} = user ->
        case Argon2.verify_pass(password, user.password_hash) do
          true -> {:ok, user}
          _ -> {:error, gettext("email or password missmatch")}
        end

      _ ->
        :logger.warning("cannot find a user with email=#{inspect(email)}")
        :logger.info("trying to find user as an admin")

        case find_admin_user(%{"email" => email, "password" => password}) do
          {:ok, _admin} = result ->
            result

          _ ->
            {:error, [gettext("user not found")]}
        end
    end
  end

  defp find_admin_user(params) do
    Accounts.admin_session(params)
  end

  defp delayed_job_fun(%Accounts.User{} = user) do
    Accounts.update_user(user, %{}, :login_changeset)
  end

  defp delayed_job_fun(_) do
    :ok
  end

  defp put_current_user(conn, %Accounts.Admin{} = admin) do
    MunchkinWeb.FetchCurrentUser.put_admin(conn, admin)
    |> redirect(to: "/admin")
  end

  defp put_current_user(conn, %Accounts.User{} = user) do
    MunchkinWeb.FetchCurrentUser.put_user(conn, user)
    |> redirect(to: "/")
  end

  defp ensure_not_logged_in(conn, _opts) do
    Plug.Conn.get_session(conn)
    |> there_any_logged_user(conn)
  end

  defp there_any_logged_user(%{"_current_admin" => token}, conn) do
    conn
    |> put_flash(:error, gettext("already signed in"))
    |> redirect(to: "/admin")
    |> halt()
  end

  defp there_any_logged_user(%{"_current_user" => token}, conn) do
    conn
    |> put_flash(:error, gettext("already signed in"))
    |> redirect(to: "/")
    |> halt()
  end

  defp there_any_logged_user(_, conn) do
    conn
  end
end
