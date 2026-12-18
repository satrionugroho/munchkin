defmodule MunchkinWeb.UserHelperChannel do
  def user_subscription_presentation(user, [_ | _] = subscriptions) do
    subscription_data = Enum.map(subscriptions, &user_subscription_presentation(user, &1))

    Map.put(user, :subscriptions, subscription_data)
  end

  def user_subscription_presentation(_user, subscription) when not is_nil(subscription) do
    payment = payment_presentation(subscription.payments)
    product = product_presentation(subscription.product)

    Map.take(subscription, [
      :id,
      :idempotency_id,
      :currency,
      :tier,
      :ended_at,
      :inserted_at,
      :updated_at
    ])
    |> Map.put(:payments, payment)
    |> Map.put(:product, product)
  end

  def user_subscription_presentation(_user, _subs), do: nil

  def payment_presentation([_ | _] = payments) do
    Enum.map(payments, &payment_presentation/1)
  end

  def payment_presentation(payment) when is_map(payment) do
    Map.take(payment, [:valid_until, :start_from, :amount])
  end

  def payment_presentation(_), do: []

  def product_presentation(product) do
    Map.take(product, [
      :name,
      :description,
      :features,
      :limitations,
      :price,
      :currency,
      :is_free,
      :subtitle,
      :key,
      :tier
    ])
  end

  def minimal_user_presentation(user) do
    Map.take(user, [
      :firstname,
      :lastname,
      :email,
      :id,
      :email_source,
      :verified_at,
      :subscription_expired_at,
      :profile_url,
      :personalization
    ])
    |> Map.put(
      :current_subscription,
      user_subscription_presentation(user, user.current_subscription)
    )
  end
end
