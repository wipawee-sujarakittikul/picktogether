import { ChartColumn, Vote } from 'lucide-react'
import { motion } from 'motion/react'

import { Typography } from '@/shared/components'
import { Route } from '@/shared/enums'
import { useTranslation } from '@/shared/hooks'
import { generatePath } from '@/shared/utils'

const TABS = [
  { id: 'vote', route: Route.ROOM, labelKey: 'tabVote', icon: Vote },
  { id: 'results', route: Route.ROOM_RESULTS, labelKey: 'tabResults', icon: ChartColumn },
] as const

export type RoomTabsProps = {
  roomId: string
  active: (typeof TABS)[number]['id']
}

const RoomTabs = ({ roomId, active }: RoomTabsProps) => {
  const { t } = useTranslation()

  return (
    <nav data-testid="room-tabs" className="grid grid-cols-2 border-b-2">
      {TABS.map(({ id, route, labelKey, icon: Icon }) => (
        <a
          key={id}
          data-testid={`room-tabs-${id}-link`}
          href={generatePath(route, { roomId })}
          aria-current={active === id ? 'page' : undefined}
          className="relative flex min-h-12 items-center justify-center gap-2 text-muted-foreground transition-colors hover:text-foreground aria-[current=page]:text-foreground"
        >
          <Icon aria-hidden className="size-4" />
          <Typography as="span" variant="body-s" weight="bold">
            {t(labelKey)}
          </Typography>
          {active === id && (
            <motion.span
              layoutId="room-tabs-indicator"
              className="absolute inset-x-4 -bottom-0.5 h-1 rounded-full bg-cat"
            />
          )}
        </a>
      ))}
    </nav>
  )
}

export default RoomTabs
