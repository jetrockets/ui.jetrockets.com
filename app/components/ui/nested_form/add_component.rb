class Ui::NestedForm::AddComponent < ApplicationComponent
  def initialize(variant: :secondary, **options)
    @variant = variant
    @options = options
  end

  # New rows are inserted next to this element. The button is hidden once `max` rows are shown.
  def call
    content_tag :div, class: classes, data: { nested_form_target: "links" } do
      helpers.ui.btn(variant: @variant, type: :button, data: { action: "nested-form#addAssociation" }, **@options) do
        safe_join([helpers.ui.icon("plus", size: 4), content.presence || "Add"])
      end
    end
  end

  private

  def classes
    class_names("nested_form__add", @options.delete(:class))
  end
end
