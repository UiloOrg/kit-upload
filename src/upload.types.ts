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
