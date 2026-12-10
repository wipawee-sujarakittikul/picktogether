import { ArrowUpRight } from 'lucide-react'

import { Appear, Typography } from '@/shared/components'
import { Route } from '@/shared/enums'
import { useTranslation } from '@/shared/hooks'
import { generatePath } from '@/shared/utils'

const TEMPLATES = [
  { category: 'food', questionKey: 'templateDinner' },
  { category: 'movies', questionKey: 'templateMovie' },
  { category: 'travel', questionKey: 'templateWeekend' },
  { category: 'shopping', questionKey: 'templateGift' },
] as const

const TemplateList = () => {
  const { t } = useTranslation()

  return (
    <section data-testid="home-template" className="flex flex-col gap-4 py-8">
      <Typography as="h2" variant="h2" weight="bold" data-testid="home-template-title">
        {t('templatesTitle')}
      </Typography>
      <div className="grid gap-3 sm:grid-cols-2">
        {TEMPLATES.map(({ category, questionKey }, index) => (
          <Appear key={questionKey} order={index}>
            <a
              data-testid={`home-template-link-${index}`}
              data-category={category}
              href={generatePath(Route.CREATE_TEMPLATE, { category, template: questionKey })}
              className="lift flex min-h-14 items-center justify-between gap-3 rounded-2xl border bg-card px-5 py-3"
            >
              <Typography as="span" variant="body-m" weight="semibold">
                {t(questionKey)}
              </Typography>
              <ArrowUpRight aria-hidden className="shrink-0 text-cat" />
            </a>
          </Appear>
        ))}
      </div>
    </section>
  )
}

export default TemplateList
