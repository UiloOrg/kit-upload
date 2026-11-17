<script setup lang="ts">
import { ref } from 'vue';

import { UUpload, type UploadFile } from '@uilo/kit-upload';

const files = ref<UploadFile[]>([
  { uid: '1', name: 'quarterly-report.pdf', size: 1024 * 512, type: 'application/pdf' },
  { uid: '2', name: 'cover.png', size: 1024 * 128, type: 'image/png' },
]);
</script>

<template>
  <div class="demo-upload">
    <UUpload v-model:file-list="files" accept=".png,.pdf" multiple>
      <template #tip>The list is pre-filled and can be extended or trimmed.</template>
    </UUpload>
  </div>
</template>

<style scoped>
.demo-upload {
  width: 360px;
}
</style>
