<script setup lang="ts">
import { ref } from 'vue';

import { UUpload, type UploadExceedReason, type UploadFile } from '@uilo/kit-upload';

const controlled = ref<UploadFile[]>([]);
const selectLog = ref('');
const changeLog = ref('');
const exceedLog = ref('');
const removeLog = ref('');
const previewLog = ref('');

const disabledFiles = ref<UploadFile[]>([]);
const disabledChangeLog = ref('');
const disabledExceedLog = ref('');

const uncontrolledSelectLog = ref('');
const uncontrolledChangeLog = ref('');

const append = (previous: string, entry: string): string =>
  previous ? `${previous};${entry}` : entry;
const names = (files: readonly (File | UploadFile)[]): string =>
  files.map((file) => file.name).join('|');

const onSelect = (files: File[]): void => {
  selectLog.value = append(selectLog.value, `select:${names(files)}`);
};
const onChange = (files: UploadFile[]): void => {
  changeLog.value = append(changeLog.value, `change:${names(files)}`);
};
const onExceed = (reason: UploadExceedReason, files: File[]): void => {
  exceedLog.value = append(exceedLog.value, `${reason}:${names(files)}`);
};
const onRemove = (file: UploadFile, index: number): void => {
  removeLog.value = append(removeLog.value, `remove:${file.name}@${index}`);
};
const onPreview = (file: UploadFile, index: number): void => {
  previewLog.value = append(previewLog.value, `preview:${file.name}@${index}`);
};

const onDisabledChange = (files: UploadFile[]): void => {
  disabledChangeLog.value = append(disabledChangeLog.value, `change:${names(files)}`);
};
const onDisabledExceed = (reason: UploadExceedReason, files: File[]): void => {
  disabledExceedLog.value = append(disabledExceedLog.value, `${reason}:${names(files)}`);
};

const onUncontrolledSelect = (files: File[]): void => {
  uncontrolledSelectLog.value = append(uncontrolledSelectLog.value, `select:${names(files)}`);
};
const onUncontrolledChange = (files: UploadFile[]): void => {
  uncontrolledChangeLog.value = append(uncontrolledChangeLog.value, `change:${names(files)}`);
};

const appendControlled = (): void => {
  controlled.value = [
    ...controlled.value,
    { uid: 'external', name: 'external.json', size: 2048, type: 'application/json' },
  ];
};
const clearControlled = (): void => {
  controlled.value = [];
};
</script>

<template>
  <div id="coverage-controlled" class="coverage-upload">
    <UUpload
      id="controlled-upload"
      v-model:file-list="controlled"
      drag
      multiple
      accept="image/*, .pdf , ,application/json"
      :max-size="1024"
      :max-count="3"
      @select="onSelect"
      @change="onChange"
      @exceed="onExceed"
      @remove="onRemove"
      @preview="onPreview"
    >
      <template #tip>覆盖类型、大小、数量与事件</template>
    </UUpload>
    <p class="coverage-select">{{ selectLog }}</p>
    <p class="coverage-change">{{ changeLog }}</p>
    <p class="coverage-exceed">{{ exceedLog }}</p>
    <p class="coverage-remove">{{ removeLog }}</p>
    <p class="coverage-preview">{{ previewLog }}</p>
    <button id="controlled-append" type="button" @click="appendControlled">追加受控文件</button>
    <button id="controlled-clear" type="button" @click="clearControlled">清空受控文件</button>
  </div>
  <div id="coverage-disabled" class="coverage-upload">
    <UUpload
      id="disabled-upload"
      v-model:file-list="disabledFiles"
      disabled
      drag
      accept="image/*"
      :max-size="1024"
      @change="onDisabledChange"
      @exceed="onDisabledExceed"
    />
    <p class="coverage-disabled-change">{{ disabledChangeLog }}</p>
    <p class="coverage-disabled-exceed">{{ disabledExceedLog }}</p>
  </div>
  <div id="coverage-uncontrolled" class="coverage-upload">
    <UUpload
      id="uncontrolled-upload"
      drag
      multiple
      @select="onUncontrolledSelect"
      @change="onUncontrolledChange"
    >
      <template #tip>非受控列表</template>
    </UUpload>
    <p class="coverage-uncontrolled-select">{{ uncontrolledSelectLog }}</p>
    <p class="coverage-uncontrolled-change">{{ uncontrolledChangeLog }}</p>
  </div>
</template>

<style scoped>
.coverage-upload {
  width: min(100%, var(--uilo-size-360));
}
</style>
