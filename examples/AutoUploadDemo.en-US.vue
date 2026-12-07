<script setup lang="ts">
import { ref } from 'vue';

import { UUpload, type UploadFile } from '@uilo/kit-upload';

const files = ref<UploadFile[]>([]);
const uploaded = ref('');
const previewed = ref('');

const onUpload = (selected: File[]): void => {
  uploaded.value = `Upload requested: ${selected.map((file) => file.name).join(', ')}`;
};

const onPreview = (file: UploadFile): void => {
  previewed.value = `Preview: ${file.name}`;
};
</script>

<template>
  <div class="demo">
    <UUpload v-model:file-list="files" auto-upload multiple @upload="onUpload" @preview="onPreview">
      <template #tip>
        autoUpload only emits upload; the request is still handled by the caller.
      </template>
    </UUpload>
    <p class="demo-hint">{{ uploaded || 'upload not fired yet' }}</p>
    <p class="demo-hint">{{ previewed || 'Click a file name to fire preview' }}</p>
  </div>
</template>

<style scoped>
.demo {
  display: grid;
  gap: var(--uilo-space-2);
  width: min(100%, var(--uilo-size-360));
}

.demo-hint {
  margin: 0;
  color: var(--uilo-color-text-muted);
  font-size: var(--uilo-font-size-12);
}
</style>
