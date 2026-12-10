import { Check } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'

import { Typography } from '@/shared/components'
import { Button } from '@/shared/components/ui'
import { useTranslation } from '@/shared/hooks'
import type { RoomOption } from '@/shared/types'

export type PendingOptionListProps = {
  options: RoomOption[]
  onApprove: (optionId: string) => void
}

const PendingOptionList = ({ options, onApprove }: PendingOptionListProps) => {
  const { t } = useTranslation()

  return (
    <section data-testid="room-pending" className="card-surface flex flex-col gap-3 p-5">
      <Typography as="h2" variant="h3" weight="bold" data-testid="room-pending-title">
        {t('pendingOptions')}
      </Typography>
      <AnimatePresence initial={false}>
        {options.map((option, index) => (
          <motion.div
            key={option.id}
            layout
            data-testid={`room-pending-row-${index}`}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, x: 48 }}
            className="tile flex items-center justify-between gap-3 p-3"
          >
            <Typography variant="body-s" weight="semibold" className="min-w-0 break-words">
              {option.title}
            </Typography>
            <Button
              data-testid={`room-pending-approve-btn-${index}`}
              variant="secondary"
              onClick={() => onApprove(option.id)}
            >
              <Check aria-hidden />
              {t('approve')}
            </Button>
          </motion.div>
        ))}
      </AnimatePresence>
    </section>
  )
}

export default PendingOptionList
