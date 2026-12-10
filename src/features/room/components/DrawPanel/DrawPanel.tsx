import { useState } from 'react'

import { Dices } from 'lucide-react'
import { motion } from 'motion/react'

import { SpinWheel, WinnerCard } from '@/features/room/components'
import { Typography } from '@/shared/components'
import { Badge, Button } from '@/shared/components/ui'
import { getVotingMode } from '@/shared/constants'
import { useTranslation } from '@/shared/hooks'
import type { Room } from '@/shared/types'

export type DrawPanelProps = {
  room: Room
  isHost: boolean
  onDraw: () => Promise<boolean>
}

const DrawPanel = ({ room, isHost, onDraw }: DrawPanelProps) => {
  const { t } = useTranslation()
  const [isPending, setIsPending] = useState(false)
  const mode = getVotingMode(room.votingMode)
  const winner = room.results?.draw?.option
  const isWheel = room.votingMode === 'wheel'

  const idleKey = isWheel ? 'spinWheel' : 'pickForUs'

  const handleDraw = async () => {
    setIsPending(true)
    await onDraw()
    setIsPending(false)
  }

  return (
    <section data-testid="room-draw" className="card-surface flex flex-col gap-4 p-5 sm:p-7">
      <Typography as="h2" variant="h2" weight="bold" data-testid="room-draw-title">
        {t(mode.labelKey)}
      </Typography>
      <Typography variant="body-m" className="text-muted-foreground">
        {t(mode.helpKey)}
      </Typography>
      <ul className="flex flex-wrap gap-2">
        {room.options.map((option, index) => (
          <li key={option.id} data-testid={`room-draw-row-${index}`}>
            <Badge variant="secondary" className="h-auto px-3 py-1.5 whitespace-normal">
              {option.title}
            </Badge>
          </li>
        ))}
      </ul>
      {isWheel && <SpinWheel key={winner?.id} options={room.options} winnerId={winner?.id} />}
      {!isWheel && isPending && (
        <motion.span
          animate={{ rotate: 360 }}
          transition={{ duration: 0.6, repeat: Infinity, ease: 'linear' }}
          className="mx-auto"
        >
          <Dices aria-hidden className="size-16 text-highlight" />
        </motion.span>
      )}
      {winner && <WinnerCard key={winner.id} title={winner.title} delay={isWheel ? 3 : 0.3} />}
      {isHost && !winner && (
        <Button
          data-testid="room-draw-btn"
          size="lg"
          disabled={!room.options.length || isPending}
          onClick={handleDraw}
        >
          <Dices aria-hidden />
          {t(isPending ? 'drawing' : idleKey)}
        </Button>
      )}
      {!isHost && !winner && (
        <Typography variant="body-s" className="text-muted-foreground">
          {t('hostOnly')}
        </Typography>
      )}
    </section>
  )
}

export default DrawPanel
