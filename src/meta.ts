/** 组件元信息，供文档生成器读取。 */
export const meta = {
  name: 'UUpload',
  category: 'form',
  since: '0.1.0',
  i18n: {
    'zh-CN': {
      title: '上传',
      description: '文件选择与拖拽上传入口，内置类型/大小/数量校验，不内置上传请求，文件列表可控。',
    },
    'en-US': {
      title: 'Upload',
      description:
        'File picker and drop zone with type, size and count validation; no built-in request and a controllable file list.',
    },
  },
} as const;
