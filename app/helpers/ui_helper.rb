module UiHelper
  def ui
    @ui_builder ||= UiBuilder.new(self)
  end

  class UiBuilder
    def initialize(view_context)
      @view = view_context
    end

    def method_missing(name, *args, **kwargs, &block)
      component_class = resolve_component(name)
      content = args.shift if args.first.is_a?(String)
      instance = component_class.new(*args, **kwargs)
      content ? @view.render(instance) { content } : @view.render(instance, &block)
    end

    private

    # turbo_confirm -> Ui::TurboConfirm::Component, card_header -> Ui::Card::HeaderComponent.
    # A slot of a multi-word block is tried with the longest block name first:
    # nested_form_item -> Ui::NestedForm::ItemComponent before Ui::Nested::FormItemComponent.
    def resolve_component(name)
      parts = name.to_s.split("_")
      "Ui::#{name.to_s.camelize}::Component".safe_constantize ||
        multi_word_block_component(parts) ||
        "Ui::#{parts.first.camelize}::#{parts.drop(1).map(&:camelize).join}Component".constantize
    end

    def multi_word_block_component(parts)
      (parts.size - 1).downto(2).each do |split|
        block = parts.take(split).join("_").camelize
        slot = parts.drop(split).map(&:camelize).join
        component = "Ui::#{block}::#{slot}Component".safe_constantize
        return component if component
      end

      nil
    end
  end
end
