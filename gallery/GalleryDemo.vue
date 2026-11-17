<script setup lang="ts">
import { ref } from 'vue';

import { UUpload, type UploadFile } from '@uilo/kit-upload';

const files = ref<UploadFile[]>([
  { uid: '1', name: '季度报告.pdf', size: 1024 * 512, type: 'application/pdf' },
  { uid: '2', name: '封面.png', size: 1024 * 128, type: 'image/png' },
]);
</script>

<template>
  <div class="demo-upload">
    <UUpload v-model:file-list="files" accept=".png,.pdf" multiple>
      <template #tip>列表为预置文件，可继续选择或移除。</template>
    </UUpload>
  </div>
</template>

<style scoped>
.demo-upload {
  width: 360px;
}
</style>
