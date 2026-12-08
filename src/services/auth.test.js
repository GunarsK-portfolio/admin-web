import { describe, it, expect, vi, beforeEach } from 'vitest'
import authService from './auth'

vi.mock('./authApi', () => ({
  authApi: {
    post: vi.fn(),
  },
}))

import { authApi } from './authApi'

describe('auth service', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('login', () => {
    it('posts the identifier and password auth-service expects', async () => {
      authApi.post.mockResolvedValue({ data: {} })

      await authService.login('admin', 'secret')

      expect(authApi.post).toHaveBeenCalledWith('/login', {
        identifier: 'admin',
        password: 'secret',
      })
    })
  })
})
