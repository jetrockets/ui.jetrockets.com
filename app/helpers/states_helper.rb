module StatesHelper
  # [name, code] pairs of a country's states, provinces or regions, for options_for_select
  def states_for_select(country)
    return [] if country.blank?

    country.subdivision_names_with_codes("en").sort_by(&:first)
  end
end
