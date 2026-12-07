<script setup lang="ts">
import { ref } from 'vue';

import { UUpload, type UploadFile } from '@uilo/kit-upload';

const files = ref<UploadFile[]>([]);
</script>

<template>
  <div class="demo-upload">
    <UUpload v-model:file-list="files" drag multiple>
      <template #tip>Drop files into the area above to add them to the list.</template>
    </UUpload>
  </div>
</template>

<style scoped>
.demo-upload {
  width: min(100%, var(--uilo-size-360));
}
</style>
