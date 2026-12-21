<template>
  <!-- No accept list: Naive UI drops an unaccepted dragged file before the check, without a message -->
  <n-upload :on-before-upload="validate" :show-file-list="false">
    <n-upload-dragger>
      <div class="upload-icon">
        <n-icon size="48" :depth="3">
          <CloudUploadOutline />
        </n-icon>
      </div>
      <n-text class="upload-text">{{ text }}</n-text>
      <n-text class="upload-hint">{{ hint }}</n-text>
    </n-upload-dragger>
  </n-upload>
</template>

<script setup>
import { computed } from 'vue'
import { NUpload, NUploadDragger, NIcon, NText, useMessage } from 'naive-ui'
import { CloudUploadOutline } from '@vicons/ionicons5'
import { FILE_VALIDATION, createFileValidator, formatFileSize } from '../../utils/fileHelpers'

// An image drop area that checks each file against the image rules; other attributes go to n-upload
const props = defineProps({
  text: {
    type: String,
    required: true,
  },
  note: {
    type: String,
    default: '',
  },
})

const { typeLabel, maxSize } = FILE_VALIDATION.IMAGE
const validate = createFileValidator(FILE_VALIDATION.IMAGE, useMessage())

const hint = computed(() =>
  [`Supported formats: ${typeLabel} (Max ${formatFileSize(maxSize)})`, props.note]
    .filter(Boolean)
    .join('. ')
)
</script>

<style scoped>
.upload-icon {
  margin-bottom: 12px;
}

.upload-text {
  display: block;
  font-size: 16px;
}

.upload-hint {
  display: block;
  margin-top: 8px;
  font-size: 12px;
}
</style>
