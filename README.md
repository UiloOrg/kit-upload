# UUpload 上传

> 自动生成，请修改 `src/*.types.ts` 的 TSDoc 或 `src/meta.ts` 后运行 `pnpm docs:gen`。

文件选择与拖拽上传入口，内置类型/大小/数量校验，不内置上传请求，文件列表可控。

- 分类：表单
- 起始版本：0.1.0
- 仓库：[UiloOrg/kit-upload](https://github.com/UiloOrg/kit-upload)

## 安装

```bash
pnpm add @uilo/kit-upload
```

## 使用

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
  width: 360px;
}

.demo-message {
  margin: 0;
  color: var(--uilo-color-action-danger);
  font-size: var(--uilo-font-size-12);
}
</style>
```

## 示例

- `BasicDemo.vue`：基础用法
- `DragDemo.vue`：DragDemo

## API

### 属性

| 属性          | 类型           | 默认值  | 说明                                               |
| ------------- | -------------- | ------- | -------------------------------------------------- |
| `accept?`     | `string`       | `—`     | 接受的文件类型，原生 accept 语法。                 |
| `multiple?`   | `boolean`      | `false` | 是否允许多选。                                     |
| `maxCount?`   | `number`       | `—`     | 最大文件数量；与已有文件合计。                     |
| `maxSize?`    | `number`       | `—`     | 单文件最大字节数。                                 |
| `disabled?`   | `boolean`      | `false` | 是否禁用。                                         |
| `autoUpload?` | `boolean`      | `false` | 选择后是否立即上传；组件不内置请求，由调用方处理。 |
| `fileList?`   | `UploadFile[]` | `—`     | 受控文件列表。                                     |
| `drag?`       | `boolean`      | `false` | 是否启用拖拽上传。                                 |

### 事件

| 事件              | 参数                                          | 说明                 |
| ----------------- | --------------------------------------------- | -------------------- |
| `select`          | `[files: File[]]`                             | 校验通过后选中文件。 |
| `remove`          | `[file: UploadFile, index: number]`           | 移除文件。           |
| `exceed`          | `[reason: UploadExceedReason, files: File[]]` | 文件被拒绝。         |
| `change`          | `[files: UploadFile[]]`                       | 文件列表变化。       |
| `update:fileList` | `[files: UploadFile[]]`                       | 文件列表双向绑定。   |

### 插槽

| 插槽      | 说明           |
| --------- | -------------- |
| `default` | 触发区内容。   |
| `file`    | 自定义文件项。 |
| `tip`     | 底部提示。     |
