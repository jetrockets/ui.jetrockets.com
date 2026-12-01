Rails.application.routes.draw do
  # Define your application routes per the DSL in https://guides.rubyonrails.org/routing.html
  constraints Rodauth::Rails.authenticate do
    namespace :user do
      resource :profile, only: [ :show, :update ], controller: "profile"
      resource :avatar, only: [ :create, :destroy ], controller: "avatar"
    end
  end

  get :countries, to: "countries#index"
  get :states, to: "states#index"

  get "/privacy", to: "home#privacy"
  get "/terms", to: "home#terms"

  get "ui", to: "ui#index"
  get "builder", to: "builder#index"
  get "builder/download", to: "builder#download"
  # UI Documentation routes
  namespace :ui do
    get "getting_started"
    get "good_to_know"
    get "vscode"

    # Component pages
    get "accordion"
    get "alert"
    get "avatar"
    get "badge"
    get "button"
    get "card"
    get "chat"
    get "clipboard"
    get "dialog"
    get "dropdown"
    get "dynamic_select"
    # Stand-in for an app's endpoint in the Dynamic Select examples
    get "dynamic_select/country"
    get "empty"
    get "flash_message"
    get "group"
    get "header"
    get "icon"
    get "pagy"
    get "popover"
    get "spinner"
    get "table"
    get "tabs"
    get "tooltip"
    get "turbo_confirm"
    get "typography"
    get "colors"
    get "breadcrumbs"
    get "divider"
    get "sidebar"
    get "sortable"
    # Stand-ins for an app's reorder endpoint in the Sortable examples
    post "sortable/reorder"
    post "sortable/reject"
    get "stepper"
    get "timeline"
    get "stat"
    get "list"
    get "navbar"
    get "nested_form"

    namespace :kit do
      get "/", action: :index, as: :index
      get "/:category", action: :show, as: :category
    end

    namespace :form_builders do
      get "core"
      get "default"
      get "text_field"
      get "text_area"
      get "select"
      get "choices"
      get "tag_input"
      get "checkbox"
      get "radio_button"
      get "toggler"
      get "easepick"
      get "uploader"
    end
  end

  get "/up", to: HealthController.action(:index)
  root "home#index"
end
