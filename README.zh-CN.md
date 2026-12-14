<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./assets/uilo-kit-lockup-dark.svg" />
    <img src="./assets/uilo-kit-lockup.svg" alt="Uilo Kit" width="168" />
  </picture>
</p>

# UUpload 上传

[English](https://github.com/UiloOrg/kit-upload/blob/main/README.md) | 简体中文

> 自动生成，请修改组件 `<script>` 块的 TSDoc、`src/i18n/*.json` 文案或 `package.json` 的 `uilo` 后运行 `pnpm docs:gen`。

文件选择与拖拽上传入口，支持受控列表、类型/大小/数量校验、原生属性、自动上传事件与预览事件。

- 分类：表单
- 起始版本：0.1.0
- 仓库：[UiloOrg/kit-upload](https://github.com/UiloOrg/kit-upload)
- 文档：[uiloorg.github.io/kit/zh-CN/components/upload](https://uiloorg.github.io/kit/zh-CN/components/upload)

## 安装

```bash
pnpm add @uilo/kit-upload
```

## 使用

```ts
import { UUpload } from '@uilo/kit-upload';
```

## 示例

### 受控列表与校验

```vue
<script setup lang="ts">
import { ref } from 'vue';

import { UUpload, type UploadFile } from '@uilo/kit-upload';

const files = ref<UploadFile[]>([]);
const messages = ref<string[]>([]);

const onExceed = (reason: string): void => {
  messages.value.push(`拒绝：${reason}`);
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
      <template #tip>支持 PNG/JPG/PDF，单个不超过 2 MB，最多 3 个。</template>
    </UUpload>
    <p v-if="messages.length" class="demo-message">{{ messages.join('；') }}</p>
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

### 拖拽上传

```vue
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
```

### 自定义触发器

```vue
<script setup lang="ts">
import { UButton } from '@uilo/kit-button';

import { UUpload } from '@uilo/kit-upload';
</script>

<template>
  <UUpload drag>
    <template #trigger="{ open }">
      <UButton variant="primary" @click.stop="open">选择文件</UButton>
    </template>
    <template #tip>也可以把文件拖到按钮上</template>
  </UUpload>
</template>
```

### 原生属性与可访问性

```vue
<script setup lang="ts">
import { ULabel } from '@uilo/kit-label';
import { ref } from 'vue';

import { UUpload, type UploadFile } from '@uilo/kit-upload';

const files = ref<UploadFile[]>([]);
</script>

<template>
  <div class="demo">
    <ULabel id="resume-label" text="简历文件" />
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
      <template #tip>仅支持 PDF，选择后不展示文件列表。</template>
    </UUpload>
    <p id="resume-hint" class="demo-hint">已选择 {{ files.length }} 个文件。</p>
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

### 自动上传与预览事件

```vue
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
```

## API

### 属性

| 属性               | 类型                                 | 默认值  | 说明                                               |
| ------------------ | ------------------------------------ | ------- | -------------------------------------------------- |
| `accept?`          | `string`                             | `—`     | 接受的文件类型，原生 accept 语法。                 |
| `multiple?`        | `boolean`                            | `false` | 是否允许多选。                                     |
| `maxCount?`        | `number`                             | `—`     | 最大文件数量；与已有文件合计。                     |
| `maxSize?`         | `number`                             | `—`     | 单文件最大字节数。                                 |
| `disabled?`        | `boolean`                            | `false` | 是否禁用。                                         |
| `autoUpload?`      | `boolean`                            | `false` | 选择后是否立即上传；组件不内置请求，由调用方处理。 |
| `fileList?`        | `UploadFile[]`                       | `—`     | 受控文件列表。                                     |
| `drag?`            | `boolean`                            | `false` | 是否启用拖拽上传。                                 |
| `showFileList?`    | `boolean`                            | `true`  | 是否显示文件列表。                                 |
| `id?`              | `string`                             | `—`     | 原生 id；作用于可聚焦触发区。                      |
| `name?`            | `string`                             | `''`    | 原生文件字段名。                                   |
| `capture?`         | `boolean \| 'user' \| 'environment'` | `—`     | 原生 capture 属性，移动端可直接调用相机。          |
| `required?`        | `boolean`                            | `false` | 是否必填。                                         |
| `ariaLabel?`       | `string`                             | `''`    | 无可见文本时的可访问名称。                         |
| `ariaLabelledby?`  | `string`                             | `''`    | 关联可见标签的 id。                                |
| `ariaDescribedby?` | `string`                             | `''`    | 关联提示文本的 id；默认关联 tip 插槽。             |

### 事件

| 事件              | 参数                                          | 说明                                    |
| ----------------- | --------------------------------------------- | --------------------------------------- |
| `select`          | `[files: File[]]`                             | 校验通过后选中文件。                    |
| `remove`          | `[file: UploadFile, index: number]`           | 移除文件。                              |
| `exceed`          | `[reason: UploadExceedReason, files: File[]]` | 文件被拒绝。                            |
| `change`          | `[files: UploadFile[]]`                       | 文件列表变化。                          |
| `update:fileList` | `[files: UploadFile[]]`                       | 文件列表双向绑定。                      |
| `upload`          | `[files: File[]]`                             | autoUpload 为 true 时，选中文件后触发。 |
| `preview`         | `[file: UploadFile, index: number]`           | 请求预览文件。                          |

### 实例方法

| 方法    | 类型                       | 说明           |
| ------- | -------------------------- | -------------- |
| `root`  | `HTMLElement \| null`      | 根元素。       |
| `input` | `HTMLInputElement \| null` | 原生文件输入。 |
| `open`  | `() => void`               | 打开文件选择。 |

### 插槽

| 插槽      | 参数                                                             | 说明                                                 |
| --------- | ---------------------------------------------------------------- | ---------------------------------------------------- |
| `default` | —                                                                | 默认触发区内容（保留默认拖拽容器）。                 |
| `trigger` | `open: () => void`<br>`disabled: boolean`<br>`dragging: boolean` | 完全替换默认拖拽容器；作用域提供打开文件选择的方法。 |
| `file`    | `file: UploadFile`<br>`index: number`<br>`remove: () => void`    | 自定义文件项。                                       |
| `tip`     | —                                                                | 底部提示。                                           |

### 类型定义

#### `UploadFile`

上传文件项。

| 字段    | 类型     | 默认值 | 说明                                 |
| ------- | -------- | ------ | ------------------------------------ |
| `uid?`  | `string` | `—`    | 唯一标识；未提供时由名称与索引生成。 |
| `name`  | `string` | `—`    | 文件名。                             |
| `size?` | `number` | `—`    | 文件大小（字节）。                   |
| `type?` | `string` | `—`    | MIME 类型。                          |
| `raw?`  | `File`   | `—`    | 原始 File 对象。                     |

#### `UploadExceedReason`

上传拒绝原因。

```ts
'type' | 'size' | 'count';
```
