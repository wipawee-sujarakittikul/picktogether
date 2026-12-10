import { ArrowLeft, CircleCheck } from 'lucide-react'

import { RoomCreateForm } from '@/features/create/components'
import { useCreateRoom } from '@/features/create/hooks'
import { Appear, Typography } from '@/shared/components'
import { Route } from '@/shared/enums'
import { useTranslation } from '@/shared/hooks'
import type { TranslationKey } from '@/shared/hooks'
import { generatePath } from '@/shared/utils'

const BENEFITS = ['benefitNoAccount', 'benefitDevices', 'benefitLanguage', 'benefitLink'] as const

export type CreateRoomPageProps = {
  category?: string
  template?: string
}

const CreateRoomPage = ({ category = 'food', template }: CreateRoomPageProps) => {
  const { t } = useTranslation()
  const { isPending, handleCreateRoom } = useCreateRoom()
  const defaultQuestion = template?.startsWith('template') ? t(template as TranslationKey) : ''

  return (
    <div data-testid="create-page" className="flex flex-col gap-6 py-4">
      <div className="flex flex-col gap-2">
        <a
          data-testid="create-back-link"
          href={generatePath(Route.HOME)}
          className="inline-flex min-h-11 items-center gap-2 self-start text-muted-foreground transition-transform hover:-translate-x-1"
        >
          <ArrowLeft aria-hidden className="size-5" />
          <Typography as="span" variant="body-s" weight="semibold">
            {t('backHome')}
          </Typography>
        </a>
        <Typography as="h1" variant="h1" weight="bold" data-testid="create-title">
          {t('createTitle')}
        </Typography>
        <Typography variant="body-m" className="text-muted-foreground">
          {t('createSubtitle')}
        </Typography>
      </div>
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <RoomCreateForm
          defaultCategory={category}
          defaultQuestion={defaultQuestion}
          isPending={isPending}
          onSubmit={handleCreateRoom}
        />
        <aside className="flex flex-col gap-4 rounded-3xl bg-secondary p-6 text-secondary-foreground lg:sticky lg:top-6">
          <Typography as="h2" variant="h3" weight="bold" data-testid="create-aside-title">
            {t('tagline')}
          </Typography>
          <ul className="flex flex-col gap-3">
            {BENEFITS.map((key, index) => (
              <li key={key} data-testid={`create-aside-row-${index}`}>
                <Appear order={index} className="flex items-center gap-3">
                  <CircleCheck aria-hidden className="size-5 shrink-0" />
                  <Typography variant="body-s">{t(key)}</Typography>
                </Appear>
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </div>
  )
}

export default CreateRoomPage
