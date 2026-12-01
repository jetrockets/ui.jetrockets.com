class Ui::NestedForm::ItemComponent < ApplicationComponent
  def initialize(new_record: false, **options)
    @new_record = new_record
    @options = options
  end

  # A removed new row leaves the page; a removed existing row is hidden and flagged for deletion.
  def call
    content_tag :div, content, class: classes, data: { new_record: @new_record }.merge(@options.fetch(:data, {})), **@options.except(:data)
  end

  private

  def classes
    class_names("form__nested_fields", @options.delete(:class))
  end
end
