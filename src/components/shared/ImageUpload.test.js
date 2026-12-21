import { describe, it, expect, vi } from 'vitest'
import { shallowMount } from '@vue/test-utils'
import { NUpload } from 'naive-ui'
import ImageUpload from './ImageUpload.vue'

const message = { error: vi.fn() }

vi.mock('naive-ui', async () => ({
  ...(await vi.importActual('naive-ui')),
  useMessage: () => message,
}))

describe('ImageUpload', () => {
  const createWrapper = (options = {}) =>
    shallowMount(ImageUpload, {
      props: { text: 'Drop an image' },
      global: { renderStubDefaultSlot: true },
      ...options,
    })

  it('shows the text, the image formats with the size limit, and a note', () => {
    const wrapper = createWrapper({
      props: { text: 'Drop an image', note: 'Image will be cropped to 2:1 ratio.' },
    })
    expect(wrapper.text()).toContain('Drop an image')
    expect(wrapper.text()).toContain(
      'Supported formats: JPEG, PNG, GIF, WebP (Max 10 MB). Image will be cropped to 2:1 ratio.'
    )
  })

  it('leaves every file, dropped or picked, to the image check, which refuses another type', () => {
    const upload = createWrapper().findComponent(NUpload)
    expect(upload.props('accept')).toBeUndefined()

    const pdf = { file: { file: { type: 'application/pdf', size: 1 } } }
    expect(upload.props('onBeforeUpload')(pdf)).toBe(false)
    expect(message.error).toHaveBeenCalled()
  })

  it('passes other attributes to the upload', () => {
    const upload = createWrapper({ attrs: { max: 1, disabled: true } }).findComponent(NUpload)
    expect(upload.props('max')).toBe(1)
    expect(upload.props('disabled')).toBe(true)
  })
})
