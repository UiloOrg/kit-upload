import type {
  Props as UUploadProps,
  Emits as UUploadEmits,
  Slots as UUploadSlots,
} from './UUpload.vue';
import type { UiloComponentDefault } from '@uilo/kit-config';

declare module '@uilo/kit-config' {
  interface UiloComponentDefaults {
    UUpload?: UiloComponentDefault<UUploadProps, UUploadEmits, UUploadSlots>;
  }
}
