import { PlusCircle, Share2, Trophy } from 'lucide-react'

import { Appear, Typography } from '@/shared/components'
import { useTranslation } from '@/shared/hooks'

const STEPS = [
  { titleKey: 'stepOne', textKey: 'stepOneText', icon: PlusCircle },
  { titleKey: 'stepTwo', textKey: 'stepTwoText', icon: Share2 },
  { titleKey: 'stepThree', textKey: 'stepThreeText', icon: Trophy },
] as const

const HowItWorks = () => {
  const { t } = useTranslation()

  return (
    <section data-testid="home-how" className="flex flex-col gap-4 py-8">
      <Typography as="h2" variant="h2" weight="bold" data-testid="home-how-title">
        {t('howItWorks')}
      </Typography>
      <ol className="grid gap-4 md:grid-cols-3">
        {STEPS.map(({ titleKey, textKey, icon: Icon }, index) => (
          <li key={titleKey} data-testid={`home-how-row-${index}`}>
            <Appear order={index * 2} className="card-surface flex h-full flex-col gap-2 p-6">
              <span className="grid size-12 place-items-center rounded-full bg-primary text-primary-foreground">
                <Icon aria-hidden />
              </span>
              <Typography
                as="h3"
                variant="h3"
                weight="bold"
                data-testid={`home-how-title-${index}`}
              >
                {t(titleKey)}
              </Typography>
              <Typography variant="body-s" className="text-muted-foreground">
                {t(textKey)}
              </Typography>
            </Appear>
          </li>
        ))}
      </ol>
    </section>
  )
}

export default HowItWorks
