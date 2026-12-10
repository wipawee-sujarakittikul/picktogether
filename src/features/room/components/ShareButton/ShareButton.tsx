import { Share2 } from 'lucide-react'
import { toast } from 'sonner'

import { Button } from '@/shared/components/ui'
import { useTranslation } from '@/shared/hooks'
import type { TranslationKey } from '@/shared/hooks'
import { copyText } from '@/shared/utils'

export type ShareButtonProps = {
  'data-testid': string
  text: string
  labelKey: TranslationKey
  copiedKey: TranslationKey
}

const ShareButton = ({ text, labelKey, copiedKey, ...props }: ShareButtonProps) => {
  const { t } = useTranslation()

  const handleShare = async () => {
    const isCopied = await copyText(text, t('roomLinkPrompt'))
    if (isCopied) toast.success(t(copiedKey))
  }

  return (
    <Button {...props} variant="outline" onClick={handleShare}>
      <Share2 aria-hidden />
      {t(labelKey)}
    </Button>
  )
}

export default ShareButton
