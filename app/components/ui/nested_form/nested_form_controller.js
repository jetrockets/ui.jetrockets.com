import { Controller } from '@hotwired/stimulus'
import { config } from '@hotwired/turbo'
import { stimulus } from '~/init'

// Adds and removes rows of nested fields (`fields_for` with `accepts_nested_attributes_for`), the
// same way Safari's nested form controller does it.
//
// A new row is copied from the `template` target, with NEW_RECORD in its field names replaced by a
// unique index, and inserted next to the `links` target. A new row that is removed just leaves the
// page; an existing one is hidden and its `_destroy` (or `_discard`) field set to 1, so saving the
// form deletes it.
export default class NestedFormController extends Controller {
  static targets = ['links', 'template', 'index', 'addButton', 'position']
  static values = {
    max: Number,
    min: { type: Number, default: 0 },
    useDiscard: Boolean,
    insertPosition: { type: String, default: 'beforebegin' },
    wrapperClass: { type: String, default: 'form__nested_fields' },
    contentClass: { type: String, default: 'form__nested_content' }
  }

  #lastIndex = 0

  connect () {
    this.#refresh()
  }

  maxValueChanged () {
    this.#toggleAddButton()
  }

  addAssociation (event) {
    event.preventDefault()

    // Strictly increasing, so two rows added within one millisecond still get different names
    this.#lastIndex = Math.max(Date.now(), this.#lastIndex + 1)
    const content = this.templateTarget.innerHTML.replace(/NEW_RECORD/g, this.#lastIndex)
    this.linksTarget.insertAdjacentHTML(this.insertPositionValue, content)

    this.#refresh()
    this.dispatch('added', { detail: { item: this.#insertedItem() } })
  }

  async removeAssociationIfEmpty (event) {
    if (!event.target.value) await this.removeAssociation(event)
  }

  async removeAssociation (event) {
    event.preventDefault()

    if (this.#visibleItems().length <= this.minValue) return
    if (!await this.#confirmRemove(event)) return

    const item = event.target.closest(`.${this.wrapperClassValue}`)

    if (item.dataset.newRecord === 'true') {
      item.remove()
    } else {
      const field = this.useDiscardValue ? '_discard' : '_destroy'
      item.querySelector(`input[name*='${field}']`).value = 1

      // The fields go with the row, so a required one cannot block the form, and only the id and
      // the flag above are submitted
      item.querySelector(`.${this.contentClassValue}`)?.remove()
      item.style.display = 'none'
    }

    this.#refresh()
    this.dispatch('removed', { detail: { item } })
  }

  // `data-nested-form-confirm-param` on the remove button asks first, through Turbo's confirm
  // method, which the turbo_confirm component replaces with its dialog
  #confirmRemove (event) {
    const message = event.params?.confirm
    if (!message) return true

    const confirmMethod = typeof config.forms.confirm === 'function'
      ? config.forms.confirm
      : (message) => Promise.resolve(window.confirm(message))

    return confirmMethod(message, this.element, event.currentTarget)
  }

  #refresh () {
    this.#renumber()
    this.#toggleAddButton()
    this.#toggleRemoveButtons()
  }

  #visibleItems () {
    return Array.from(this.element.querySelectorAll(`.${this.wrapperClassValue}`))
      .filter((item) => item.style.display !== 'none')
  }

  // Index targets show 1, 2, 3… and position inputs get the same numbers, in the order the visible
  // rows stand
  #renumber () {
    this.#visibleItems().forEach((item, index) => {
      this.indexTargets.filter((target) => item.contains(target)).forEach((target) => { target.textContent = `${index + 1}` })
      this.positionTargets.filter((input) => item.contains(input)).forEach((input) => { input.value = index + 1 })
    })
  }

  #toggleAddButton () {
    if (!this.hasAddButtonTarget && !this.hasLinksTarget) return

    const toggle = this.hasAddButtonTarget ? this.addButtonTarget : this.linksTarget
    toggle.hidden = this.hasMaxValue && this.#visibleItems().length >= this.maxValue
  }

  #toggleRemoveButtons () {
    if (!this.minValue) return

    const atMin = this.#visibleItems().length <= this.minValue
    this.#visibleItems().forEach((item) => {
      item.querySelectorAll('[data-action*="removeAssociation"]').forEach((button) => { button.hidden = atMin })
    })
  }

  #insertedItem () {
    const links = this.linksTarget
    return {
      beforebegin: links.previousElementSibling,
      afterend: links.nextElementSibling,
      afterbegin: links.firstElementChild,
      beforeend: links.lastElementChild
    }[this.insertPositionValue]
  }
}

stimulus.register('nested-form', NestedFormController)
