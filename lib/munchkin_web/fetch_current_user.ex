defmodule MunchkinWeb.FetchCurrentUser do
  use Gettext, backend: MunchkinWeb.Gettext

  alias Munchkin.Accounts

  @admin_user_session_key Application.compile_env(:munchkin, [Munchkin, :admin_session_key])
  @end_user_session_key Application.compile_env(:munchkin, [Munchkin, :user_session_key])

  @end_user_token_key Application.compile_env!(:munchkin, [Munchkin, :user_token_key])
  @admin_user_token_key Application.compile_env!(:munchkin, [Munchkin, :admin_token_key])

  def init(opts \\ []), do: opts

  def put_admin(conn, %Accounts.Admin{email: email} = _admin) when not is_nil(email) do
    hash = Base.url_encode64(email)
    Plug.Conn.put_session(conn, @admin_user_session_key, hash)
  end

  def put_admin(conn, _), do: conn

  def put_user(conn, %Accounts.User{email: email} = _user) when not is_nil(email) do
    hash = Base.url_encode64(email)

    Plug.Conn.put_session(conn, @end_user_session_key, hash)
  end

  def get_admin(conn) do
    case Plug.Conn.get_session(conn, @admin_user_session_key) do
      nil -> {:error, gettext("admin not logged in")}
      hash -> {:ok, hash}
    end
  end

  def get_user(conn) do
    case Plug.Conn.get_session(conn, @end_user_session_key) do
      nil -> {:error, gettext("user not logged in")}
      hash -> {:ok, hash}
    end
  end

  def call(conn, params) do
    case Keyword.get(params, :type) do
      :cookies -> html_auth(conn, params)
      :bench -> bench_auth(conn, params)
      _ -> api_auth(conn)
    end
  end

  defp html_auth(conn, params) do
    type = Keyword.get(params, :user, :normal)

    get_actual_signed_in_user_type(conn)
    |> validate_signed_in_user(conn, type)
  end

  def get_actual_signed_in_user_type(conn) do
    Plug.Conn.get_session(conn)
    |> mapped_signed_in_user(conn)
  end

  def mapped_signed_in_user(%{"_current_admin" => _token}, conn) do
    :admin
  end

  def mapped_signed_in_user(%{"_current_user" => _token}, conn) do
    :normal
  end

  def mapped_signed_in_user(_, conn) do
    :guest
  end

  defp validate_signed_in_user(:admin, conn, :admin) do
    case get_admin(conn) do
      {:ok, hash} -> validate_hash(conn, hash, :admin)
      _ -> redirected(conn, :admin)
    end
  end

  defp validate_signed_in_user(:admin, conn, :normal) do
    path = "/admin"

    conn
    |> Phoenix.Controller.put_flash(:error, gettext("Admin cannot enter user area!"))
    |> Phoenix.Controller.redirect(to: path)
    |> Plug.Conn.halt()
  end

  defp validate_signed_in_user(_, conn, :admin) do
    path = "/signin"

    conn
    |> Phoenix.Controller.put_flash(:error, gettext("Restricted area. No one enter!"))
    |> Phoenix.Controller.redirect(to: path)
    |> Plug.Conn.halt()
  end

  defp validate_signed_in_user(should, conn, t) do
    case get_user(conn) do
      {:ok, hash} ->
        validate_hash(conn, hash, t)
        |> must_verified_user()

      _ ->
        redirected(conn, t)
    end
  end

  defp must_verified_user(%{assigns: assigns} = conn) do
    case assigns.current_user do
      %{verified_at: nil} ->
        Phoenix.Controller.redirect(conn, to: "/bench")
        |> Plug.Conn.halt()

      _ ->
        conn
    end
  end

  defp bench_auth(conn, params) do
    conn
  end

  defp api_auth(conn) do
    case Plug.Conn.get_req_header(conn, "authorization") do
      ["Bearer " <> token] -> validate_token(conn, token)
      _ -> unauthorized(conn, gettext("must have a token"))
    end
  end

  defp validate_token(conn, token) do
    case Munchkin.Cache.get(token) do
      {:ok, nil} -> get_from_database(token)
      {:ok, _user} = data -> data
      err -> err
    end
    |> then(fn
      {:ok, user} ->
        source = define_source(token)

        Plug.Conn.assign(conn, :current_user, user)
        |> Plug.Conn.assign(:source, source)

      {:error, message} ->
        unauthorized(conn, message)

      _ ->
        unauthorized(conn, gettext("cannot verify the given token"))
    end)
  end

  defp validate_hash(conn, hash, :admin) do
    case Base.url_decode64(hash) do
      {:ok, email} -> get_admin_data(conn, email)
      _ -> redirected(conn, :admin)
    end
  end

  defp validate_hash(conn, hash, t) do
    case Base.url_decode64(hash) do
      {:ok, email} -> get_user_data(conn, email)
      _ -> redirected(conn, t)
    end
  end

  defp unauthorized(conn, message) do
    json_string = Jason.encode!(%{type: "error", message: message, data: []})

    conn
    |> Plug.Conn.put_resp_content_type("application/json")
    |> Plug.Conn.send_resp(401, json_string)
    |> Plug.Conn.halt()
  end

  defp get_from_database(token) do
    case Accounts.get_user_by_access_token(token) do
      {:ok, user} = data ->
        _ = Munchkin.Cache.put(token, user)
        _ = Munchkin.DelayedJob.delay(fn -> update_last_used_token(token) end)
        data

      _ ->
        {:error, gettext("token is invalid or expired")}
    end
  end

  defp get_user_data(conn, email) do
    get_actual_user(email)
    |> then(fn
      {:ok, user} ->
        Plug.Conn.assign(conn, :current_user, user)
        |> Plug.Conn.assign(
          :current_token,
          Phoenix.Token.sign(conn, @end_user_token_key, user.id)
        )

      _ ->
        redirected(conn, :normal)
    end)
  end

  defp get_actual_user(email) do
    case Munchkin.Cache.get("uemail:#{email}") do
      {:ok, nil} -> get_user_from_database(email)
      {:ok, _admin} = data -> data
      err -> err
    end
  end

  defp get_admin_data(conn, email) do
    case Munchkin.Cache.get("email:#{email}") do
      {:ok, nil} -> get_admin_from_database(email)
      {:ok, _admin} = data -> data
      err -> err
    end
    |> then(fn
      {:ok, admin} ->
        Plug.Conn.assign(conn, :current_admin, admin)
        |> Plug.Conn.assign(
          :current_token,
          Phoenix.Token.sign(conn, @admin_user_token_key, admin.id)
        )

      err ->
        redirected(conn, :admin)
    end)
  end

  defp get_admin_from_database(email) do
    case Accounts.get_admin_by_email(email) do
      %Accounts.Admin{} = admin ->
        _ = Munchkin.Cache.put("email:#{email}", admin)
        {:ok, admin}

      _ ->
        {:error, "Admin not found"}
    end
  end

  defp get_user_from_database(email) do
    case Accounts.get_user_by_email(email) do
      %Accounts.User{} = admin ->
        _ = Munchkin.Cache.put("uemail:#{email}", admin)
        {:ok, admin}

      _ ->
        {:error, "Admin not found"}
    end
  end

  defp redirected(conn, type) do
    path = "/signin"

    conn
    |> Phoenix.Controller.put_flash(:error, gettext("Restricted Area!. Need authenticate."))
    |> Phoenix.Controller.redirect(to: path)
    |> Plug.Conn.halt()
  end

  defp define_source(token) do
    <<_dt::binary-size(4)>> <> <<source::binary-size(5)>> <> _rest = Base.url_decode64!(token)
    String.reverse(source)
  end

  def get_current_user(%Plug.Conn{} = conn) do
    Map.get(conn.assigns, :current_user)
  end

  def get_current_user(%{"_current_user" => hash}) do
    get_current_user(hash)
  end

  def get_current_user(hash) when is_bitstring(hash) do
    case Base.url_decode64(hash) do
      {:ok, email} -> get_actual_user(email)
      _ -> {:error, "cannot find user"}
    end
  end

  def get_current_admin(conn) do
    Map.get(conn.assigns, :current_admin)
  end

  def get_current_source(conn) do
    Map.get(conn.assigns, :source)
  end

  def get_current_product(conn) do
    case get_current_user(conn) do
      nil -> Munchkin.Subscription.free_tier!()
      user -> List.first(user.subscriptions) |> Map.get(:product)
    end
  end

  defp update_last_used_token(token) do
    case Accounts.get_user_token(token) do
      {:ok, token} -> Accounts.update_user_token(token, %{updated_at: DateTime.utc_now(:second)})
      _ -> :ok
    end
  end
end
