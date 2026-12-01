module FormBuilders
  module Fields
    # Deprecated: the Easepick library (https://github.com/easepick/easepick) is archived and
    # no longer maintained, last release 1.2.1 in February 2023. The field keeps working until
    # a maintained date picker replaces it.
    class Easepick < Base
      def initialize(form_builder, method, options = {}, field_type = :text_field)
        super(form_builder, method, options)
        @field_type = field_type
      end

      def render
        @value = @options.delete(:value) || @object&.send(@method)
        @options[:value] = @value.present? ? I18n.l(@value) : nil

        @options[:data] = {
          action: "#{@options.dig(:data, :action)} focus->easepick#show",
          controller: "easepick"
        }.merge(@options[:data] || {})

        @options[:class] = field_classes
        @options[:autocomplete] ||= "off"
        @options[:required] = required?

        ActionView::Helpers::FormBuilder.instance_method(@field_type).bind(@form_builder).call(@method, @options)
      end
    end
  end
end
