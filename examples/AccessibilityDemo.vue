<script setup lang="ts">
import { ref } from 'vue';

import { UUpload, type UploadFile } from '@uilo/kit-upload';

const files = ref<UploadFile[]>([]);
</script>

<template>
  <div class="demo">
    <label id="resume-label" class="demo-label">简历文件</label>
    <UUpload
      id="resume-upload"
      v-model:file-list="files"
      name="resume"
      accept=".pdf"
      required
      :show-file-list="false"
      aria-labelledby="resume-label"
      aria-describedby="resume-hint"
    >
      <template #tip>仅支持 PDF，选择后不展示文件列表。</template>
    </UUpload>
    <p id="resume-hint" class="demo-hint">已选择 {{ files.length }} 个文件。</p>
  </div>
</template>

<style scoped>
.demo {
  display: grid;
  gap: var(--uilo-space-2);
  width: 360px;
}

.demo-label {
  color: var(--uilo-color-text-primary);
  font-size: var(--uilo-font-size-13);
  font-weight: var(--uilo-font-weight-medium);
}

.demo-hint {
  margin: 0;
  color: var(--uilo-color-text-muted);
  font-size: var(--uilo-font-size-12);
}
</style>
