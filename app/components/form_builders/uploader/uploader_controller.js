import { Controller } from '@hotwired/stimulus'
import Uppy from '@uppy/core'
import DropTarget from '@uppy/drop-target'
import { stimulus } from '~/init'
import { formatBytes, fileIcon } from '~/utils/file'

const DRAG_CLASS = 'uploader-dragover'

export default class UploaderController extends Controller {
  static targets = ['input', 'files', 'template', 'error', 'uploads']

  static values = {
    multiple: { type: Boolean, default: false },
    disabled: { type: Boolean, default: false },
    maxFileSize: Number,
    maxFiles: Number,
    allowedFileTypes: Array,
    s3Endpoint: String,
    name: String
  }

  #previews = new Map()
  #dragDepth = 0
  #s3Ready = null
  #form = null
  #submitBlocked = false
  #adopting = false

  connect () {
    this.uppy = new Uppy({ autoProceed: false, restrictions: this.#restrictions() })
      .on('files-added', this.#handleFilesAdded)
      .on('file-removed', this.#handleFileRemoved)
      .on('restriction-failed', this.#handleRestrictionFailed)

    if (this.disabledValue) return

    if (this.s3EndpointValue) this.#connectS3()

    this.uppy.use(DropTarget, { target: this.element, onDrop: this.#handleDrop })
    this.element.addEventListener('dragenter', this.#handleDragEnter)
    this.element.addEventListener('dragleave', this.#handleDragLeave)
    document.addEventListener('turbo:morph', this.#handleMorph)

    this.#adoptSelectedFiles()
  }

  disconnect () {
    this.#form?.removeEventListener('submit', this.#handleSubmit)
    this.element.removeEventListener('dragenter', this.#handleDragEnter)
    this.element.removeEventListener('dragleave', this.#handleDragLeave)
    document.removeEventListener('turbo:morph', this.#handleMorph)
    this.#previews.forEach((url) => URL.revokeObjectURL(url))
    this.#previews.clear()

    this.uppy.off('file-removed', this.#handleFileRemoved)
    this.uppy.destroy()
  }

  browse () {
    if (this.disabledValue) return

    this.inputTarget.click()
  }

  select () {
    const files = Array.from(this.inputTarget.files || [])
    if (files.length === 0) return

    // Cleared before handing over to Uppy, never after: restriction failures are
    // reported during the add, so clearing afterwards would erase them.
    this.#clearError()

    try {
      this.uppy.addFiles(files.map((file) => ({ name: file.name, type: file.type, data: file, source: 'input' })))
    } catch (error) {
      this.#showError(error.message)
    }

    this.#syncInput()
  }

  remove ({ params: { id } }) {
    this.uppy.removeFile(id)
  }

  retry ({ params: { id } }) {
    this.#clearError()
    this.uppy.retryUpload(id)
  }

  // The S3 plugin is loaded on demand, so fields without an endpoint never pay for it.
  #connectS3 () {
    this.#s3Ready = import('@uppy/aws-s3').then(({ default: AwsS3 }) => {
      this.uppy.use(AwsS3, { companionEndpoint: this.s3EndpointValue })
    })

    this.uppy
      .on('upload-progress', this.#handleUploadProgress)
      .on('upload-success', this.#handleUploadSuccess)
      .on('upload-error', this.#handleUploadError)

    this.#form = this.element.closest('form')
    this.#form?.addEventListener('submit', this.#handleSubmit)
  }

  async #upload () {
    try {
      await this.#s3Ready
      await this.uppy.upload()
    } catch (error) {
      this.#showError(error.message)
    }
  }

  #restrictions () {
    return {
      maxFileSize: this.maxFileSizeValue || null,
      maxNumberOfFiles: this.multipleValue ? this.maxFilesValue || null : null,
      allowedFileTypes: this.allowedFileTypesValue.length > 0 ? this.allowedFileTypesValue : null
    }
  }

  #handleFilesAdded = (files) => {
    if (!this.#adopting) this.dispatch('added', { detail: { files } })
    if (!this.multipleValue) this.#keepOnly(files[files.length - 1])

    this.#render()
    this.#syncInput()

    if (this.#s3Ready) this.#upload()
  }

  #handleFileRemoved = (file) => {
    this.#revokePreview(file.id)
    this.#render()
    this.#syncInput()
    this.#releaseSubmit()
    this.dispatch('removed', { detail: { file } })
  }

  #handleRestrictionFailed = (file, error) => {
    const named = file && !error.message.includes(file.name)

    this.#showError(named ? `${file.name}: ${error.message}` : error.message)
    this.#syncInput()
    this.dispatch('rejected', { detail: { file, error } })
  }

  #handleUploadProgress = (file) => {
    this.#refreshRow(file.id)
  }

  #handleUploadSuccess = (file, response) => {
    this.#refreshRow(file.id)
    this.#syncUploads()
    this.#releaseSubmit()
    this.dispatch('uploaded', { detail: { file, response } })
  }

  #handleUploadError = (file, error) => {
    this.#refreshRow(file.id)
    this.dispatch('failed', { detail: { file, error } })
  }

  #handleSubmit = (event) => {
    if (this.#uploadsComplete()) return

    event.preventDefault()
    this.#submitBlocked = true
    this.#showError('Wait for the uploads to finish, or remove the files that failed.')
  }

  #releaseSubmit () {
    if (!this.#submitBlocked || !this.#uploadsComplete()) return

    this.#submitBlocked = false
    this.#clearError()
  }

  #uploadsComplete () {
    return this.uppy.getFiles().every(({ progress }) => progress.uploadComplete)
  }

  #adoptSelectedFiles () {
    this.#render()
    this.#syncUploads()

    this.#adopting = true
    this.select()
    this.#adopting = false
  }

  #handleMorph = () => {
    this.#render()
    this.#syncInput()
  }

  #keepOnly (file) {
    const stale = this.uppy.getFiles().filter(({ id }) => id !== file.id).map(({ id }) => id)
    if (stale.length > 0) this.uppy.removeFiles(stale)
  }

  #render () {
    this.filesTarget.replaceChildren(...this.uppy.getFiles().map((file) => this.#buildRow(file)))
  }

  #syncInput () {
    const transfer = new window.DataTransfer()

    this.uppy.getFiles().forEach(({ data }) => {
      if (data instanceof File) transfer.items.add(data)
    })

    this.inputTarget.files = transfer.files
    this.#syncUploads()
  }

  #syncUploads () {
    if (!this.hasUploadsTarget) return

    const keys = this.uppy.getFiles().map(({ response }) => response?.body?.key).filter(Boolean)

    this.uploadsTarget.replaceChildren(...keys.map((key) => {
      const input = document.createElement('input')

      input.type = 'hidden'
      input.name = this.nameValue
      input.value = key

      return input
    }))
  }

  #buildRow (file) {
    const row = this.templateTarget.content.firstElementChild.cloneNode(true)

    row.dataset.fileId = file.id
    row.querySelector('.uploader__file_name').textContent = file.name
    row.querySelector('.uploader__file_icon').classList.add(`icon-${fileIcon(file.type)}`)
    row.querySelectorAll('[data-action]').forEach((button) => { button.dataset.uploaderIdParam = file.id })

    this.#renderPreview(row, file)
    this.#renderStatus(row, file)

    return row
  }

  #refreshRow (id) {
    const file = this.uppy.getFile(id)
    const row = this.filesTarget.querySelector(`[data-file-id="${window.CSS.escape(id)}"]`)

    if (file && row) this.#renderStatus(row, file)
  }

  #renderStatus (row, file) {
    const meta = row.querySelector('.uploader__file_meta')
    const size = formatBytes(file.size)

    if (!this.#s3Ready) {
      meta.textContent = size
      return
    }

    const failed = Boolean(file.error)
    const uploading = !failed && !file.progress.uploadComplete
    const percentage = file.progress.percentage || 0
    const progress = row.querySelector('.uploader__file_progress')

    row.classList.toggle('uploader__file-failed', failed)
    row.querySelector('.uploader__retry').hidden = !failed

    progress.hidden = !uploading
    progress.setAttribute('aria-valuenow', percentage)
    progress.firstElementChild.style.width = `${percentage}%`

    meta.textContent = failed ? file.error : uploading ? `${size} · ${percentage}%` : size
  }

  #renderPreview (row, file) {
    if (!file.type?.startsWith('image/')) return

    const image = row.querySelector('.uploader__file_image')
    const icon = row.querySelector('.uploader__file_icon')

    image.src = this.#previewUrl(file)
    image.hidden = false
    icon.hidden = true

    image.addEventListener('error', () => {
      image.hidden = true
      icon.hidden = false
    }, { once: true })
  }

  #previewUrl (file) {
    if (!this.#previews.has(file.id)) {
      this.#previews.set(file.id, URL.createObjectURL(file.data))
    }

    return this.#previews.get(file.id)
  }

  #revokePreview (id) {
    const url = this.#previews.get(id)
    if (!url) return

    URL.revokeObjectURL(url)
    this.#previews.delete(id)
  }

  #showError (message) {
    this.errorTarget.textContent = message
    this.errorTarget.hidden = false
  }

  #clearError () {
    this.errorTarget.textContent = ''
    this.errorTarget.hidden = true
  }

  #handleDragEnter = (event) => {
    if (!this.#isFileDrag(event)) return
    if (this.#dragDepth === 0) this.#clearError()

    this.#dragDepth += 1
    this.element.classList.add(DRAG_CLASS)
  }

  #handleDragLeave = (event) => {
    if (!this.#isFileDrag(event)) return

    this.#dragDepth = Math.max(0, this.#dragDepth - 1)
    if (this.#dragDepth === 0) this.element.classList.remove(DRAG_CLASS)
  }

  #handleDrop = () => {
    this.#dragDepth = 0
    this.element.classList.remove(DRAG_CLASS)
  }

  #isFileDrag (event) {
    return Array.from(event.dataTransfer?.types || []).includes('Files')
  }
}

stimulus.register('uploader', UploaderController)
