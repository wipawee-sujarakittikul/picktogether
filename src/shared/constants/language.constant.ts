export const INTERFACE_LANGUAGES = [
  { id: 'en', label: 'English' },
  { id: 'th', label: 'ไทย' },
] as const

export const CONTENT_LANGUAGES = [
  ...INTERFACE_LANGUAGES,
  { id: 'ja', label: '日本語' },
  { id: 'ko', label: '한국어' },
  { id: 'zh-CN', label: '简体中文' },
  { id: 'zh-TW', label: '繁體中文' },
  { id: 'es', label: 'Español' },
] as const
