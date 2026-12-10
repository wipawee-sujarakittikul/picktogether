import { LoaderCircle, SearchX } from 'lucide-react'

import { EmptyState, Typography } from '@/shared/components'
import { Button, Skeleton } from '@/shared/components/ui'
import { Route } from '@/shared/enums'
import { useTranslation } from '@/shared/hooks'
import type { ApiError } from '@/shared/lib'
import { generatePath } from '@/shared/utils'

export type RoomStatusProps = { error: ApiError | null }

const RoomStatus = ({ error }: RoomStatusProps) => {
  const { t } = useTranslation()

  if (!error) {
    return (
      <div data-testid="room-loading" role="status" className="flex flex-col gap-4 py-4">
        <Typography variant="body-s" className="flex items-center gap-2 text-muted-foreground">
          <LoaderCircle aria-hidden className="size-4 animate-spin" />
          {t('loading')}
        </Typography>
        <Skeleton className="h-48 rounded-3xl" />
        <Skeleton className="h-16 rounded-3xl" />
        <Skeleton className="h-72 rounded-3xl" />
      </div>
    )
  }

  return (
    <EmptyState
      data-testid="room-error"
      icon={SearchX}
      title={t(error.status === 410 ? 'roomExpired' : 'roomNotFound')}
    >
      <Button asChild>
        <a data-testid="room-error-home-link" href={generatePath(Route.HOME)}>
          {t('backHome')}
        </a>
      </Button>
    </EmptyState>
  )
}

export default RoomStatus
