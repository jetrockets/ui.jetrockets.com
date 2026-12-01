import { Controller } from '@hotwired/stimulus'
import Tagify from '@yaireo/tagify'
import { stimulus } from '~/init'
import '@yaireo/tagify/dist/tagify.css'

// Turns the text field rendered by FormBuilders::Fields::TagInput into a Tagify tag field.
// The original input keeps a comma-separated value ("Rails,Hotwire"), which is what the form submits.
export default class TagInputController extends Controller {
  static values = {
    whitelist: Array,
    enforceWhitelist: Boolean,
    maxTags: Number,
    suggestionsUrl: String,
    size: String
  }

  #request = null

  connect () {
    this.tagify = new Tagify(this.element, {
      whitelist: this.whitelistValue,
      enforceWhitelist: this.enforceWhitelistValue,
      maxTags: this.maxTagsValue || Infinity,
      editTags: false,
      // Remote suggestions are { value, label } objects: show the label, submit the value
      tagTextProp: 'label',
      originalInputValueFormat: (tags) => tags.map((tag) => tag.value).join(','),
      dropdown: {
        // The dropdown is appended to <body>; these classes let tag_input.css style it.
        classname: this.#dropdownClasses(),
        enabled: 0,
        maxItems: 100,
        mapValueTo: 'label',
        searchKeys: ['label', 'value'],
        fuzzySearch: false
      }
    })

    if (this.suggestionsUrlValue) this.tagify.on('input', this.#fetchSuggestions)
  }

  disconnect () {
    this.#request?.abort()
    this.tagify?.destroy()
    this.tagify = null
  }

  #fetchSuggestions = ({ detail: { value } }) => {
    this.#request?.abort()
    this.tagify.whitelist = []
    if (!value) return

    const url = new URL(this.suggestionsUrlValue, window.location.href)
    url.searchParams.set('q', value)

    this.#request = new AbortController()
    this.tagify.loading(true)

    fetch(url, { signal: this.#request.signal, headers: { Accept: 'application/json' } })
      .then((response) => response.json())
      .then((suggestions) => {
        this.tagify.whitelist = suggestions
        this.tagify.loading(false).dropdown.show(value)
      })
      .catch((error) => {
        if (error.name !== 'AbortError') this.tagify.loading(false)
      })
  }

  #dropdownClasses () {
    const classes = ['tag_input__dropdown']
    if (this.sizeValue) classes.push(`tag_input__dropdown-${this.sizeValue}`)

    return classes.join(' ')
  }
}

stimulus.register('tag-input', TagInputController)
