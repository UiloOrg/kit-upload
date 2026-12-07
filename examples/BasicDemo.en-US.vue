<script setup lang="ts">
import { ref } from 'vue';

import { UUpload, type UploadFile } from '@uilo/kit-upload';

const files = ref<UploadFile[]>([]);
const messages = ref<string[]>([]);

const onExceed = (reason: string): void => {
  messages.value.push(`Rejected: ${reason}`);
};
</script>

<template>
  <div class="demo-upload">
    <UUpload
      v-model:file-list="files"
      accept=".png,.jpg,.pdf"
      :max-size="1024 * 1024 * 2"
      :max-count="3"
      multiple
      @exceed="onExceed"
    >
      <template #tip>PNG/JPG/PDF up to 2 MB each, 3 files at most.</template>
    </UUpload>
    <p v-if="messages.length" class="demo-message">{{ messages.join('; ') }}</p>
  </div>
</template>

<style scoped>
.demo-upload {
  display: flex;
  flex-direction: column;
  gap: var(--uilo-space-2);
  width: min(100%, var(--uilo-size-360));
}

.demo-message {
  margin: 0;
  color: var(--uilo-color-state-danger);
  font-size: var(--uilo-font-size-12);
}
</style>
