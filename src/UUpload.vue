<script setup lang="ts">
import { useUiloConfig } from '@uilo/kit-config';
import { computed, ref, watch } from 'vue';

import type { Emits, Props, Slots, UploadExceedReason, UploadFile } from './upload.types';

const props = withDefaults(defineProps<Props>(), {
  multiple: false,
  disabled: false,
  autoUpload: false,
  drag: false,
});
const emit = defineEmits<Emits>();
defineSlots<Slots>();

const config = useUiloConfig();
const labels = computed(() => config.value.locale.upload);
const inputRef = ref<HTMLInputElement | null>(null);
const innerFiles = ref<UploadFile[]>([...(props.fileList ?? [])]);
const dragging = ref(false);

const files = computed(() => props.fileList ?? innerFiles.value);

watch(
  () => props.fileList,
  (next) => {
    if (next) innerFiles.value = [...next];
  },
  { deep: true },
);

const formatSize = (size?: number): string => {
  if (!size) return '';
  if (size < 1024) return `${size} B`;
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`;
  return `${(size / (1024 * 1024)).toFixed(1)} MB`;
};

const matchesAccept = (file: File): boolean => {
  if (!props.accept) return true;
  const type = file.type.toLowerCase();
  const name = file.name.toLowerCase();
  return props.accept.split(',').some((rule) => {
    const item = rule.trim().toLowerCase();
    if (!item) return false;
    if (item.startsWith('.')) return name.endsWith(item);
    if (item.endsWith('/*')) return type.startsWith(item.slice(0, -1));
    return type === item;
  });
};

const toUploadFile = (file: File, index: number): UploadFile => ({
  uid: `${file.name}-${file.size}-${index}`,
  name: file.name,
  size: file.size,
  type: file.type,
  raw: file,
});

const emitFiles = (): void => {
  emit('change', files.value);
  emit('update:fileList', files.value);
};

const addFiles = (incoming: File[]): void => {
  if (props.disabled || incoming.length === 0) return;
  const rejected: { reason: UploadExceedReason; files: File[] }[] = [];

  const typeOk = incoming.filter((file) => matchesAccept(file));
  const typeRejected = incoming.filter((file) => !matchesAccept(file));
  if (typeRejected.length) rejected.push({ reason: 'type', files: typeRejected });

  const sizeOk = typeOk.filter((file) => !props.maxSize || file.size <= props.maxSize);
  const sizeRejected = typeOk.filter((file) => props.maxSize && file.size > props.maxSize);
  if (sizeRejected.length) rejected.push({ reason: 'size', files: sizeRejected });

  const remaining =
    props.maxCount === undefined ? sizeOk.length : Math.max(0, props.maxCount - files.value.length);
  const accepted = sizeOk.slice(0, remaining);
  const countRejected = sizeOk.slice(remaining);
  if (countRejected.length) rejected.push({ reason: 'count', files: countRejected });

  for (const item of rejected) emit('exceed', item.reason, item.files);
  if (accepted.length === 0) return;

  innerFiles.value = [
    ...innerFiles.value,
    ...accepted.map((file, index) => toUploadFile(file, innerFiles.value.length + index)),
  ];
  emit('select', accepted);
  emitFiles();
};

const open = (): void => {
  if (props.disabled) return;
  inputRef.value?.click();
};

const onInputChange = (event: Event): void => {
  const input = event.target as HTMLInputElement;
  addFiles(Array.from(input.files ?? []));
  input.value = '';
};

const onKeydown = (event: KeyboardEvent): void => {
  if (event.key !== 'Enter' && event.key !== ' ') return;
  event.preventDefault();
  open();
};

const onDragOver = (): void => {
  if (props.disabled || !props.drag) return;
  dragging.value = true;
};

const onDragLeave = (): void => {
  dragging.value = false;
};

const onDrop = (event: DragEvent): void => {
  if (props.disabled || !props.drag) return;
  dragging.value = false;
  addFiles(Array.from(event.dataTransfer?.files ?? []));
};

const removeFile = (index: number): void => {
  const file = files.value[index];
  if (!file) return;
  innerFiles.value = files.value.filter((_, itemIndex) => itemIndex !== index);
  emit('remove', file, index);
  emitFiles();
};
</script>

<template>
  <div class="u-upload" :class="{ 'u-upload--drag': drag, 'is-disabled': disabled }">
    <input
      ref="inputRef"
      class="u-upload__input"
      type="file"
      :accept="accept"
      :multiple="multiple"
      :disabled="disabled"
      @change="onInputChange"
    />
    <div
      v-if="$slots.trigger"
      class="u-upload__custom-trigger"
      :class="{ 'is-dragging': dragging, 'is-disabled': disabled }"
      @click="open"
      @dragover.prevent="onDragOver"
      @dragleave="onDragLeave"
      @drop.prevent="onDrop"
    >
      <slot name="trigger" :open="open" :disabled="disabled" :dragging="dragging" />
    </div>
    <div
      v-else
      class="u-upload__trigger"
      :class="{ 'is-dragging': dragging }"
      role="button"
      :tabindex="disabled ? -1 : 0"
      :aria-disabled="disabled || undefined"
      @click="open"
      @keydown="onKeydown"
      @dragover.prevent="onDragOver"
      @dragleave="onDragLeave"
      @drop.prevent="onDrop"
    >
      <slot>{{ drag ? labels.hint : labels.click }}</slot>
    </div>
    <ul v-if="files.length" class="u-upload__list">
      <li
        v-for="(file, index) in files"
        :key="file.uid ?? `${file.name}-${index}`"
        class="u-upload__item"
      >
        <slot name="file" :file="file" :index="index" :remove="() => removeFile(index)">
          <span class="u-upload__name">{{ file.name }}</span>
          <span v-if="file.size" class="u-upload__size">{{ formatSize(file.size) }}</span>
          <button
            type="button"
            class="u-upload__remove"
            :aria-label="labels.remove"
            @click="removeFile(index)"
          >
            ×
          </button>
        </slot>
      </li>
    </ul>
    <p v-if="$slots.tip" class="u-upload__tip"><slot name="tip" /></p>
  </div>
</template>

<style scoped>
.u-upload {
  display: flex;
  flex-direction: column;
  gap: var(--uilo-space-2);
  font-family: var(--uilo-font-sans);
  font-size: var(--uilo-font-size-13);
  color: var(--uilo-color-text-primary);
}

.u-upload__input {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}

.u-upload__trigger {
  padding: var(--uilo-space-6) var(--uilo-space-4);
  color: var(--uilo-color-text-muted);
  text-align: center;
  cursor: pointer;
  background: var(--uilo-color-bg-subtle);
  border: 1px dashed var(--uilo-color-border-default);
  border-radius: var(--uilo-radius-md);
}

.u-upload__custom-trigger {
  display: inline-flex;
  max-width: 100%;
}

.u-upload__custom-trigger.is-dragging {
  border-radius: var(--uilo-radius-md);
  outline: var(--uilo-focus-ring-width) dashed var(--uilo-color-action-primary);
  outline-offset: var(--uilo-space-1);
}

.u-upload__trigger:hover:not(.is-disabled),
.u-upload__trigger.is-dragging {
  color: var(--uilo-color-action-primary);
  border-color: var(--uilo-color-action-primary);
}

.u-upload__trigger:focus-visible {
  outline: 2px solid var(--uilo-color-action-primary);
  outline-offset: 2px;
}

.is-disabled .u-upload__trigger {
  cursor: not-allowed;
  opacity: 0.6;
}

.u-upload__list {
  display: flex;
  flex-direction: column;
  gap: var(--uilo-space-1);
  padding: 0;
  margin: 0;
  list-style: none;
}

.u-upload__item {
  display: flex;
  gap: var(--uilo-space-2);
  align-items: center;
  padding: var(--uilo-space-2);
  background: var(--uilo-color-bg-subtle);
  border-radius: var(--uilo-radius-sm);
}

.u-upload__name {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.u-upload__size {
  color: var(--uilo-color-text-muted);
  font-size: var(--uilo-font-size-12);
}

.u-upload__remove {
  padding: 0 var(--uilo-space-1);
  color: var(--uilo-color-text-muted);
  font: inherit;
  cursor: pointer;
  background: transparent;
  border: 0;
}

.u-upload__remove:hover {
  color: var(--uilo-color-state-danger);
}

.u-upload__tip {
  margin: 0;
  color: var(--uilo-color-text-muted);
  font-size: var(--uilo-font-size-12);
}
</style>
