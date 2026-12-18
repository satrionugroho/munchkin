defmodule MunchkinWeb.AdminChannel do
  use MunchkinWeb, :channel

  alias MunchkinWeb.UserHelperChannel

  @admin_user_token_key Application.compile_env(:munchkin, [Munchkin, :admin_token_key])

  def join("admin:" <> token, _payload, socket) when is_bitstring(token) do
    with {:ok, id} <- decode(token),
         {:ok, user} <- get_current_user(socket.assigns.user_id),
         map_user <- UserHelperChannel.minimal_user_presentation(user) do
      {:ok, map_user, assign(socket, id: id)}
    else
      _ ->
        {:error, %{reason: "cannot join the channel. reason: Admin not authenticated"}}
    end
  end

  def join(_, _, _socket) do
    {:error, %{reason: "cannot join the channel"}}
  end

  def handle_in("list_user", params, socket) do
    opts = MunchkinWeb.Utils.parse_search_params(params)

    users = get_all_users(opts)

    {:reply, {:ok, users}, socket}
  end

  def handle_in("detail_user", %{"user_id" => user_id}, socket) do
    with {:ok, user} <- get_user_detail(user_id) do
      {:reply, {:ok, user}, socket}
    else
      _ -> {:reply, {:error, "cannot get user"}, socket}
    end
  end

  def handle_in(type, _, socket) do
    {:reply, {:ok, type}, socket}
  end

  defp get_all_users(params) do
    Munchkin.Accounts.list_users(params)
    |> Enum.map(&UserHelperChannel.minimal_user_presentation/1)
  end

  defp get_user_detail(id) do
    with %Munchkin.Accounts.User{} = user <-
           Munchkin.Accounts.get_user(id, [
             :two_factor_tokens,
             :subscriptions,
             :realization,
             :integrations
           ]) do
      {:ok,
       UserHelperChannel.minimal_user_presentation(user)
       |> UserHelperChannel.user_subscription_presentation(user.subscriptions)}
    else
      err ->
        {:error, err}
    end
  end

  defp decode(token) do
    Phoenix.Token.verify(MunchkinWeb.Endpoint, @admin_user_token_key, token)
  end
end
