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
