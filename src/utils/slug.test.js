import { describe, it, expect } from 'vitest'
import { SLUG_MAX_LENGTH, SLUG_PATTERN, slugify } from './slug'

describe('slugify', () => {
  it('builds the seed slugs from their titles', () => {
    expect(slugify('E-Commerce Platform')).toBe('e-commerce-platform')
    expect(slugify('Task Management CLI Tool')).toBe('task-management-cli-tool')
  })

  it('joins every run of other characters with one hyphen and trims the ends', () => {
    expect(slugify('  Vue & Go: a -- Portfolio!  ')).toBe('vue-go-a-portfolio')
  })

  it('drops letters outside a-z', () => {
    expect(slugify('Café Ünïcode')).toBe('caf-n-code')
  })

  it('cuts to the maximum length without a trailing hyphen', () => {
    const slug = slugify(`${'a'.repeat(SLUG_MAX_LENGTH - 1)} b`)
    expect(slug).toBe('a'.repeat(SLUG_MAX_LENGTH - 1))
    expect(slug).toMatch(SLUG_PATTERN)
  })

  it('returns an empty slug for a missing title', () => {
    expect(slugify('')).toBe('')
    expect(slugify(null)).toBe('')
    expect(slugify(undefined)).toBe('')
  })
})
