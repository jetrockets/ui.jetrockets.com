class Ui::DynamicSelect::Component < ApplicationComponent
  def initialize(url: nil, param: nil, **options)
    @url = url
    @param = param
    @options = options
  end

  # Only hosts the controller. Unless given a class, the wrapper is `contents`, which keeps it out
  # of the layout, so the fields inside still sit in the form's own grid or flex gap.
  def call
    content_tag :div, content, class: classes, data: data_attributes, **@options.except(:data)
  end

  private

  def data_attributes
    {
      controller: "dynamic-select",
      dynamic_select_url_value: @url,
      dynamic_select_param_value: @param
    }.compact.merge(@options.fetch(:data, {}))
  end

  def classes
    @options.delete(:class) || "contents"
  end
end
