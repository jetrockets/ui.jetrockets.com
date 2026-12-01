# A stop of a Docs::Trip in the Nested Form examples. With an id it counts as saved, so fields_for
# adds its hidden id field and removing it flags `_destroy` instead of dropping the row.
class Docs::Stop
  include ActiveModel::Model

  attr_accessor :id, :city, :nights, :position, :_destroy, :_discard

  def persisted?
    id.present?
  end

  def new_record?
    !persisted?
  end
end
