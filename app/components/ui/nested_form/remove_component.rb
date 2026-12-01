class Ui::NestedForm::RemoveComponent < ApplicationComponent
  def initialize(confirm: nil, **options)
    @confirm = confirm
    @options = options
  end

  # A trash icon button unless given content. `confirm` asks first, through the turbo_confirm dialog.
  def call
    helpers.ui.btn(content.presence || helpers.ui.icon("trash", size: 4),
                   variant: :ghost, size: (content.present? ? :md : :icon_md), type: :button,
                   aria: { label: "Remove" }, data: data_attributes, **@options.except(:data))
  end

  private

  def data_attributes
    { action: "nested-form#removeAssociation", nested_form_confirm_param: @confirm }.compact.merge(@options.fetch(:data, {}))
  end
end
