class Ui::Sortable::ItemComponent < ApplicationComponent
  def initialize(as: nil, item_id: nil, **options)
    @as = as
    @item_id = item_id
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

  # `data-id` is what the sortable controller sends as `id` when it saves the order.
  def attrs
    @options.merge(class: classes, data: { sortable_target: "item", id: @item_id }.compact.merge(@options.fetch(:data, {})))
  end

  def classes
    class_names("sortable__item", @options.delete(:class))
  end
end
