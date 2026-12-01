# Form object behind the Nested Form examples: a trip and its stops, shaped like a model with
# `has_many :stops` and `accepts_nested_attributes_for :stops, allow_destroy: true`.
class Docs::Trip
  include ActiveModel::Model

  attr_accessor :name
  attr_writer :stops

  def stops
    @stops ||= []
  end

  # Its presence makes fields_for name the fields trip[stops_attributes][…]
  def stops_attributes=(attributes)
    self.stops = attributes.values.map { |stop| Docs::Stop.new(stop) }
  end
end
