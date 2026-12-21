import { describe, it, expect, vi } from 'vitest'
import { shallowMount, flushPromises } from '@vue/test-utils'
import PortfolioProjects from './PortfolioProjects.vue'

vi.mock('../composables/useViewServices', () => ({
  useViewServices: () => ({ message: {}, dialog: {} }),
}))

vi.mock('../composables/usePermissions', () => ({
  usePermissions: () => ({
    canRead: () => true,
    canEdit: () => true,
    canDelete: () => true,
    Resource: {},
  }),
}))

vi.mock('../services/portfolioProjects', () => ({
  default: { getAllProjects: vi.fn().mockResolvedValue({ data: [] }), deleteProject: vi.fn() },
}))

vi.mock('../services/skills', () => ({
  default: { getAllSkills: vi.fn().mockResolvedValue({ data: [] }) },
}))

vi.mock('../services/files', () => ({
  default: { uploadFile: vi.fn(), deleteFile: vi.fn() },
}))

// The view calls restoreValidation, which an automatic stub lacks
const formStub = {
  methods: { restoreValidation() {} },
  render() {
    return this.$slots.default?.()
  },
}

const createWrapper = async () => {
  const wrapper = shallowMount(PortfolioProjects, {
    global: {
      stubs: { Form: formStub, FormItem: formStub },
      renderStubDefaultSlot: true,
    },
  })
  await flushPromises()
  return wrapper
}

const setTitle = async (wrapper, title) => {
  wrapper.vm.form.title = title
  await flushPromises()
}

const typeSlug = async (wrapper, slug) => {
  wrapper.findComponent('[placeholder="e.g., portfolio-website"]').vm.$emit('update:value', slug)
  await flushPromises()
}

describe('PortfolioProjects slug', () => {
  it('follows the title of a new project', async () => {
    const wrapper = await createWrapper()
    wrapper.vm.openModal()

    await setTitle(wrapper, 'Portfolio')
    await setTitle(wrapper, 'Portfolio Management System')

    expect(wrapper.vm.form.slug).toBe('portfolio-management-system')
  })

  it('keeps a typed slug when the title later passes through it', async () => {
    const wrapper = await createWrapper()
    wrapper.vm.openModal()

    await setTitle(wrapper, 'Old Title')
    await typeSlug(wrapper, 'portfolio')
    await setTitle(wrapper, 'Portfolio')
    await setTitle(wrapper, 'Portfolio Management System')

    expect(wrapper.vm.form.slug).toBe('portfolio')
  })

  it('follows the title again in the next new project', async () => {
    const wrapper = await createWrapper()
    wrapper.vm.openModal()
    await typeSlug(wrapper, 'portfolio')

    wrapper.vm.closeModal()
    wrapper.vm.openModal()
    await setTitle(wrapper, 'Next Project')

    expect(wrapper.vm.form.slug).toBe('next-project')
  })

  it('never changes for a saved project', async () => {
    const wrapper = await createWrapper()
    wrapper.vm.handleEdit({ id: 1, title: 'Portfolio', slug: 'portfolio' })

    await setTitle(wrapper, 'Portfolio Management System')

    expect(wrapper.vm.form.slug).toBe('portfolio')
  })
})
