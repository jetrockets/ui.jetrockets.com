# Stands in for an app's endpoint in the Dynamic Select example that updates a container rather
# than a select: it answers with a short summary of the chosen country.
class Ui::DynamicSelectController < ApplicationController
  def country
    @country = ISO3166::Country.new(params[:country_code].to_s)
    @container = params[:container]
  end
end
