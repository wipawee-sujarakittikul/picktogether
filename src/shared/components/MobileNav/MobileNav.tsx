import { House, LogIn, SquarePlus } from 'lucide-react'
import { motion } from 'motion/react'

import { Typography } from '@/shared/components'
import { Route } from '@/shared/enums'
import { useHashPath, useTranslation } from '@/shared/hooks'
import { generatePath, matchRoute } from '@/shared/utils'

const ITEMS = [
  { id: 'home', route: Route.HOME, labelKey: 'navHome', icon: House },
  { id: 'create', route: Route.CREATE, labelKey: 'navNew', icon: SquarePlus },
  { id: 'join', route: Route.JOIN, labelKey: 'navJoin', icon: LogIn },
] as const

const MobileNav = () => {
  const { t } = useTranslation()
  const { route } = matchRoute(useHashPath())

  return (
    <nav
      data-testid="app-nav"
      className="fixed inset-x-0 bottom-0 z-30 flex justify-around rounded-t-3xl bg-nav px-4 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] text-nav-foreground shadow-lg md:hidden"
    >
      {ITEMS.map(({ id, route: target, labelKey, icon: Icon }) => (
        <motion.a
          whileTap={{ scale: 0.88 }}
          key={id}
          data-testid={`app-nav-${id}-link`}
          href={generatePath(target)}
          aria-current={route === target ? 'page' : undefined}
          className="relative isolate flex min-h-12 min-w-20 flex-col items-center justify-center gap-0.5 opacity-70 transition-opacity aria-[current=page]:opacity-100"
        >
          {route === target && (
            <motion.span
              layoutId="app-nav-indicator"
              className="absolute inset-0 -z-10 rounded-2xl bg-nav-foreground/15"
            />
          )}
          <Icon aria-hidden className="size-5" />
          <Typography as="span" variant="caption" weight="semibold">
            {t(labelKey)}
          </Typography>
        </motion.a>
      ))}
    </nav>
  )
}

export default MobileNav
