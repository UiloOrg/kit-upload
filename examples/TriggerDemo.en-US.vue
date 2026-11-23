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
