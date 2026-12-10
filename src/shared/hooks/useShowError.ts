import { useCallback } from 'react'

import { toast } from 'sonner'

import { ApiError } from '@/shared/lib'

import { useTranslation } from './useTranslation'
import type { TranslationKey } from './useTranslation'

const ERROR_KEYS: Record<string, TranslationKey> = {
  ROOM_NOT_FOUND: 'roomNotFound',
  ROOM_EXPIRED: 'roomExpired',
  RATE_LIMITED: 'errorRateLimit',
  FORBIDDEN: 'errorForbidden',
  ROOM_CLOSED: 'closed',
  NETWORK: 'errorNetwork',
}

export const useShowError = () => {
  const { t } = useTranslation()

  return useCallback(
    (error: unknown) => {
      if (!(error instanceof ApiError)) return toast.error(t('errorGeneric'))

      const key = ERROR_KEYS[error.code]
      return toast.error(key ? t(key) : error.message)
    },
    [t],
  )
}
