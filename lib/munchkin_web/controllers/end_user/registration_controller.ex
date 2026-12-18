defmodule MunchkinWeb.EndUser.RegistrationController do
  use MunchkinWeb, :controller

  alias Munchkin.Accounts

  def index(conn, _params) do
    form = Accounts.change_user(%Accounts.User{}) |> Phoenix.Component.to_form()
    render(conn, :index, form: form, errors: [])
  end

  def create(conn, params) do
    with opts <- Map.put(params, "personalization", %{}),
         {:ok, user} <- Accounts.create_user(opts) do
      Munchkin.DelayedJob.delay(fn -> MunchkinWeb.Mailers.EmailVerificationMailer.email(user) end)
      render(conn, :create, user: user)
    else
      {:error, changeset} ->
        form = changeset |> Phoenix.Component.to_form()

        errors =
          changeset
          |> Ecto.Changeset.traverse_errors(&MunchkinWeb.CoreComponents.translate_error/1)
          |> Enum.flat_map(fn {field, messages} ->
            Enum.map(messages, fn msg -> "#{Phoenix.Naming.humanize(field)} #{msg}" end)
          end)

        render(conn, :index, form: form, errors: errors)
    end
  end
end
