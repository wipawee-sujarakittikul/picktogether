import { createContext, useContext } from 'react'

import type en from '@/shared/constants/locales/en.json'

export type Language = 'en' | 'th'
export type TranslationKey = keyof typeof en

export type Translation = {
  language: Language
  locale: string
  setLanguage: (language: Language) => void
  t: (key: TranslationKey) => string
}

export const TranslationContext = createContext<Translation | null>(null)

export const useTranslation = () => {
  const translation = useContext(TranslationContext)
  if (!translation) throw new Error('useTranslation needs I18nProvider')
  return translation
}
