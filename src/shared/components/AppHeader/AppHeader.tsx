import { Plus } from 'lucide-react'

import { LanguageSelect, Logo, ThemeToggle, Typography } from '@/shared/components'
import { Button } from '@/shared/components/ui'
import { Route } from '@/shared/enums'
import { useTranslation } from '@/shared/hooks'
import { generatePath } from '@/shared/utils'

const AppHeader = () => {
  const { t } = useTranslation()

  return (
    <header
      data-testid="app-header"
      className="relative z-20 mx-auto flex w-full max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6 sm:py-5"
    >
      <a
        data-testid="app-header-home-link"
        href={generatePath(Route.HOME)}
        className="group flex min-w-0 items-center gap-2.5"
      >
        <span className="grid size-10 shrink-0 place-items-center rounded-2xl rounded-bl-sm bg-primary text-primary-foreground transition-transform duration-300 group-hover:-rotate-12">
          <Logo className="size-7" />
        </span>
        <Typography as="span" variant="h3" weight="bold" className="truncate max-sm:sr-only">
          PickTogether
        </Typography>
      </a>
      <div className="flex items-center gap-2">
        <LanguageSelect />
        <ThemeToggle />
        <Button asChild className="max-md:hidden">
          <a data-testid="app-header-create-link" href={generatePath(Route.CREATE)}>
            <Plus aria-hidden />
            {t('navCreate')}
          </a>
        </Button>
      </div>
    </header>
  )
}

export default AppHeader
