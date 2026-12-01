class Ui::Sortable::HandleComponent < ApplicationComponent
  def initialize(**options)
    @options = options
  end

  # With a handle in the list, only the handle starts a drag, so inputs and buttons in the item
  # keep working. Without content it shows the six-dot grip icon.
  def call
    content_tag :span, content.presence || helpers.ui.icon("sortable", size: 4), class: classes, "aria-hidden": true, **@options
  end

  private

  def classes
    class_names("sortable__handle", @options.delete(:class))
  end
end
