import '../../../../commons/tokens/src/styles/tokens.css';
import { createApp } from 'vue';

import AccessibilityDemo from '../../examples/AccessibilityDemo.vue';
import AutoUploadDemo from '../../examples/AutoUploadDemo.vue';
import BasicDemo from '../../examples/BasicDemo.vue';
import DragDemo from '../../examples/DragDemo.vue';
import TriggerDemo from '../../examples/TriggerDemo.vue';

import UploadCoverageDemo from './UploadCoverageDemo.vue';

createApp(BasicDemo).mount('#app');

for (const [id, component] of [
  ['drag', DragDemo],
  ['trigger', TriggerDemo],
  ['accessibility', AccessibilityDemo],
  ['auto-upload', AutoUploadDemo],
] as const) {
  const container = document.createElement('div');
  container.id = id;
  document.body.appendChild(container);
  createApp(component).mount(container);
}

if (new URLSearchParams(window.location.search).has('coverage')) {
  const container = document.createElement('div');
  container.id = 'coverage-upload';
  document.body.appendChild(container);
  createApp(UploadCoverageDemo).mount(container);
}
