import { ArrowLeft, CalendarClock, Users, Vote } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'

import { ShareButton } from '@/features/room/components'
import { Typography } from '@/shared/components'
import { Badge } from '@/shared/components/ui'
import { getCategory, getVotingMode } from '@/shared/constants'
import { Route } from '@/shared/enums'
import { useTranslation } from '@/shared/hooks'
import type { Room } from '@/shared/types'
import { generatePath } from '@/shared/utils'

export type RoomHeaderProps = { room: Room }

const RoomHeader = ({ room }: RoomHeaderProps) => {
  const { t, locale } = useTranslation()
  const category = getCategory(room.category)
  const CategoryIcon = category.icon
  const link = `${window.location.origin}/${generatePath(Route.ROOM, { roomId: room.id })}`
  const stats = [
    { id: 'people', icon: Users, value: room.participantCount, label: t('people') },
    { id: 'votes', icon: Vote, value: room.voteCount, label: t('votes') },
    {
      id: 'expires',
      icon: CalendarClock,
      value: new Date(room.expiresAt).toLocaleDateString(locale),
      label: '',
    },
  ]

  return (
    <header
      data-testid="room-header"
      data-category={room.category}
      className="card-surface flex flex-col gap-4 border-t-4 border-t-cat p-5 sm:p-7"
    >
      <div className="flex flex-wrap items-center gap-2">
        <a
          data-testid="room-back-link"
          href={generatePath(Route.HOME)}
          aria-label={t('backHome')}
          className="lift grid size-11 place-items-center rounded-xl border"
        >
          <ArrowLeft aria-hidden className="size-5" />
        </a>
        <Badge variant={room.status === 'open' ? 'default' : 'destructive'}>
          <span className="size-2 animate-pulse rounded-full bg-current" />
          {t(room.status)}
        </Badge>
        <Badge variant="secondary" className="bg-cat/15">
          <CategoryIcon aria-hidden className="text-cat" />
          {t(category.labelKey)}
        </Badge>
        <Badge variant="outline">{t(getVotingMode(room.votingMode).labelKey)}</Badge>
      </div>
      <Typography
        as="h1"
        variant="h1"
        weight="bold"
        data-testid="room-title"
        className="leading-snug break-words"
      >
        {room.question}
      </Typography>
      <div className="flex flex-col gap-3 rounded-2xl border-2 border-dashed p-3 sm:flex-row sm:items-center sm:justify-between">
        <div data-testid="room-code" className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <Typography as="span" variant="caption" className="text-muted-foreground">
            {t('roomLink')}
          </Typography>
          <Typography as="span" variant="h2" weight="bold" className="tracking-widest">
            {room.id}
          </Typography>
        </div>
        <ShareButton
          data-testid="room-share-btn"
          text={link}
          labelKey="copyLink"
          copiedKey="copiedShare"
        />
      </div>
      <ul className="flex flex-wrap gap-x-6 gap-y-2 text-muted-foreground">
        {stats.map(({ id, icon: Icon, value, label }) => (
          <li key={id} data-testid={`room-stat-row-${id}`} className="flex items-center gap-2">
            <Icon aria-hidden className="size-4" />
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span
                key={value}
                initial={{ y: -10, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: 10, opacity: 0 }}
              >
                <Typography as="span" variant="body-s" weight="semibold">
                  {value} {label}
                </Typography>
              </motion.span>
            </AnimatePresence>
          </li>
        ))}
      </ul>
    </header>
  )
}

export default RoomHeader
