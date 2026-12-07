<script lang="ts">
/** 上传文件项。
 * @en Upload file item. */
export interface UploadFile {
  /** 唯一标识；未提供时由名称与索引生成。
   * @en Unique id; derived from name and index when omitted. */
  uid?: string;
  /** 文件名。
   * @en File name. */
  name: string;
  /** 文件大小（字节）。
   * @en File size in bytes. */
  size?: number;
  /** MIME 类型。
   * @en MIME type. */
  type?: string;
  /** 原始 File 对象。
   * @en Original File object. */
  raw?: File;
}

/** 上传拒绝原因。
 * @en Upload rejection reason. */
export type UploadExceedReason = 'type' | 'size' | 'count';

/** 上传组件属性。
 * @en Upload props. */
export interface Props {
  /** 接受的文件类型，原生 accept 语法。
   * @en Accepted file types using native accept syntax. */
  accept?: string;
  /**
   * 是否允许多选。
   * @default false
   * @en Whether multiple files can be selected.
   */
  multiple?: boolean;
  /** 最大文件数量；与已有文件合计。
   * @en Maximum number of files including existing ones. */
  maxCount?: number;
  /** 单文件最大字节数。
   * @en Maximum size per file in bytes. */
  maxSize?: number;
  /**
   * 是否禁用。
   * @default false
   * @en Whether the upload is disabled.
   */
  disabled?: boolean;
  /**
   * 选择后是否立即上传；组件不内置请求，由调用方处理。
   * @default false
   * @en Whether to upload immediately after selecting; requests are handled by the caller.
   */
  autoUpload?: boolean;
  /** 受控文件列表。
   * @en Controlled file list. */
  fileList?: UploadFile[];
  /** 是否启用拖拽上传。
   * @default false
   * @en Whether drag and drop is enabled.
   */
  drag?: boolean;
  /** 是否显示文件列表。
   * @default true
   * @en Whether to show the file list.
   */
  showFileList?: boolean;
  /** 原生 id；作用于可聚焦触发区。
   * @en Native id applied to the focusable trigger.
   */
  id?: string;
  /** 原生文件字段名。
   * @en Native file field name.
   */
  name?: string;
  /** 原生 capture 属性，移动端可直接调用相机。
   * @en Native capture attribute for mobile capture.
   */
  capture?: boolean | 'user' | 'environment';
  /**
   * 是否必填。
   * @default false
   * @en Whether required.
   */
  required?: boolean;
  /** 无可见文本时的可访问名称。
   * @en Accessible name when there is no visible text.
   */
  ariaLabel?: string;
  /** 关联可见标签的 id。
   * @en Id of the visible label.
   */
  ariaLabelledby?: string;
  /** 关联提示文本的 id；默认关联 tip 插槽。
   * @en Id of the tip text; defaults to the tip slot.
   */
  ariaDescribedby?: string;
}

/** 上传组件事件。
 * @en Upload events. */
export interface Emits {
  /** 校验通过后选中文件。
   * @en Emitted with accepted files. */
  select: [files: File[]];
  /** 移除文件。
   * @en Emitted when a file is removed. */
  remove: [file: UploadFile, index: number];
  /** 文件被拒绝。
   * @en Emitted when files are rejected. */
  exceed: [reason: UploadExceedReason, files: File[]];
  /** 文件列表变化。
   * @en Emitted when the file list changes. */
  change: [files: UploadFile[]];
  /** 文件列表双向绑定。
   * @en Two-way binding for the file list. */
  'update:fileList': [files: UploadFile[]];
  /** autoUpload 为 true 时，选中文件后触发。
   * @en Emitted after selection when autoUpload is true. */
  upload: [files: File[]];
  /** 请求预览文件。
   * @en Emitted when a file is activated for preview. */
  preview: [file: UploadFile, index: number];
}

/** 上传组件插槽。
 * @en Upload slots. */
export interface Slots {
  /** 默认触发区内容（保留默认拖拽容器）。
   * @en Content inside the default trigger area. */
  default?: () => unknown;
  /** 完全替换默认拖拽容器；作用域提供打开文件选择的方法。
   * @en Replaces the whole trigger area; scope exposes a method to open the file picker. */
  trigger?: (scope: { open: () => void; disabled: boolean; dragging: boolean }) => unknown;
  /** 自定义文件项。
   * @en Custom file item. */
  file?: (scope: { file: UploadFile; index: number; remove: () => void }) => unknown;
  /** 底部提示。
   * @en Footer tip. */
  tip?: () => unknown;
}

/** 上传组件实例。 */
export interface Expose {
  /** 根元素。 */
  root: HTMLElement | null;
  /** 原生文件输入。 */
  input: HTMLInputElement | null;
  /** 打开文件选择。 */
  open: () => void;
}
</script>

<script setup lang="ts">
import { useUiloConfig, useComponentProps } from '@uilo/kit-config';
import { computed, onMounted, ref, useId, useSlots, watch } from 'vue';

const rawProps = withDefaults(defineProps<Props>(), {
  multiple: false,
  disabled: false,
  autoUpload: false,
  drag: false,
  showFileList: true,
  id: undefined,
  name: '',
  capture: undefined,
  required: false,
  ariaLabel: '',
  ariaLabelledby: '',
  ariaDescribedby: '',
});
const emit = defineEmits<Emits>();
const props = useComponentProps('UUpload', rawProps);
defineSlots<Slots>();

const config = useUiloConfig();
const slots = useSlots();
const labels = computed(() => config.value.locale.upload);
const uid = useId();
const tipId = `${uid}-tip`;
const root = ref<HTMLElement>();
const inputRef = ref<HTMLInputElement | null>(null);
const innerFiles = ref<UploadFile[]>([...(props.fileList ?? [])]);
const dragging = ref(false);
const coarsePointer = ref(false);
onMounted(() => {
  coarsePointer.value = window.matchMedia('(pointer: coarse)').matches;
});
const effectiveDrag = computed(() => props.drag && !coarsePointer.value);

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

const emitFiles = (next: UploadFile[]): void => {
  if (props.fileList === undefined) innerFiles.value = next;
  emit('change', next);
  emit('update:fileList', next);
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

  const next = [
    ...files.value,
    ...accepted.map((file, index) => toUploadFile(file, files.value.length + index)),
  ];
  emit('select', accepted);
  emitFiles(next);
  if (props.autoUpload) emit('upload', accepted);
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
  if (props.disabled || !effectiveDrag.value) return;
  dragging.value = true;
};

const onDragLeave = (): void => {
  dragging.value = false;
};

const onDrop = (event: DragEvent): void => {
  if (props.disabled || !effectiveDrag.value) return;
  dragging.value = false;
  addFiles(Array.from(event.dataTransfer?.files ?? []));
};

const removeFile = (index: number): void => {
  const file = files.value[index];
  if (!file) return;
  const next = files.value.filter((_, itemIndex) => itemIndex !== index);
  emit('remove', file, index);
  emitFiles(next);
};

const previewFile = (file: UploadFile, index: number): void => {
  emit('preview', file, index);
};

defineExpose({ root, input: inputRef, open });
</script>

<template>
  <div
    ref="root"
    class="u-upload"
    :class="{ 'u-upload--drag': effectiveDrag, 'is-disabled': disabled }"
  >
    <input
      ref="inputRef"
      class="u-upload__input"
      type="file"
      :accept="accept"
      :multiple="multiple"
      :name="name || undefined"
      :capture="capture"
      :required="required"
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
      :id="id"
      class="u-upload__trigger"
      :class="{ 'is-dragging': dragging }"
      role="button"
      :tabindex="disabled ? -1 : 0"
      :aria-disabled="disabled || undefined"
      :aria-label="ariaLabel || undefined"
      :aria-labelledby="ariaLabelledby || undefined"
      :aria-describedby="ariaDescribedby || (slots.tip ? tipId : undefined)"
      :aria-required="required ? 'true' : undefined"
      @click="open"
      @keydown="onKeydown"
      @dragover.prevent="onDragOver"
      @dragleave="onDragLeave"
      @drop.prevent="onDrop"
    >
      <slot>{{ effectiveDrag ? labels.hint : labels.click }}</slot>
    </div>
    <ul v-if="showFileList && files.length" class="u-upload__list">
      <li
        v-for="(file, index) in files"
        :key="file.uid ?? `${file.name}-${index}`"
        class="u-upload__item"
      >
        <slot name="file" :file="file" :index="index" :remove="() => removeFile(index)">
          <button type="button" class="u-upload__name" @click="previewFile(file, index)">
            {{ file.name }}
          </button>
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
    <p v-if="$slots.tip" :id="tipId" class="u-upload__tip"><slot name="tip" /></p>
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
  width: var(--uilo-size-1);
  height: var(--uilo-size-1);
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
  border: var(--uilo-border-width-hairline) dashed var(--uilo-color-border-default);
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
  outline: var(--uilo-focus-ring-width) solid var(--uilo-color-action-primary);
  outline-offset: var(--uilo-focus-ring-offset);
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
  padding: 0;
  overflow: hidden;
  color: inherit;
  font: inherit;
  text-align: left;
  text-overflow: ellipsis;
  white-space: nowrap;
  cursor: pointer;
  background: transparent;
  border: 0;
}

.u-upload__name:hover {
  color: var(--uilo-color-action-primary);
  text-decoration: underline;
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

.u-upload__name:focus-visible,
.u-upload__remove:focus-visible {
  outline: var(--uilo-focus-ring-width) solid var(--uilo-color-focus-ring);
  outline-offset: var(--uilo-focus-ring-offset);
}

.u-upload__tip {
  margin: 0;
  color: var(--uilo-color-text-muted);
  font-size: var(--uilo-font-size-12);
}
</style>
