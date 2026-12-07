<script setup lang="ts">
import { ref } from 'vue';

import { UUpload, type UploadFile } from '@uilo/kit-upload';

const files = ref<UploadFile[]>([]);
</script>

<template>
  <div class="demo-upload">
    <UUpload v-model:file-list="files" drag multiple>
      <template #tip>拖拽文件到上方区域即可加入列表。</template>
    </UUpload>
  </div>
</template>

<style scoped>
.demo-upload {
  width: min(100%, var(--uilo-size-360));
}
</style>
