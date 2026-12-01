class Ui::Sortable::Component < ApplicationComponent
  def initialize(as: nil, url: nil, group: nil, **options)
    @as = as
    @url = url
    @group = group
    @options = options
  end

  def call
    if @as
      helpers.ui.public_send(@as, **attrs) { content }
    else
      content_tag :div, content, **attrs
    end
  end

  private

  def attrs
    @options.merge(class: classes, data: data_attributes)
  end

  def data_attributes
    {
      controller: "sortable",
      sortable_url_value: @url,
      sortable_group_value: @group
    }.compact.merge(@options.fetch(:data, {}))
  end

  def classes
    class_names("sortable", @options.delete(:class))
  end
end
