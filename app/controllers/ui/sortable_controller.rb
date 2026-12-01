# Stands in for an app's reorder endpoint in the Sortable examples. Nothing is saved: `reorder`
# accepts every move, `reject` refuses every move so the list shows how it puts the item back.
class Ui::SortableController < ApplicationController
  def reorder
    head :no_content
  end

  def reject
    head :unprocessable_entity
  end
end
