<template>
  <n-space vertical align="center">
    <slot />
    <n-text class="file-info"> {{ file.fileName }} ({{ formatFileSize(file.fileSize) }}) </n-text>
    <n-button
      v-if="removable"
      type="error"
      size="small"
      :loading="removing"
      @click="$emit('remove')"
    >
      <template #icon>
        <n-icon><TrashOutline /></n-icon>
      </template>
      {{ removeLabel }}
    </n-button>
  </n-space>
</template>

<script setup>
import { NSpace, NText, NButton, NIcon } from 'naive-ui'
import { TrashOutline } from '@vicons/ionicons5'
import { formatFileSize } from '../../utils/fileHelpers'

// An uploaded image: its preview in the slot, its name and size, and a remove button
defineProps({
  file: {
    type: Object,
    required: true,
  },
  removable: {
    type: Boolean,
    default: false,
  },
  removing: {
    type: Boolean,
    default: false,
  },
  removeLabel: {
    type: String,
    default: 'Remove Image',
  },
})

defineEmits(['remove'])
</script>

<style scoped>
.file-info {
  font-size: 12px;
}
</style>
