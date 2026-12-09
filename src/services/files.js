import { filesApi } from './filesApi'
import { validateRequired } from '../utils/validation'
import { env } from '../config/env'
import { convertToWebP, blobToWebPFile } from '../utils/fileHelpers'

/**
 * Validates that environment configuration is available
 */
function validateEnvironment() {
  if (!env.filesApiUrl) {
    throw new Error('VITE_FILES_API_URL is not configured. Check your .env file.')
  }
}

/**
 * Converts backend's file URL to the same-origin files-api path
 * @param {string} relativeUrl - Backend URL like /api/v1/files/portfolio-image/uuid.jpg
 * @returns {string} Same-origin path like /files-api/v1/files/portfolio-image/uuid.jpg
 */
function transformFileUrl(relativeUrl) {
  if (!relativeUrl || !relativeUrl.startsWith('/api/v1/files/')) {
    return relativeUrl
  }

  validateEnvironment()

  // Extract the file path after /api/v1/
  // Input: /api/v1/files/portfolio-image/uuid.jpg
  // Output: files/portfolio-image/uuid.jpg
  const filePath = relativeUrl.replace('/api/v1/', '')

  // env.filesApiUrl is the same-origin base, e.g. /files-api/v1
  const baseUrl = env.filesApiUrl.endsWith('/') ? env.filesApiUrl.slice(0, -1) : env.filesApiUrl
  return `${baseUrl}/${filePath}`
}

export default {
  async uploadFile(file, fileType = 'portfolio-image') {
    let fileToUpload = file

    // Convert images to WebP for better compression (except documents)
    if (fileType !== 'document' && file.type?.startsWith('image/')) {
      try {
        const webpBlob = await convertToWebP(file, { quality: 0.85 })
        fileToUpload = blobToWebPFile(webpBlob, file.name)
      } catch (error) {
        console.warn('WebP conversion failed, uploading original file:', error)
        // Fall back to original file
      }
    }

    const formData = new window.FormData()
    formData.append('file', fileToUpload)
    formData.append('fileType', fileType)

    const response = await filesApi.post('/files', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })

    // Transform backend's file URL to the same-origin files-api path
    if (response.data?.url) {
      response.data.fileUrl = transformFileUrl(response.data.url)
    }

    return response
  },

  async deleteFile(fileId) {
    validateRequired(fileId, 'File ID')
    return filesApi.delete(`/files/${encodeURIComponent(fileId)}`)
  },
}
