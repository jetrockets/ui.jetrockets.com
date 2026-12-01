class Ui::NestedForm::Component < ApplicationComponent
  def initialize(min: nil, max: nil, use_discard: false, insert_position: nil, **options)
    @min = min
    @max = max
    @use_discard = use_discard
    @insert_position = insert_position
    @options = options
  end

  def call
    content_tag :div, content, class: classes, data: data_attributes, **@options.except(:data)
  end

  private

  def data_attributes
    {
      controller: "nested-form",
      nested_form_min_value: @min,
      nested_form_max_value: @max,
      nested_form_use_discard_value: (true if @use_discard),
      nested_form_insert_position_value: @insert_position
    }.compact.merge(@options.fetch(:data, {}))
  end

  def classes
    class_names("nested_form", @options.delete(:class))
  end
end
