<template>
  <div class="page">
    <n-space vertical size="large" class="page-container-narrow">
      <BackButton />

      <n-page-header
        title="Profile Management"
        subtitle="Manage your personal information and portfolio details"
      />

      <n-spin :show="loading" aria-label="Loading profile data">
        <n-form ref="formRef" :model="formData" :rules="rules">
          <n-card title="Basic Information" class="profile-card">
            <n-form-item label="Full Name" path="name">
              <n-input
                v-model:value="formData.name"
                placeholder="Enter your full name"
                :disabled="saving || !canEdit(Resource.PROFILE)"
              />
            </n-form-item>

            <n-form-item label="Professional Title" path="title">
              <n-input
                v-model:value="formData.title"
                placeholder="e.g., Senior Software Engineer"
                :disabled="saving || !canEdit(Resource.PROFILE)"
              />
            </n-form-item>

            <n-form-item label="Specialty" path="specialty">
              <n-input
                v-model:value="formData.specialty"
                placeholder="e.g., Backend services and cloud infrastructure"
                maxlength="200"
                :disabled="saving || !canEdit(Resource.PROFILE)"
              />
            </n-form-item>

            <n-form-item label="Interests" path="interests">
              <n-input
                v-model:value="formData.interests"
                placeholder="e.g., Miniature painting, tabletop games"
                maxlength="200"
                :disabled="saving || !canEdit(Resource.PROFILE)"
              />
            </n-form-item>

            <n-form-item label="Bio" path="bio">
              <n-input
                v-model:value="formData.bio"
                type="textarea"
                placeholder="A few paragraphs about yourself"
                :autosize="{ minRows: 6, maxRows: 16 }"
                :disabled="saving || !canEdit(Resource.PROFILE)"
              />
            </n-form-item>
          </n-card>

          <n-card title="Contact Information" class="profile-card">
            <n-form-item label="Email" path="email">
              <n-input
                v-model:value="formData.email"
                placeholder="contact@example.com"
                :disabled="saving || !canEdit(Resource.PROFILE)"
              />
            </n-form-item>

            <n-form-item label="Phone" path="phone">
              <n-input
                v-model:value="formData.phone"
                placeholder="+1 (555) 123-4567"
                :disabled="saving || !canEdit(Resource.PROFILE)"
              />
            </n-form-item>

            <n-form-item label="Location" path="location">
              <n-input
                v-model:value="formData.location"
                placeholder="City, Country"
                :disabled="saving || !canEdit(Resource.PROFILE)"
              />
            </n-form-item>

            <n-form-item label="GitHub URL" path="github">
              <n-input
                v-model:value="formData.github"
                placeholder="https://github.com/username"
                :disabled="saving || !canEdit(Resource.PROFILE)"
              />
            </n-form-item>

            <n-form-item label="LinkedIn URL" path="linkedin">
              <n-input
                v-model:value="formData.linkedin"
                placeholder="https://linkedin.com/in/username"
                :disabled="saving || !canEdit(Resource.PROFILE)"
              />
            </n-form-item>
          </n-card>

          <n-card title="Avatar" class="profile-card">
            <n-space vertical>
              <ImageFile
                v-if="formData.avatarFile"
                :file="formData.avatarFile"
                :removable="canEdit(Resource.PROFILE)"
                :removing="deletingAvatar"
                remove-label="Remove Avatar"
                @remove="handleDeleteAvatar"
              >
                <n-avatar :size="120" :src="addSourceToFileUrl(formData.avatarFile.url)" round>
                  <template #fallback>
                    {{ formData.name?.charAt(0)?.toUpperCase() || 'U' }}
                  </template>
                </n-avatar>
              </ImageFile>
              <ImageUpload
                v-if="canEdit(Resource.PROFILE)"
                v-model:file-list="avatarFileList"
                :custom-request="handleAvatarSelect"
                :max="1"
                :disabled="uploadingAvatar"
                :text="
                  formData.avatarFile
                    ? 'Click or drag to replace avatar'
                    : 'Click or drag avatar image to this area to upload'
                "
              />
            </n-space>
          </n-card>

          <n-space v-if="canEdit(Resource.PROFILE)">
            <n-button type="primary" :loading="saving" @click="handleSave">
              <template #icon>
                <n-icon><SaveOutline /></n-icon>
              </template>
              Save Changes
            </n-button>
            <n-button :disabled="saving || loading" @click="loadProfile">Reset</n-button>
          </n-space>
        </n-form>
      </n-spin>
    </n-space>

    <ImageCropperModal
      v-model:show="showCropperModal"
      :image-src="selectedImageSrc"
      title="Crop Avatar"
      confirm-text="Upload Avatar"
      :circular="true"
      :aspect-ratio="1"
      @crop="handleAvatarCrop"
      @cancel="handleCropperCancel"
    />
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import {
  NSpace,
  NPageHeader,
  NButton,
  NIcon,
  NCard,
  NForm,
  NFormItem,
  NInput,
  NSpin,
  NAvatar,
} from 'naive-ui'
import { SaveOutline } from '@vicons/ionicons5'
import BackButton from '../components/shared/BackButton.vue'
import ImageFile from '../components/shared/ImageFile.vue'
import ImageUpload from '../components/shared/ImageUpload.vue'
import { useViewServices } from '../composables/useViewServices'
import { usePermissions } from '../composables/usePermissions'
import profileService from '../services/profile'
import filesService from '../services/files'
import { logger } from '../utils/logger'
import { required, email, url, validateForm } from '../utils/validation'
import { createDataLoader } from '../utils/crudHelpers'
import { addSourceToFileUrl } from '../utils/fileUrl'
import ImageCropperModal from '../components/shared/ImageCropperModal.vue'

const { message } = useViewServices()
const { canEdit, Resource } = usePermissions()
const formRef = ref(null)

const loading = ref(false)
const saving = ref(false)
const uploadingAvatar = ref(false)
const deletingAvatar = ref(false)

const showCropperModal = ref(false)
const selectedImageSrc = ref('')
const avatarFileList = ref([])

const formData = ref({
  id: null,
  name: '',
  title: '',
  bio: '',
  specialty: '',
  interests: '',
  email: '',
  phone: '',
  location: '',
  github: '',
  linkedin: '',
  avatarFileId: null,
  avatarFile: null,
})

const rules = {
  name: [required('Full name')],
  email: [email()],
  github: [url()],
  linkedin: [url()],
}

const loadProfile = createDataLoader({
  loading,
  data: formData,
  service: profileService.getProfile,
  entityName: 'profile',
  message,
  transform: (data) => ({
    id: data.id,
    name: data.name || '',
    title: data.title || '',
    bio: data.bio || '',
    specialty: data.specialty || '',
    interests: data.interests || '',
    email: data.email || '',
    phone: data.phone || '',
    location: data.location || '',
    github: data.github || '',
    linkedin: data.linkedin || '',
    avatarFileId: data.avatarFileId || null,
    avatarFile: data.avatarFile || null,
  }),
})

async function handleSave() {
  if (!canEdit(Resource.PROFILE)) {
    message.error('You do not have permission to edit the profile')
    return
  }
  if (!(await validateForm(formRef))) return

  saving.value = true
  try {
    await profileService.updateProfile(formData.value)
    message.success('Profile updated successfully')
  } catch (error) {
    logger.error('Failed to update profile', {
      error: error.message,
      status: error.response?.status,
    })
    message.error(error.response?.data?.error || 'Failed to update profile')
  } finally {
    saving.value = false
  }
}

async function handleDeleteAvatar() {
  if (!canEdit(Resource.PROFILE)) {
    message.error('You do not have permission to delete the avatar')
    return
  }
  deletingAvatar.value = true
  try {
    await profileService.deleteProfileAvatar()
    formData.value.avatarFileId = null
    formData.value.avatarFile = null
    message.success('Avatar removed successfully')
  } catch (error) {
    logger.error('Failed to delete avatar', {
      error: error.message,
      status: error.response?.status,
    })
    message.error(error.response?.data?.error || 'Failed to remove avatar')
  } finally {
    deletingAvatar.value = false
  }
}

async function handleAvatarSelect({ file }) {
  // Read the file and show cropper modal
  const reader = new window.FileReader()
  reader.onload = (e) => {
    selectedImageSrc.value = e.target.result
    showCropperModal.value = true
  }
  reader.readAsDataURL(file.file)
  return { file }
}

async function handleAvatarCrop(croppedBlob) {
  uploadingAvatar.value = true
  showCropperModal.value = false

  try {
    // Create a File object from the blob
    const croppedFile = new window.File([croppedBlob], 'avatar.jpg', { type: 'image/jpeg' })

    const uploadResponse = await filesService.uploadFile(croppedFile, 'portfolio-image')
    const fileId = uploadResponse.data.id

    await profileService.updateProfileAvatar(fileId)

    logger.info('Avatar uploaded successfully', { fileId })
    message.success('Avatar uploaded successfully')

    // Reload profile to get the updated file object with URL
    await loadProfile()
  } catch (error) {
    logger.error('Failed to upload avatar', {
      error: error.message,
      status: error.response?.status,
    })
    message.error(error.response?.data?.error || 'Failed to upload avatar')
  } finally {
    uploadingAvatar.value = false
    selectedImageSrc.value = ''
    avatarFileList.value = []
  }
}

function handleCropperCancel() {
  selectedImageSrc.value = ''
  avatarFileList.value = []
}

onMounted(() => {
  loadProfile()
})
</script>

<style scoped>
.profile-card {
  margin-bottom: 24px;
  transition:
    transform 0.2s ease,
    box-shadow 0.2s ease;
}

.profile-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
}

html.dark .profile-card:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
}

/* Accessibility - Reduced Motion */
@media (prefers-reduced-motion: reduce) {
  .profile-card {
    transition: none;
  }

  .profile-card:hover {
    transform: none;
  }
}
</style>
