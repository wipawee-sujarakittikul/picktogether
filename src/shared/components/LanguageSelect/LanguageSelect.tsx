import { Languages } from 'lucide-react'

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/shared/components/ui'
import { INTERFACE_LANGUAGES } from '@/shared/constants'
import { useTranslation } from '@/shared/hooks'
import type { Language } from '@/shared/hooks'

const LanguageSelect = () => {
  const { language, setLanguage, t } = useTranslation()

  return (
    <Select value={language} onValueChange={(value) => setLanguage(value as Language)}>
      <SelectTrigger data-testid="app-header-language-select" aria-label={t('language')}>
        <Languages aria-hidden />
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {INTERFACE_LANGUAGES.map((item) => (
          <SelectItem key={item.id} value={item.id} data-testid={`app-header-language-${item.id}`}>
            {item.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

export default LanguageSelect
