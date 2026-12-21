import { describe, it, expect } from 'vitest'
import { shallowMount } from '@vue/test-utils'
import { NButton } from 'naive-ui'
import ImageFile from './ImageFile.vue'

describe('ImageFile', () => {
  const createWrapper = (props = {}) =>
    shallowMount(ImageFile, {
      props: { file: { fileName: 'cover.webp', fileSize: 1536 }, ...props },
      slots: { default: '<img class="preview" />' },
      global: { renderStubDefaultSlot: true },
    })

  it('shows the preview, the file name and its size', () => {
    const wrapper = createWrapper()
    expect(wrapper.find('.preview').exists()).toBe(true)
    expect(wrapper.text()).toContain('cover.webp (1.5 KB)')
  })

  it('offers Remove only when the file can be removed', async () => {
    expect(createWrapper().findComponent(NButton).exists()).toBe(false)

    const wrapper = createWrapper({ removable: true, removeLabel: 'Remove Avatar' })
    const button = wrapper.findComponent(NButton)
    expect(button.text()).toContain('Remove Avatar')
    await button.vm.$emit('click')
    expect(wrapper.emitted('remove')).toHaveLength(1)
  })
})
