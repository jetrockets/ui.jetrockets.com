crumb :root do
  link "JR Components", root_path
end

crumb :ui do
  link "Introduction", ui_path
end

crumb :profile do
  link "Profile", user_profile_path
  parent :root
end

# UI Documentation
crumb :ui_getting_started do
  link "Getting Started", ui_getting_started_path
end

crumb :ui_good_to_know do
  link "Good to know", ui_good_to_know_path
end

crumb :ui_vscode do
  link "VS Code Extension", ui_vscode_path
end

# Component breadcrumbs
crumb :ui_accordion do
  link "Accordion", ui_accordion_path
end

crumb :ui_alert do
  link "Alert", ui_alert_path
end

crumb :ui_avatar do
  link "Avatar", ui_avatar_path
end

crumb :ui_badge do
  link "Badge", ui_badge_path
end

crumb :ui_button do
  link "Button", ui_button_path
end

crumb :ui_group do
  link "Group", ui_group_path
end

crumb :ui_card do
  link "Card", ui_card_path
end

crumb :ui_clipboard do
  link "Clipboard", ui_clipboard_path
end

crumb :ui_dialog do
  link "Dialog", ui_dialog_path
end

crumb :ui_dropdown do
  link "Dropdown", ui_dropdown_path
end

crumb :ui_dynamic_select do
  link "Dynamic Select", ui_dynamic_select_path
end

crumb :ui_empty do
  link "Empty", ui_empty_path
end

crumb :ui_flash_message do
  link "Flash Message", ui_flash_message_path
end

crumb :ui_header do
  link "Header", ui_header_path
end

crumb :ui_form_builders_core do
  link "Core Form Builder", ui_form_builders_core_path
end

crumb :ui_form_builders_default do
  link "Default Form Builder", ui_form_builders_default_path
end

crumb :ui_form_builders_text_field do
  link "TextField", ui_form_builders_text_field_path
end

crumb :ui_form_builders_text_area do
  link "TextArea", ui_form_builders_text_area_path
end

crumb :ui_form_builders_select do
  link "Select", ui_form_builders_select_path
end

crumb :ui_form_builders_choices do
  link "Choices", ui_form_builders_choices_path
end

crumb :ui_form_builders_tag_input do
  link "Tag Input", ui_form_builders_tag_input_path
end

crumb :ui_form_builders_checkbox do
  link "Checkbox", ui_form_builders_checkbox_path
end

crumb :ui_form_builders_radio_button do
  link "Radio Button", ui_form_builders_radio_button_path
end

crumb :ui_form_builders_toggler do
  link "Toggler", ui_form_builders_toggler_path
end

crumb :ui_form_builders_easepick do
  link "Easepick", ui_form_builders_easepick_path
end

crumb :ui_form_builders_uploader do
  link "Uploader", ui_form_builders_uploader_path
end

crumb :ui_icon do
  link "Icon", ui_icon_path
end

crumb :ui_pagy do
  link "Pagy", ui_pagy_path
end

crumb :ui_popover do
  link "Popover", ui_popover_path
end

crumb :ui_spinner do
  link "Spinner", ui_spinner_path
end

crumb :ui_table do
  link "Table", ui_table_path
end

crumb :ui_tabs do
  link "Tabs", ui_tabs_path
end

crumb :ui_tooltip do
  link "Tooltip", ui_tooltip_path
end

crumb :ui_turbo_confirm do
  link "Turbo Confirm", ui_turbo_confirm_path
end

crumb :ui_typography do
  link "Typography", ui_typography_path
end

crumb :ui_colors do
  link "Colors", ui_colors_path
end

crumb :ui_breadcrumbs do
  link "Breadcrumbs", ui_breadcrumbs_path
end

crumb :ui_divider do
  link "Divider", ui_divider_path
end

crumb :ui_sidebar do
  link "Sidebar", ui_sidebar_path
end

crumb :ui_sortable do
  link "Sortable", ui_sortable_path
end

crumb :ui_stepper do
  link "Stepper", ui_stepper_path
end

crumb :ui_timeline do
  link "Timeline", ui_timeline_path
end

crumb :ui_stat do
  link "Stat", ui_stat_path
end

crumb :ui_list do
  link "List", ui_list_path
end

crumb :ui_navbar do
  link "Navbar", ui_navbar_path
end

crumb :ui_nested_form do
  link "Nested Form", ui_nested_form_path
end

crumb :ui_chat do
  link "Chat", ui_chat_path
end

# Kit breadcrumbs
crumb :ui_kit do
  link "UI Kit", ui_kit_index_path
end

crumb :ui_kit_category do |title|
  link title, request.path
  parent :ui_kit
end

crumb :privacy_policy do
  link "Privacy Policy", privacy_path
  parent :root
end

crumb :terms_and_conditions do
  link "Terms and conditions", terms_path
  parent :root
end

# crumb :projects do
#   link "Projects", projects_path
# end

# crumb :project do |project|
#   link project.name, project_path(project)
#   parent :projects
# end

# crumb :project_issues do |project|
#   link "Issues", project_issues_path(project)
#   parent :project, project
# end

# crumb :issue do |issue|
#   link issue.title, issue_path(issue)
#   parent :project_issues, issue.project
# end

# If you want to split your breadcrumbs configuration over multiple files, you
# can create a folder named `config/breadcrumbs` and put your configuration
# files there. All *.rb files (e.g. `frontend.rb` or `products.rb`) in that
# folder are loaded and reloaded automatically when you change them, just like
# this file (`config/breadcrumbs.rb`).
