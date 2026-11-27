# UUpload Upload

English | [简体中文](https://github.com/UiloOrg/kit-upload/blob/main/README.zh-CN.md)

> Auto-generated. Edit TSDoc in the component `<script>` block, copy in `src/i18n/*.json`, or `uilo` in `package.json`, then run `pnpm docs:gen`.

File picker and drop zone with type, size and count validation; no built-in request and a controllable file list.

- Category：Form
- Since：0.1.0
- Repository：[UiloOrg/kit-upload](https://github.com/UiloOrg/kit-upload)
- Documentation：[uilo.dev/components/upload](https://uilo.dev/components/upload)

## Install

```bash
pnpm add @uilo/kit-upload
```

## Usage

```ts
import { UUpload } from '@uilo/kit-upload';
```

## Examples

### Pick files with validation

```vue
<script setup lang="ts">
import { ref } from 'vue';

import { UUpload, type UploadFile } from '@uilo/kit-upload';

const files = ref<UploadFile[]>([]);
const messages = ref<string[]>([]);

const onExceed = (reason: string): void => {
  messages.value.push(`Rejected: ${reason}`);
};
</script>

<template>
  <div class="demo-upload">
    <UUpload
      v-model:file-list="files"
      accept=".png,.jpg,.pdf"
      :max-size="1024 * 1024 * 2"
      :max-count="3"
      multiple
      @exceed="onExceed"
    >
      <template #tip>PNG/JPG/PDF up to 2 MB each, 3 files at most.</template>
    </UUpload>
    <p v-if="messages.length" class="demo-message">{{ messages.join('; ') }}</p>
  </div>
</template>

<style scoped>
.demo-upload {
  display: flex;
  flex-direction: column;
  gap: var(--uilo-space-2);
  width: 360px;
}

.demo-message {
  margin: 0;
  color: var(--uilo-color-state-danger);
  font-size: var(--uilo-font-size-12);
}
</style>
```

### Drag and drop

```vue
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
  width: 360px;
}
</style>
```

### Custom trigger

```vue
<script setup lang="ts">
import { UButton } from '@uilo/kit-button';

import { UUpload } from '@uilo/kit-upload';
</script>

<template>
  <UUpload drag>
    <template #trigger="{ open }">
      <UButton variant="primary" @click.stop="open">Choose file</UButton>
    </template>
    <template #tip>You can also drop files onto the button</template>
  </UUpload>
</template>
```

## API

### Props

| Prop          | Type           | Default | Description                                                                        |
| ------------- | -------------- | ------- | ---------------------------------------------------------------------------------- |
| `accept?`     | `string`       | `—`     | Accepted file types using native accept syntax.                                    |
| `multiple?`   | `boolean`      | `false` | Whether multiple files can be selected.                                            |
| `maxCount?`   | `number`       | `—`     | Maximum number of files including existing ones.                                   |
| `maxSize?`    | `number`       | `—`     | Maximum size per file in bytes.                                                    |
| `disabled?`   | `boolean`      | `false` | Whether the upload is disabled.                                                    |
| `autoUpload?` | `boolean`      | `false` | Whether to upload immediately after selecting; requests are handled by the caller. |
| `fileList?`   | `UploadFile[]` | `—`     | Controlled file list.                                                              |
| `drag?`       | `boolean`      | `false` | Whether drag and drop is enabled.                                                  |

### Events

| Event             | Payload                                       | Description                         |
| ----------------- | --------------------------------------------- | ----------------------------------- |
| `select`          | `[files: File[]]`                             | Emitted with accepted files.        |
| `remove`          | `[file: UploadFile, index: number]`           | Emitted when a file is removed.     |
| `exceed`          | `[reason: UploadExceedReason, files: File[]]` | Emitted when files are rejected.    |
| `change`          | `[files: UploadFile[]]`                       | Emitted when the file list changes. |
| `update:fileList` | `[files: UploadFile[]]`                       | Two-way binding for the file list.  |

### Slots

| Slot      | Payload                                                          | Description                                                                      |
| --------- | ---------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| `default` | —                                                                | Trigger content.                                                                 |
| `trigger` | `open: () => void`<br>`disabled: boolean`<br>`dragging: boolean` | Replaces the whole trigger area; scope exposes a method to open the file picker. |
| `file`    | `file: UploadFile`<br>`index: number`<br>`remove: () => void`    | Custom file item.                                                                |
| `tip`     | —                                                                | Footer tip.                                                                      |

### Type definitions

#### `UploadFile`

Upload file item.

| Field   | Type     | Default | Description                                          |
| ------- | -------- | ------- | ---------------------------------------------------- |
| `uid?`  | `string` | `—`     | Unique id; derived from name and index when omitted. |
| `name`  | `string` | `—`     | File name.                                           |
| `size?` | `number` | `—`     | File size in bytes.                                  |
| `type?` | `string` | `—`     | MIME type.                                           |
| `raw?`  | `File`   | `—`     | Original File object.                                |

#### `UploadExceedReason`

Upload rejection reason.

```ts
'type' | 'size' | 'count';
```
