import { ArrowRight, Sparkles } from 'lucide-react'

import { Typography } from '@/shared/components'
import { Button } from '@/shared/components/ui'
import { Route } from '@/shared/enums'
import { useTranslation } from '@/shared/hooks'
import { generatePath } from '@/shared/utils'

const HomeHero = () => {
  const { t } = useTranslation()

  return (
    <section
      data-testid="home-hero"
      className="flex flex-col items-start justify-center gap-5 py-4 sm:py-8"
    >
      <Typography
        as="span"
        variant="body-s"
        weight="semibold"
        className="inline-flex items-center gap-2 rounded-full bg-card px-4 py-2 text-foreground shadow-sm"
      >
        <Sparkles aria-hidden className="size-4 animate-pulse" />
        {t('heroEyebrow')}
      </Typography>
      <Typography as="h1" variant="display" weight="bold" data-testid="home-hero-title">
        {t('heroLead')} <span className="text-highlight">{t('heroHighlight')}</span>
      </Typography>
      <Typography variant="body-l" className="max-w-xl text-muted-foreground">
        {t('heroText')}
      </Typography>
      <Button asChild size="lg" className="group w-full justify-between sm:w-72">
        <a data-testid="home-hero-create-link" href={generatePath(Route.CREATE)}>
          {t('createNow')}
          <ArrowRight aria-hidden className="transition-transform group-hover:translate-x-1" />
        </a>
      </Button>
    </section>
  )
}

export default HomeHero
