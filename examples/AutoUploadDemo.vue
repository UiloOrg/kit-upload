<script setup lang="ts">
import { ref } from 'vue';

import { UUpload, type UploadFile } from '@uilo/kit-upload';

const files = ref<UploadFile[]>([]);
const uploaded = ref('');
const previewed = ref('');

const onUpload = (selected: File[]): void => {
  uploaded.value = `已触发上传：${selected.map((file) => file.name).join('、')}`;
};

const onPreview = (file: UploadFile): void => {
  previewed.value = `预览：${file.name}`;
};
</script>

<template>
  <div class="demo">
    <UUpload v-model:file-list="files" auto-upload multiple @upload="onUpload" @preview="onPreview">
      <template #tip>autoUpload 只触发 upload 事件，请求仍由调用方处理。</template>
    </UUpload>
    <p class="demo-hint">{{ uploaded || '尚未触发 upload' }}</p>
    <p class="demo-hint">{{ previewed || '点击文件名触发 preview' }}</p>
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
