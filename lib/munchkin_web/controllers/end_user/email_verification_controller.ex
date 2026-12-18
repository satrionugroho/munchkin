defmodule MunchkinWeb.EndUser.EmailVerificationController do
  use MunchkinWeb, :controller

  alias Munchkin.Subscription
  alias Munchkin.{Accounts, DelayedJob, Repo}

  def index(conn, params) do
    with {:ok, user_token, user} <- parse_token(params) do
      validate_user_token(conn, user_token, user)
    else
      _error ->
        render(conn, :error, messages: [gettext("Cannot find your token")])
    end
  end

  defp parse_token(params) do
    with raw when is_bitstring(raw) <- Map.get(params, "token"),
         {:ok, user_token} <- Accounts.get_user_token(raw),
         user <- Accounts.get_user!(user_token.user_id) do
      {:ok, user_token, user}
    else
      err -> err
    end
  end

  defp validate_user_token(conn, token, user) do
    with true <- Kernel.==(token.type, 1),
         true <- Kernel.is_nil(token.used_at) do
      DelayedJob.delay(fn ->
        Repo.transact(fn ->
          Accounts.update_user_token(token, %{used_at: DateTime.utc_now(:second)})
          Accounts.update_user(token.user_id, %{}, :email_verified_changeset)

          Subscription.create_subscription(%{
            user_id: token.user_id,
            product_id: Subscription.free_tier!().id
          })
        end)
      end)

      render(conn, :index, user: user)
    else
      _ ->
        render(conn, :error,
          messages: [gettext("your token is already verified or expired")],
          user: user
        )
    end
  end
end
