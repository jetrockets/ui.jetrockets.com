class Ui::NestedForm::TemplateComponent < ApplicationComponent
  # Holds the fields of a new row, rendered with `child_index: "NEW_RECORD"`. A <template> is never
  # submitted, and each added row gets its own index in place of NEW_RECORD.
  def call
    content_tag :template, content, data: { nested_form_target: "template" }
  end
end
