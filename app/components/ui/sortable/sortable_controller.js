import { Controller } from '@hotwired/stimulus'
import { post } from '@rails/request.js'
import Sortable from 'sortablejs'
import { stimulus } from '~/init'

// Drag & drop reordering on SortableJS, the same way Safari's drag controller does it.
//
// With a `url` the new order is saved right away: the list sends `id` and `position` and puts the
// item back if the server refuses. Without one, `position` inputs inside the items are renumbered
// for the surrounding form. Either way `sortable:end` is dispatched after every move.
export default class SortableController extends Controller {
  static targets = ['item', 'position']
  static values = { url: String, group: String }

  // A page can hold many lists, and each SortableJS instance carries its own pointer listeners:
  // the list is made sortable when the pointer first reaches it, which is ahead of any drag.
  // Lists in a group are made sortable right away: a native drag fires no pointer events, and a
  // list made sortable in the middle of a drag from another list does not take the drop.
  connect () {
    if (this.groupValue) {
      this.#create()
    } else {
      this.element.addEventListener('pointerover', this.#create, { once: true })
    }
  }

  disconnect () {
    this.element.removeEventListener('pointerover', this.#create)
    this.sortable?.destroy()
    this.sortable = null
  }

  #create = () => {
    this.sortable = Sortable.create(this.element, {
      draggable: '.sortable__item',
      // With a handle in the list only the handle starts a drag, so inputs and buttons keep working
      handle: this.element.querySelector('.sortable__handle') ? '.sortable__handle' : undefined,
      group: this.groupValue || undefined,
      animation: 150,
      fallbackTolerance: 5,
      // Safari's native drag and drop is unreliable, so it gets SortableJS's own fallback drag
      forceFallback: this.#isSafari(),
      ghostClass: 'sortable__item-ghost',
      chosenClass: 'sortable__item-chosen',
      fallbackClass: 'sortable__item-fallback',
      onChoose: () => this.#preventTextSelection(true),
      onUnchoose: () => this.#preventTextSelection(false),
      // A move between lists is handled once, by the list it lands in
      onEnd: (event) => { if (event.from === event.to) this.#moved(event) },
      onAdd: (event) => this.#moved(event),
      onRemove: () => this.#renumber()
    })
  }

  #moved (event) {
    this.#renumber()
    this.dispatch('end', { detail: { item: event.item, position: event.newDraggableIndex, from: event.from, to: event.to } })

    if (this.urlValue) this.#persist(event)
  }

  // A drop the server did not take is put back, so the list never shows an order that was not
  // saved. The list stays locked until the answer arrives: a second drop would be measured against
  // an order the first may yet undo.
  //
  // request.js renders a stream only for a success or a 422, so an error the server explained in
  // a stream is rendered here.
  async #persist (event) {
    const body = new FormData()
    body.append('id', event.item.dataset.id)
    body.append('position', event.newDraggableIndex)

    this.sortable.option('disabled', true)
    const response = await post(this.urlValue, { body, responseKind: 'turbo-stream' }).catch(() => null)
    this.sortable?.option('disabled', false)
    if (response?.ok) return

    this.#revert(event)
    if (response?.isTurboStream && !response.unprocessableEntity) await response.renderTurboStream()
  }

  // Taken out first, so `oldIndex` counts the list it was dragged from.
  #revert ({ item, from, oldIndex }) {
    item.remove()
    from.insertBefore(item, from.children[oldIndex] ?? null)
    this.#renumber()
  }

  // Position inputs count from 1, in the order the items now stand. Hidden items are skipped: a row
  // Nested Form removed stays in the list, hidden, until the form is saved.
  #renumber () {
    this.itemTargets.filter((item) => !item.hidden && item.style.display !== 'none').forEach((item, index) => {
      this.positionTargets
        .filter((input) => item.contains(input))
        .forEach((input) => { input.value = index + 1 })
    })
  }

  // The fallback drag runs on plain pointer events, and Safari starts selecting text across the
  // page as soon as the pointer moves with the button down.
  #preventTextSelection (prevent) {
    const style = document.documentElement.style
    style.userSelect = style.webkitUserSelect = prevent ? 'none' : ''
    if (prevent) window.getSelection()?.removeAllRanges()
  }

  #isSafari () {
    return navigator.userAgent.includes('Safari') && !navigator.userAgent.includes('Chrome')
  }
}

stimulus.register('sortable', SortableController)
