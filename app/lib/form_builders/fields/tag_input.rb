module FormBuilders
  module Fields
    # A text field that Tagify (tag_input_controller.js) turns into a tag field. The form submits
    # the tags as one comma-separated string, e.g. "Rails,Hotwire".
    class TagInput < Base
      def initialize(form_builder, method, options = {})
        super(form_builder, method, options)
        @whitelist = @options.delete(:whitelist)
        @enforce_whitelist = @options.delete(:enforce_whitelist)
        @max_tags = @options.delete(:max_tags)
        @suggestions_url = @options.delete(:suggestions_url)
      end

      def render
        @options[:value] = tags_value
        @options[:class] = tag_input_classes
        @options[:data] = data_attributes.merge(@options[:data] || {})
        @options[:autocomplete] ||= "off"
        @options[:required] = required?

        ActionView::Helpers::FormBuilder.instance_method(:text_field).bind(@form_builder).call(@method, @options)
      end

      private

      def tags_value
        value = @options.key?(:value) ? @options.delete(:value) : attribute_value
        value.is_a?(Array) ? value.join(",") : value
      end

      def attribute_value
        @object.public_send(@method) if @object.respond_to?(@method)
      end

      # Tagify copies these classes from the input onto its <tags> wrapper, see tag_input.css.
      def tag_input_classes
        class_names(
          "tag_input",
          { "tag_input-sm": @size == :sm },
          { "tag_input-lg": @size == :lg },
          { "tag_input-errored": errors? },
          @options.delete(:class)
        )
      end

      def data_attributes
        {
          controller: "tag-input",
          tag_input_whitelist_value: (Array(@whitelist).to_json if @whitelist),
          tag_input_enforce_whitelist_value: (true if @enforce_whitelist),
          tag_input_max_tags_value: @max_tags,
          tag_input_suggestions_url_value: @suggestions_url,
          tag_input_size_value: @size
        }.compact
      end
    end
  end
end
