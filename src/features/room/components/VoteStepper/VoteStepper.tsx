import { Check } from 'lucide-react'
import { motion } from 'motion/react'

import { Typography } from '@/shared/components'
import { useTranslation } from '@/shared/hooks'

const STEPS = ['stepJoin', 'stepChoose', 'stepConfirm', 'stepResult'] as const

export type VoteStepperProps = { current: number }

const VoteStepper = ({ current }: VoteStepperProps) => {
  const { t } = useTranslation()

  return (
    <ol data-testid="room-stepper" className="grid grid-cols-4">
      {STEPS.map((key, index) => (
        <li
          key={key}
          data-testid={`room-stepper-row-${index}`}
          aria-current={index === current ? 'step' : undefined}
          className="relative flex flex-col items-center gap-1 text-center"
        >
          {index > 0 && (
            <span
              aria-hidden
              className="absolute top-4 right-1/2 w-full border-t-2 border-dashed border-input"
            >
              <motion.span
                initial={{ scaleX: 0 }}
                animate={{ scaleX: index <= current ? 1 : 0 }}
                transition={{ duration: 0.3 }}
                className="-mt-0.5 block h-0.5 origin-left bg-primary"
              />
            </span>
          )}
          <motion.span
            animate={{ scale: index === current ? 1.15 : 1 }}
            data-active={index <= current}
            className="relative z-10 grid size-8 place-items-center rounded-full bg-secondary text-secondary-foreground transition-colors data-[active=true]:bg-primary data-[active=true]:text-primary-foreground"
          >
            {index === current && (
              <motion.span
                aria-hidden
                animate={{ scale: [1, 1.7], opacity: [0.5, 0] }}
                transition={{ duration: 1.6, repeat: Infinity }}
                className="absolute inset-0 -z-10 rounded-full bg-primary"
              />
            )}
            {index < current ? <Check aria-hidden className="size-4" /> : index + 1}
          </motion.span>
          <Typography as="span" variant="caption" weight="semibold">
            {t(key)}
          </Typography>
        </li>
      ))}
    </ol>
  )
}

export default VoteStepper
