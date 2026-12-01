# AGENTS.md

Guidance for coding agents and developers working in this repository. `CLAUDE.md` imports this file, so keep project guidance here.

## Sources of truth

Check these files for exact versions instead of trusting prose:

- Ruby: `.ruby-version`
- Rails: `Gemfile` (`gem "rails"`), `config/application.rb` (`config.load_defaults`)
- Node: `.node-version`
- JS dependencies and scripts: `package.json`. The project uses Yarn Classic: `yarn.lock` is the lockfile, do not add npm or pnpm lockfiles.

## What this app is

A Rails app that hosts a reusable UI component library and its documentation site. It is **not** a packaged gem: the packaged version of the kit is the `jet_ui` gem in the separate `jetrockets/jet_ui` repository, and fixes often need porting between the two.

Public pages are component docs and examples under explicit routes in `config/routes.rb` (`/ui`, `/ui/*`, `/ui/form_builders/*`, `/ui/kit/*`) plus a theme builder at `/builder`. SQLite databases live under `storage/*.sqlite3`; `config/database.yml` is the source of truth.

## Commands

- `bundle install` installs Ruby gems, `yarn install --frozen-lockfile` installs JS packages the same way the Docker build does.
- `bin/setup --skip-server` runs `bundle install` if needed, `bin/rails db:prepare`, and clears logs and tmp. It does **not** install JS packages.
- `bin/dev` only runs `bin/rails server`, it does **not** start Vite. For UI work run Rails (`bin/rails server -p 3000`) and Vite (`yarn dev` or `bin/vite dev`, port 3036) in two terminals, or run `Procfile.dev` with a process manager such as foreman.
- `yarn build` or `bin/vite build` builds the Vite assets. `bin/rails assets:precompile` is the full Rails asset build.
- Lint and security: `yarn standard` (StandardJS), `bin/rubocop` (Rails Omakase), `bundle exec erb_lint`, `bin/brakeman`, `bin/bundler-audit`.
- `bin/ci` does not pass at the moment, so don't treat it as the all-green check. `config/ci.rb` calls `bin/importmap audit`, but this Vite app has no `bin/importmap`. `.rubocop.yml` requires `rubocop-faker`, `rubocop-rspec` and `rubocop-md`, which are not in the `Gemfile`, so `bin/rubocop` fails to load in a clean bundle.
- There is no `test/` or `spec/` directory. Verify changes with focused lint, build and render checks unless you add tests.
- There is no CI on pull requests, and every push to `main` deploys to production (see Deploy).

## Components and the `ui` helper

UI components live in `app/components/ui/<name>/`. The main class is `Ui::<Name>::Component`; slot components are nested `*Component` classes in the same folder (`Ui::Card::HeaderComponent` in `app/components/ui/card/header_component.rb`). The base class is `ApplicationComponent` (`app/components/application_component.rb`): it extends `ViewComponent::Base` and includes `Turbo::FramesHelper`.

Components render through the `ui` helper (`app/helpers/ui_helper.rb`), which resolves a helper name by trying:

1. `Ui::<name.camelize>::Component`: `ui.btn` → `Ui::Btn::Component`, `ui.turbo_confirm` → `Ui::TurboConfirm::Component`
2. For a slot of a multi-word block, the longest block name first: `ui.nested_form_item` → `Ui::NestedForm::ItemComponent`
3. `Ui::<first part>::<rest>Component`: `ui.card_header` → `Ui::Card::HeaderComponent`

Pick a class path one of these maps to, otherwise the helper raises. A leading `String` argument becomes the block content:

```erb
<%= ui.btn("Click me", variant: :default) %>
<%= ui.alert(title: "Warning", variant: :warning) { "Message" } %>
<%= ui.card do %>
  <%= ui.card_header { ui.card_title("Title") } %>
  <%= ui.card_body { "Content" } %>
<% end %>
```

When authoring a component, follow the existing pattern: accept `variant:`, `size:` and boolean modifiers, build the class list with Rails' `class_names`, and merge a caller-supplied `class:` (see `app/components/ui/btn/component.rb`).

### Per-component file layout

```
app/components/ui/<name>/
├── component.rb            # main class, Ui::<Name>::Component
├── component.html.erb      # template, only when needed (many use `call` or `erb_template`)
├── <name>.css              # styles (some newer components name it component.css)
├── <name>_controller.js    # Stimulus controller, when interactive
├── component.yml           # docs metadata: props, slots, examples
└── <slot>_component.rb     # slot components
```

JS and CSS under `app/components/**` are imported by `app/assets/entrypoints/application.js` with `import.meta.glob(..., { eager: true })`. Put component assets next to the component and don't add manual imports. Each Stimulus controller registers itself with `stimulus.register('<name>', Controller)`.

CSS class names follow the project's BEM variant in `docs/bem.md`: `block__element-modifier`, underscores inside multi-word names, a single dash before a modifier.

## Documentation pages

Pages are not generated from `component.yml`. Documenting a new component takes:

1. `component.yml` in the component folder.
2. A route in `config/routes.rb` under `namespace :ui` (or its `namespace :form_builders`). `UiController` has an empty action per page, follow that.
3. A view, `app/views/ui/<name>.html.erb` or `app/views/ui/form_builders/<name>.html.erb`, built from the `render_component_*` helpers in `ComponentDocsHelper` (`app/helpers/component_docs_helper.rb`).
4. A breadcrumb in `config/breadcrumbs.rb` (the view calls `breadcrumb :ui_<name>`) and a link in `app/views/layouts/shared/_sidebar.html.erb`.

`preview`, `usage` and `examples` in `component.yml` are rendered as **inline ERB** on the docs page, so keep them runnable, not pseudocode. The same files feed the VS Code extension described at `/ui/vscode`.

List every package a component imports beyond Rails, Turbo and Stimulus under `dependencies` (`npm:` and `gem:` names only). The docs page shows them above the usage code, with the versions read from `package.json` and the bundle. Shape:

```yaml
name: ComponentName
description: Brief description
preview: |
  <%= ui.component_name("text") %>
usage: |
  <%= ui.component_name("text", variant: :default) %>
accepts_html_attributes: true
dependencies:
  npm: ["sortablejs"]
  gem: ["pagy"]
content:
  description: What the block accepts
props:
  - name: variant
    type: Symbol
    default: ":default"
    values: [":default", ":outline"]
    description: What it controls
slots:
  - name: component_name_header
    component: Ui::ComponentName::HeaderComponent
    description: Header slot
    props: []
examples:
  - name: Basic
    code: |
      <%= ui.component_name("text") %>
```

## Form builders

`app/helpers/application_helper.rb` sets `FormBuilders::DefaultFormBuilder` as the default form builder and wraps `form_with` to add the `form` class. Field implementations live in `app/lib/form_builders/fields/` (text, select, choices, easepick, uploader, toggler, check_box, radio_button and others). `easepick` is deprecated: the library is archived upstream and a replacement date picker is still to be chosen. Their docs live in `app/components/form_builders/<name>/component.yml`, even though the Ruby code is under `app/lib/form_builders/`.

## Frontend gotchas

- The Vite source root is `app/assets` (`config/vite.json`). JS imports use the `~` alias for paths under `app/assets`.
- Tailwind CSS 4 is configured in CSS, not `tailwind.config.js`: see `app/assets/entrypoints/tailwind.css` and `app/assets/stylesheets/tailwind/*`.
- Tailwind only generates classes it finds in the sources. A class built at runtime, such as a dialog's `w-#{size}`, must be listed in `tailwindcss_safelist.txt`.

## Auth

Rodauth (`rodauth-rails` and `rodauth-omniauth`). Authenticated routes are wrapped in `constraints Rodauth::Rails.authenticate do ... end` in `config/routes.rb`.

## Deploy

Kamal, through `.github/workflows/01.deploy_production.yaml` on every push to `main`, configured in `config/deploy.yml`. The image build uses `asset_path: /rails/public/vite/assets` and the secrets `RAILS_MASTER_KEY`, `KAMAL_REGISTRY_USERNAME` and `KAMAL_REGISTRY_PASSWORD`.
