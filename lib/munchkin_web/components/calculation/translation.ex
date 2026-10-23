defmodule MunchkinWeb.Calculation.Translation do
  @doc "Defines a default params"
  @callback params() :: [map()]

  @doc "Defines form attribute and options"
  @callback form_options() :: [map()]

  @doc "Definition of the translation"
  @callback details() :: map()

  @doc "Explanation of the result structure"
  @callback detailed_structure() :: [map()]

  defmacro __using__(opts) do
    quote do
      @behaviour MunchkinWeb.Calculation.Translation

      def calculate(ticker, opts \\ []) do
        mod = decide_module()
        apply(mod, :calculate, [ticker, opts])
      end

      @impl true
      def form_options do
        []
      end

      @impl true
      def params do
        []
      end

      defp decide_module do
        case Keyword.get(unquote(opts), :backend) do
          mod when is_atom(mod) ->
            mod

          mod ->
            :logger.error("cannot find the calculation module. got #{inspect(mod)}")
            raise ArgumentError, "cannot find module"
        end
      end

      defoverridable params: 0
      defoverridable form_options: 0
    end
  end
end
