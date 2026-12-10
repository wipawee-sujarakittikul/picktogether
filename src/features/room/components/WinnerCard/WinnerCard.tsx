import { CircleAlert, Trophy, Vote } from 'lucide-react'
import { motion } from 'motion/react'

import { Confetti } from '@/features/room/components'
import { Typography } from '@/shared/components'
import { useTranslation } from '@/shared/hooks'

export type WinnerCardProps = {
  title?: string
  delay?: number
  isTie?: boolean
}

const WinnerCard = ({ title, delay = 0, isTie = false }: WinnerCardProps) => {
  const { t } = useTranslation()
  const TitleIcon = isTie ? CircleAlert : Trophy
  const Icon = title ? TitleIcon : Vote

  return (
    <motion.div
      data-testid="room-winner"
      initial={{ opacity: 0, scale: 0.7 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ type: 'spring', bounce: 0.5, delay }}
      className="relative flex flex-col items-center gap-3 rounded-3xl bg-highlight-soft p-8 text-center"
    >
      {title && !isTie && <Confetti delay={delay} />}
      <span className="grid size-20 place-items-center rounded-full bg-card text-highlight">
        <Icon aria-hidden className="size-10" />
      </span>
      {title && (
        <Typography variant="body-s" weight="semibold" className="text-highlight">
          {t(isTie ? 'tie' : 'winner')}
        </Typography>
      )}
      <Typography
        as="h2"
        variant="h2"
        weight="bold"
        data-testid="room-winner-title"
        className="break-words"
      >
        {title ?? t('noVotes')}
      </Typography>
    </motion.div>
  )
}

export default WinnerCard
