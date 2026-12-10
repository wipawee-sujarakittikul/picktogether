import { useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'

import en from '@/shared/constants/locales/en.json'
import th from '@/shared/constants/locales/th.json'
import { TranslationContext } from '@/shared/hooks'
import type { Language, Translation } from '@/shared/hooks'

const LANGUAGE_KEY = 'pt_language'
const DICTIONARIES = { en, th }

const detectLanguage = (): Language => {
  const saved = localStorage.getItem(LANGUAGE_KEY)
  if (saved === 'en' || saved === 'th') return saved
  return navigator.language.toLowerCase().startsWith('th') ? 'th' : 'en'
}

export type I18nProviderProps = { children: ReactNode }

const I18nProvider = ({ children }: I18nProviderProps) => {
  const [language, setLanguage] = useState(detectLanguage)

  useEffect(() => {
    localStorage.setItem(LANGUAGE_KEY, language)
    document.documentElement.lang = language
  }, [language])

  const value = useMemo<Translation>(
    () => ({
      language,
      locale: language === 'th' ? 'th-TH' : 'en-US',
      setLanguage,
      t: (key) => DICTIONARIES[language][key] ?? en[key],
    }),
    [language],
  )

  return <TranslationContext.Provider value={value}>{children}</TranslationContext.Provider>
}

export default I18nProvider
