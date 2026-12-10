import { Plus } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'

import { Typography } from '@/shared/components'
import { useTranslation } from '@/shared/hooks'
import type { Participant } from '@/shared/types'

const VISIBLE_LIMIT = 24
const AVATAR_COLORS = [
  'bg-slice-1/25',
  'bg-slice-2/25',
  'bg-slice-3/25',
  'bg-slice-4/25',
  'bg-slice-5/25',
  'bg-slice-6/25',
]

export type ParticipantListProps = {
  participants: Participant[]
  onInvite: () => void
}

const ParticipantList = ({ participants, onInvite }: ParticipantListProps) => {
  const { t } = useTranslation()

  return (
    <section data-testid="room-participant" className="card-surface flex flex-col gap-3 p-5">
      <Typography as="h2" variant="h3" weight="bold" data-testid="room-participant-title">
        {participants.length} {t('people')}
      </Typography>
      <ul className="flex flex-wrap gap-3">
        <li className="flex w-14 flex-col items-center gap-1">
          <motion.button
            type="button"
            data-testid="room-participant-invite-btn"
            aria-label={t('invite')}
            whileHover={{ rotate: 90 }}
            whileTap={{ scale: 0.88 }}
            onClick={onInvite}
            className="grid size-11 place-items-center rounded-full bg-secondary text-secondary-foreground"
          >
            <Plus aria-hidden />
          </motion.button>
          <Typography as="span" variant="caption" className="w-full truncate text-center">
            {t('invite')}
          </Typography>
        </li>
        <AnimatePresence>
          {participants.slice(0, VISIBLE_LIMIT).map((participant, index) => (
            <motion.li
              key={participant.id}
              data-testid={`room-participant-row-${index}`}
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0 }}
              whileHover={{ y: -4 }}
              className="flex w-14 flex-col items-center gap-1"
            >
              <span
                className={`grid size-11 place-items-center rounded-full font-extrabold uppercase ${AVATAR_COLORS[index % AVATAR_COLORS.length]}`}
              >
                {Array.from(participant.name)[0]}
              </span>
              <Typography as="span" variant="caption" className="w-full truncate text-center">
                {participant.name}
              </Typography>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
    </section>
  )
}

export default ParticipantList
