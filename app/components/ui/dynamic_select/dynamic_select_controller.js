/* global requestAnimationFrame */
import { Controller } from '@hotwired/stimulus'
import { get } from '@rails/request.js'
import { stimulus } from '~/init'

// Reloads part of a form when a field changes, the same way Safari's dynamic select does it.
//
// `change` sends the chosen value to `url` as `param`, together with the ids of the `select` and
// `container` targets as `target` and `container`, and the server answers with a Turbo Stream that
// updates them. `dynamic-select:loaded` is dispatched once the stream is rendered.
export default class DynamicSelectController extends Controller {
  static targets = ['select', 'container', 'title']
  static values = { url: String, param: String }

  #request = null

  // The server addresses the targets by id
  connect () {
    if (this.hasSelectTarget) this.#ensureId(this.selectTarget)
    if (this.hasContainerTarget) this.#ensureId(this.containerTarget)
  }

  disconnect () {
    this.#request?.abort()
  }

  async change (event) {
    const value = this.#valueFrom(event)
    if (value === undefined) return

    const url = new URL(this.urlValue, window.location.href)
    url.searchParams.set(this.paramValue, value)
    if (this.hasSelectTarget) url.searchParams.set('target', this.selectTarget.id)
    if (this.hasContainerTarget) url.searchParams.set('container', this.containerTarget.id)

    // Only the latest change counts: an older answer arriving last would put back stale options
    this.#request?.abort()
    this.#request = new AbortController()

    const response = await get(url.toString(), { responseKind: 'turbo-stream', signal: this.#request.signal }).catch(() => null)
    if (!response?.ok) return

    // request.js has rendered the stream by now; let it settle before telling anyone
    requestAnimationFrame(() => {
      this.dispatch('loaded', { target: this.hasSelectTarget ? this.selectTarget : this.element })
    })
  }

  // Copies the chosen option's label into the `title` target, unless something is typed there
  fillTitle ({ target }) {
    const option = target.selectedOptions?.[0]
    if (!this.hasTitleTarget || !option?.value || this.titleTarget.value) return

    this.titleTarget.value = option.text.trim()
  }

  // A select, a radio button, a button with a value, or Choices' own change event
  #valueFrom (event) {
    if (event.detail?.value) return event.detail.value
    if (event.target.type === 'radio') return event.target.value
    if (event.target.selectedOptions) return event.target.selectedOptions[0]?.value ?? ''

    return event.currentTarget?.value
  }

  #ensureId (element) {
    if (!element.id) element.id = `dynamic_select_${Math.random().toString(36).slice(2)}`
  }
}

stimulus.register('dynamic-select', DynamicSelectController)
