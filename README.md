<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./assets/uilo-kit-lockup-dark.svg" />
    <img src="./assets/uilo-kit-lockup.svg" alt="Uilo Kit" width="168" />
  </picture>
</p>

# UUpload Upload

English | [简体中文](https://github.com/UiloOrg/kit-upload/blob/main/README.zh-CN.md)

> Auto-generated. Edit TSDoc in the component `<script>` block, copy in `src/i18n/*.json`, or `uilo` in `package.json`, then run `pnpm docs:gen`.

File picker and drop zone with controlled list, type/size/count validation, native attributes, auto-upload and preview events.

- Category: Form
- Since: 0.1.0
- Repository: [UiloOrg/kit-upload](https://github.com/UiloOrg/kit-upload)
- Documentation: [uiloorg.github.io/kit/components/upload](https://uiloorg.github.io/kit/components/upload)

## Install

```bash
pnpm add @uilo/kit-upload
```

## Usage

```ts
import { UUpload } from '@uilo/kit-upload';
```

## Examples

### Controlled list and validation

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
  width: min(100%, var(--uilo-size-360));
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
  width: min(100%, var(--uilo-size-360));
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

### Native attributes and accessibility

```vue
<script setup lang="ts">
import { ULabel } from '@uilo/kit-label';
import { ref } from 'vue';

import { UUpload, type UploadFile } from '@uilo/kit-upload';

const files = ref<UploadFile[]>([]);
</script>

<template>
  <div class="demo">
    <ULabel id="resume-label" text="Resume file" />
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
      <template #tip>PDF only; the selected file list is hidden.</template>
    </UUpload>
    <p id="resume-hint" class="demo-hint">{{ files.length }} file(s) selected.</p>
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
```

### Auto-upload and preview events

```vue
<script setup lang="ts">
import { ref } from 'vue';

import { UUpload, type UploadFile } from '@uilo/kit-upload';

const files = ref<UploadFile[]>([]);
const uploaded = ref('');
const previewed = ref('');

const onUpload = (selected: File[]): void => {
  uploaded.value = `Upload requested: ${selected.map((file) => file.name).join(', ')}`;
};

const onPreview = (file: UploadFile): void => {
  previewed.value = `Preview: ${file.name}`;
};
</script>

<template>
  <div class="demo">
    <UUpload v-model:file-list="files" auto-upload multiple @upload="onUpload" @preview="onPreview">
      <template #tip>
        autoUpload only emits upload; the request is still handled by the caller.
      </template>
    </UUpload>
    <p class="demo-hint">{{ uploaded || 'upload not fired yet' }}</p>
    <p class="demo-hint">{{ previewed || 'Click a file name to fire preview' }}</p>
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
```

## API

### Props

| Prop               | Type                                 | Default | Description                                                      |
| ------------------ | ------------------------------------ | ------- | ---------------------------------------------------------------- |
| `accept?`          | `string`                             | `—`     | Accepted file types using native accept syntax.                  |
| `multiple?`        | `boolean`                            | `false` | Whether multiple files can be selected.                          |
| `maxCount?`        | `number`                             | `—`     | Maximum number of files including existing ones.                 |
| `maxSize?`         | `number`                             | `—`     | Maximum size per file in bytes.                                  |
| `disabled?`        | `boolean`                            | `false` | Whether the upload is disabled.                                  |
| `autoUpload?`      | `boolean`                            | `false` | Emit upload after selection; requests are handled by the caller. |
| `fileList?`        | `UploadFile[]`                       | `—`     | Controlled file list.                                            |
| `drag?`            | `boolean`                            | `false` | Whether drag and drop is enabled.                                |
| `showFileList?`    | `boolean`                            | `true`  | Whether to show the file list.                                   |
| `id?`              | `string`                             | `—`     | Native id applied to the focusable trigger.                      |
| `name?`            | `string`                             | `''`    | Native file field name.                                          |
| `capture?`         | `boolean \| 'user' \| 'environment'` | `—`     | Native capture attribute for mobile capture.                     |
| `required?`        | `boolean`                            | `false` | Whether required.                                                |
| `ariaLabel?`       | `string`                             | `''`    | Accessible name when there is no visible text.                   |
| `ariaLabelledby?`  | `string`                             | `''`    | Id of the visible label.                                         |
| `ariaDescribedby?` | `string`                             | `''`    | Id of the tip text; defaults to the tip slot.                    |

### Events

| Event             | Payload                                       | Description                                      |
| ----------------- | --------------------------------------------- | ------------------------------------------------ |
| `select`          | `[files: File[]]`                             | Emitted with accepted files.                     |
| `remove`          | `[file: UploadFile, index: number]`           | Emitted when a file is removed.                  |
| `exceed`          | `[reason: UploadExceedReason, files: File[]]` | Emitted when files are rejected.                 |
| `change`          | `[files: UploadFile[]]`                       | Emitted when the file list changes.              |
| `update:fileList` | `[files: UploadFile[]]`                       | Two-way binding for the file list.               |
| `upload`          | `[files: File[]]`                             | Emitted after selection when autoUpload is true. |
| `preview`         | `[file: UploadFile, index: number]`           | Emitted when a file is activated for preview.    |

### Exposed API

| Method  | Type                       | Description |
| ------- | -------------------------- | ----------- |
| `root`  | `HTMLElement \| null`      | —           |
| `input` | `HTMLInputElement \| null` | —           |
| `open`  | `() => void`               | —           |

### Slots

| Slot      | Payload                                                          | Description                                          |
| --------- | ---------------------------------------------------------------- | ---------------------------------------------------- |
| `default` | —                                                                | Trigger content.                                     |
| `trigger` | `open: () => void`<br>`disabled: boolean`<br>`dragging: boolean` | Replaces the whole trigger area; scope exposes open. |
| `file`    | `file: UploadFile`<br>`index: number`<br>`remove: () => void`    | Custom file item.                                    |
| `tip`     | —                                                                | Footer tip.                                          |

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
