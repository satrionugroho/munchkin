defmodule Munchkin.Accounts do
  @moduledoc """
  The Accounts context.
  """

  import Ecto.Query, warn: false
  alias Munchkin.Accounts.Realization
  alias Munchkin.Repo

  alias Munchkin.Accounts.{Admin, Integration, PartialQuery, User, UserToken}

  @doc """
  Returns the list of users.

  ## Examples

      iex> list_users()
      [%User{}, ...]

  """
  def list_users(opts \\ []) do
    page = Keyword.get(opts, :page, 1)
    limit = Keyword.get(opts, :per, 10)
    offset = (page - 1) * limit

    base =
      case Keyword.get(opts, :q) do
        data when data in [nil, ""] ->
          from(a in User)

        str ->
          email = "%#{str}%"

          from(a in User,
            where:
              ilike(a.email, ^email) or ilike(a.firstname, ^email) or ilike(a.lastname, ^email)
          )
      end

    product_query =
      select(Munchkin.Subscription.Product, [c], %{
        c
        | free: c.name == "Free",
          key: fragment("lower(?)", c.name)
      })

    subscription_query =
      from(p in Munchkin.Subscription.Plan,
        preload: [product: ^product_query],
        limit: 1,
        order_by: [desc: p.inserted_at]
      )

    query =
      from(b in base,
        preload: [subscriptions: ^subscription_query],
        limit: ^limit,
        offset: ^offset,
        order_by: [desc: :id]
      )

    query
    |> Repo.all()
  end

  @doc """
  Gets a single user.

  Raises `Ecto.NoResultsError` if the User does not exist.

  ## Examples

      iex> get_user!(123)
      %User{}

      iex> get_user!(456)
      ** (Ecto.NoResultsError)

  """
  def get_user!(id, relations \\ [:access_tokens, :two_factor_tokens, :subscriptions]) do
    case get_user(id, relations) do
      %User{} = user -> user
      _ -> raise Ecto.NoResultsError, "cannot find user"
    end
  end

  def get_user(id, relations \\ [:access_tokens, :two_factor_tokens, :subscriptions])

  def get_user(id, relations) when is_number(id) do
    query =
      from(u in User,
        preload: ^PartialQuery.user_preloader(relations),
        where: u.id == ^id,
        limit: 1
      )

    case Repo.one(query) do
      %User{} = user ->
        sub = decide_current_user_subscription(user.subscriptions)
        Map.put(user, :current_subscription, sub)

      data ->
        data
    end
  end

  def get_user(id, relations) do
    try do
      String.to_integer(id)
      |> get_user(relations)
    rescue
      _ -> nil
    end
  end

  defp decide_current_user_subscription([_ | _] = subs) do
    Enum.sort_by(subs, &[desc: &1.ended_at])
    |> List.first()
  end

  defp decide_current_user_subscription(_), do: nil

  @doc """
  Gets a single user by email.

  ## Examples

      iex> get_user_by_email("john.doe@gmail.com")
      %User{}

      iex> get_user_by_email!("non_exist_email@mgial.com")
      nil

  """
  def get_user_by_email(email) when is_bitstring(email) do
    sanitized = String.downcase(email)

    query =
      from(u in User,
        preload: ^PartialQuery.user_preloader(),
        where: u.email == ^sanitized,
        limit: 1
      )

    Repo.one(query)
  end

  def get_user_by_access_token(token) when is_bitstring(token) do
    with [expired_at, valid_token] <- decode_user_token(token),
         query <- PartialQuery.active_token_query(UserToken.access_token_type(), valid_token),
         %UserToken{} = token <- Repo.one(query),
         {:ok, _user} = data <- verify_token_validity(token, expired_at) do
      data
    else
      {:error, _} = err ->
        err

      err ->
        err
    end
  end

  def decode_user_token(token) do
    with {:ok, decoded_token} <- Base.url_decode64(token),
         <<head::binary-size(4)>> <> valid_token <- decoded_token,
         list_head <- :binary.bin_to_list(head),
         rev_head <- :lists.reverse(list_head),
         dt <- IO.iodata_to_binary(rev_head),
         dt_bytes <- :binary.decode_unsigned(dt),
         {:ok, expired_at} <- DateTime.from_unix(dt_bytes) do
      [expired_at, valid_token]
    else
      {:error, _} = err -> err
      err -> err
    end
  end

  defp verify_token_validity(token, datetime) do
    now = DateTime.utc_now()

    case DateTime.after?(datetime, now) do
      true ->
        {:ok,
         get_user!(token.user_id, [
           :access_tokens,
           :two_factor_tokens,
           :subscriptions,
           :refresh_tokens
         ])}

      _ ->
        {:error, "token is invalid"}
    end
  end

  @doc """
  Get user by refresh token

  ## Examples

      iex> get_user_by_refresh_token("token")
      %User{}

      iex> get_user_by_refresh_token!("not_valid_token")
      nil
  """
  def get_user_by_refresh_token(token) do
    with [expired_at, valid_token] <- decode_user_token(token),
         query <- PartialQuery.active_token_query(UserToken.refresh_token_type(), valid_token),
         %UserToken{} = token <- Repo.one(query),
         {:ok, _user} = data <- verify_token_validity(token, expired_at) do
      data
    else
      {:error, _} = err -> err
      err -> err
    end
  end

  @doc """
  Creates a user.

  ## Examples

      iex> create_user(%{field: value})
      {:ok, %User{}}

      iex> create_user(%{field: bad_value})
      {:error, %Ecto.Changeset{}}

  """
  def create_user(attrs) do
    %User{}
    |> User.changeset(attrs)
    |> Repo.insert()
  end

  def find_or_create_user(token) do
    with {:ok, auth_user} <- ElixirAuthGoogle.get_user_profile(token),
         {:ok, _user} = data <- find_or_create_user_google(auth_user) do
      data
    end
  end

  defp find_or_create_user_google(%{email: email} = auth_user) do
    case get_user_by_email(email) do
      %User{} = user ->
        {:ok, user}

      _ ->
        Repo.transact(fn ->
          {:ok, user} =
            %{
              firstname: Map.get(auth_user, :given_name),
              lastname: Map.get(auth_user, :family_name),
              email: email,
              email_source: "google"
            }
            |> create_user()

          Munchkin.Subscription.create_subscription(%{
            user_id: user.id,
            product_id: Munchkin.Subscription.free_tier!().id
          })

          {:ok, user}
        end)
    end
  end

  @doc """
  Updates a user.

  ## Examples

      iex> update_user(user, %{field: new_value})
      {:ok, %User{}}

      iex> update_user(user, %{field: bad_value})
      {:error, %Ecto.Changeset{}}

  """
  def update_user(user, attrs, changeset_fun \\ :changeset)

  def update_user(%User{} = user, attrs, changeset_fun) do
    apply(User, changeset_fun, [user, attrs])
    |> Repo.update()
  end

  def update_user(user_id, attrs, changeset_fun) do
    Repo.get(User, user_id)
    |> update_user(attrs, changeset_fun)
  end

  @doc """
  Deletes a user.

  ## Examples

      iex> delete_user(user)
      {:ok, %User{}}

      iex> delete_user(user)
      {:error, %Ecto.Changeset{}}

  """
  def delete_user(%User{} = user) do
    Repo.delete(user)
  end

  @doc """
  Returns an `%Ecto.Changeset{}` for tracking user changes.

  ## Examples

      iex> change_user(user)
      %Ecto.Changeset{data: %User{}}

  """
  def change_user(%User{} = user, attrs \\ %{}) do
    User.changeset(user, attrs)
  end

  @doc """
  Gets a single user_token.

  Raises `Ecto.NoResultsError` if the User token does not exist.

  ## Examples

      iex> get_user_token("token")
      {:ok, %UserToken{}}

      iex> get_user_token("not valid token")
      ** (Ecto.NoResultsError)

  """
  def get_user_token(token) do
    with [_expired_at, valid_token] <- decode_user_token(token),
         query <- PartialQuery.get_token_query(valid_token, with_limit: true),
         %UserToken{} = token <- Repo.one(query) do
      {:ok, token}
    else
      err -> err
    end
  end

  defp validate_token(%UserToken{type: token_type} = token, type) when token_type == type do
    case DateTime.after?(token.valid_until, DateTime.utc_now(:second)) do
      true -> Kernel.is_nil(token.used_at)
      _ -> false
    end
    |> then(fn
      true -> {:ok, token}
      _ -> validate_token(nil, nil)
    end)
  end

  defp validate_token(_, _), do: {:error, "cannot get user token"}

  @doc """
  Gets a single mfa token or nil

  ## Examples

      iex> get_user_mfa_token("token")
      %UserToken{}

      iex> get_user_mfa_token("not valid token")
      ** (Ecto.NoResultsError)

  """
  def get_user_mfa_token(token_string) do
    case get_user_token(token_string) do
      {:ok, token} -> validate_token(token, UserToken.two_factor_type())
      _ -> {:error, "cannot get user token"}
    end
  end

  @doc """
  Create a single forgot password or nil

  ## Examples

    iex> create_user_forgot_password_token(user)
    %UserToken{id: id}
  """
  def create_user_forgot_password_token(%User{} = user) do
    user
    |> Repo.preload([:forgot_password_tokens])
    |> then(& &1.forgot_password_tokens)
    |> Enum.find(&Kernel.is_nil(&1.used_at))
    |> case do
      %UserToken{} = token ->
        {:ok, token}

      _ ->
        attrs = %{
          user: user,
          valid_until: DateTime.utc_now(:second) |> DateTime.shift(day: 7),
          type: UserToken.forgot_password_type()
        }

        create_user_token(attrs)
    end
  end

  def create_user_forgot_password_token(user_id) do
    get_user!(user_id)
    |> create_user_forgot_password_token()
  end

  @doc """
  Get a single forgot password or nil

  ## Examples

    iex> reset_password_from_token(token, password)
    %UserToken{id: id}
  """
  def reset_password_from_token(token, password) do
    case get_user_token(token) do
      {:ok, token} -> validate_token(token, UserToken.forgot_password_type())
      nil -> {:error, "token is expired or invalid"}
    end
    |> then(fn
      {:ok, token} -> do_reset_password(token, password)
      err -> err
    end)
  end

  defp do_reset_password(%{user: user} = token, password) do
    Repo.transact(fn ->
      {:ok, updated_user} = update_user(user, %{password: password})
      {:ok, token} = update_user_token(token, %{used_at: DateTime.utc_now(:second)})

      {:ok, %{user: updated_user, token: token}}
    end)
  end

  @doc """
  Creates a user_token.

  ## Examples

      iex> create_user_token(%{field: value})
      {:ok, %UserToken{}}

      iex> create_user_token(%{field: bad_value})
      {:error, %Ecto.Changeset{}}

  """
  def create_user_token(attrs) do
    %UserToken{}
    |> UserToken.changeset(attrs)
    |> Repo.insert()
  end

  @doc """
  Creates user access token

  ## Examples

      iex> create_user_access_token(%User{id: value})
      {:ok, %UserToken{}}

  """
  def create_user_access_token(user_or_user_id, source \\ "web")

  def create_user_access_token(%User{} = user, source) do
    user
    |> Repo.preload([:access_tokens])
    |> Map.get(:access_tokens)
    |> Enum.sort(fn a, b ->
      DateTime.after?(a.valid_until, b.valid_until)
    end)
    |> do_create_access_token_with_refresh(user, source)
  end

  def create_user_access_token(user_id, source) do
    get_user!(user_id)
    |> create_user_access_token(source)
  end

  defp do_create_access_token_with_refresh(tokens, user, source) do
    token_ids = Enum.filter(tokens, &Kernel.is_nil(&1.used_at)) |> Enum.map(& &1.id)
    query = from(t in UserToken, where: t.id in ^token_ids)

    [_first | delete_tokens] =
      case Enum.chunk_every(tokens, 2) do
        [] -> [nil]
        rst -> rst
      end

    updates = [set: [used_at: DateTime.utc_now(:second)]]

    attrs = %{
      user: user,
      source: source,
      valid_until: DateTime.utc_now(:second) |> DateTime.shift(day: 7),
      type: UserToken.access_token_type()
    }

    Repo.transact(fn ->
      Repo.update_all(query, updates)

      List.flatten(delete_tokens)
      |> Enum.map(& &1.id)
      |> case do
        [] -> :ok
        lst -> Repo.delete_all(from(t in UserToken, where: t.id in ^lst))
      end

      {:ok, access} =
        case create_user_token(attrs) do
          {:ok, _access} = ret ->
            Enum.map(tokens, &Munchkin.Cache.delete(&1.token))
            ret

          err ->
            err
        end

      refresh = should_generate_refresh_token?(user)

      {:ok, %{access: access, refresh: refresh}}
    end)
  end

  defp should_generate_refresh_token?(user) do
    user
    |> Repo.preload([:refresh_tokens], force: true)
    |> Map.get(:refresh_tokens, [])
    |> tap(fn tokens -> filter_unused_refresh_tokens(tokens) end)
    |> Enum.find(&Kernel.is_nil(&1.used_at))
    |> case do
      %UserToken{} = token ->
        case NaiveDateTime.compare(NaiveDateTime.utc_now(), token.valid_until) do
          :gt ->
            attrs = %{
              user: user,
              valid_until: DateTime.utc_now(:second) |> DateTime.shift(day: 14),
              type: UserToken.refresh_token_type()
            }

            {:ok, tok} = create_user_token(attrs)
            tok

          _ ->
            token
        end

      _ ->
        attrs = %{
          user: user,
          valid_until: DateTime.utc_now(:second) |> DateTime.shift(day: 14),
          type: UserToken.refresh_token_type()
        }

        {:ok, token} = create_user_token(attrs)
        token
    end
  end

  defp filter_unused_refresh_tokens(tokens) do
    Enum.reject(tokens, &Kernel.is_nil(&1.used_at))
    |> Enum.sort(fn
      %Date{} = a, %Date{} = b -> DateTime.after?(a, b)
      a, b -> DateTime.after?(a.inserted_at, b.inserted_at)
    end)
    |> Enum.chunk_every(2)
    |> case do
      [] ->
        :ok

      [_first | []] ->
        :ok

      [_first | tokens] ->
        ids = List.flatten(tokens) |> Enum.map(& &1.id)
        Repo.delete_all(from(t in UserToken, where: t.id in ^ids))
    end
  end

  @doc """
  Updates a user_token.

  ## Examples

      iex> update_user_token(user_token, %{field: new_value})
      {:ok, %UserToken{}}

      iex> update_user_token(user_token, %{field: bad_value})
      {:error, %Ecto.Changeset{}}

  """
  def update_user_token(%UserToken{} = user_token, attrs) do
    user_token
    |> UserToken.changeset(attrs)
    |> Repo.update()
  end

  @doc """
  Deletes a user_token.

  ## Examples

      iex> delete_user_token(user_token)
      {:ok, %UserToken{}}

      iex> delete_user_token(user_token)
      {:error, %Ecto.Changeset{}}

  """
  def delete_user_token(%UserToken{} = user_token) do
    Repo.delete(user_token)
  end

  @doc """
  Returns the list of admins.

  ## Examples

      iex> list_admins()
      [%Admin{}, ...]

  """
  def list_admins(opts \\ []) do
    page = Keyword.get(opts, :page, 1)
    limit = Keyword.get(opts, :per, 10)
    offset = (page - 1) * limit

    base =
      case Keyword.get(opts, :q) do
        data when data in [nil, ""] ->
          from(a in Admin)

        str ->
          email = "%#{str}%"
          from(a in Admin, where: ilike(a.email, ^email))
      end

    query = from(b in base, limit: ^limit, offset: ^offset)

    Repo.all(query)
  end

  @doc """
  Gets a single admin.

  Raises `Ecto.NoResultsError` if the Admin does not exist.

  ## Examples

      iex> get_admin!(123)
      %Admin{}

      iex> get_admin!(456)
      ** (Ecto.NoResultsError)

  """
  def get_admin!(id), do: Repo.get!(Admin, id)

  def get_admin_by_email(raw) do
    email = String.downcase(raw)
    query = from(a in Admin, where: a.email == ^email, limit: 1)
    Repo.one(query)
  end

  def admin_session(params) do
    with email when is_bitstring(email) <- Map.get(params, "email"),
         password when is_bitstring(password) <- Map.get(params, "password"),
         %Admin{} = admin <- get_admin_by_email(email),
         true <- Argon2.verify_pass(password, admin.password_hash) do
      {:ok, admin}
    else
      _ -> {:error, ["email or password combination is invalid"]}
    end
  end

  @doc """
  Creates a admin.

  ## Examples

      iex> create_admin(%{field: value})
      {:ok, %Admin{}}

      iex> create_admin(%{field: bad_value})
      {:error, %Ecto.Changeset{}}

  """
  def create_admin(attrs) do
    %Admin{}
    |> Admin.changeset(attrs)
    |> Repo.insert()
  end

  @doc """
  Updates a admin.

  ## Examples

      iex> update_admin(admin, %{field: new_value})
      {:ok, %Admin{}}

      iex> update_admin(admin, %{field: bad_value})
      {:error, %Ecto.Changeset{}}

  """
  def update_admin(%Admin{} = admin, attrs) do
    admin
    |> Admin.changeset(attrs)
    |> Repo.update()
  end

  @doc """
  Deletes a admin.

  ## Examples

      iex> delete_admin(admin)
      {:ok, %Admin{}}

      iex> delete_admin(admin)
      {:error, %Ecto.Changeset{}}

  """
  def delete_admin(%Admin{} = admin) do
    Repo.delete(admin)
  end

  @doc """
  Returns an `%Ecto.Changeset{}` for tracking admin changes.

  ## Examples

      iex> change_admin(admin)
      %Ecto.Changeset{data: %Admin{}}

  """
  def change_admin(%Admin{} = admin, attrs \\ %{}) do
    Admin.changeset(admin, attrs)
  end

  def create_integration(%User{} = user, params) do
    attrs =
      Enum.reduce(params, %{}, fn {key, val}, acc -> Map.put(acc, to_string(key), val) end)
      |> Map.put("user", user)

    %Integration{}
    |> Integration.changeset(attrs)
    |> Repo.insert()
  end

  def add_user_realizations(attrs \\ %{}, opts \\ []) do
    repo = Keyword.get(opts, :repo, Munchkin.Repo)

    %Realization{}
    |> Realization.changeset(attrs)
    |> repo.insert()
  end

  def get_user_realizations(user_or_id, opts \\ [])
  def get_user_realizations(%User{} = user, opts), do: get_user_realizations(user.id, opts)

  def get_user_realizations(user_id, opts) do
    repo = Keyword.get(opts, :repo, Munchkin.Repo)

    query = from(q in Realization, where: q.user_id == ^user_id)
    data = repo.all(query)

    case Keyword.get(opts, :summary) do
      true -> calculate_realization_summary(data)
      _ -> data
    end
  end

  defp calculate_realization_summary([_ | _] = data) do
    Enum.reduce(data, 0, &Decimal.add(&1.value, &2))
  end

  defp calculate_realization_summary(_), do: 0
end
