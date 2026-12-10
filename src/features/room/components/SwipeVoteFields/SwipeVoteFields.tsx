import { useState } from 'react'

import { Heart, PartyPopper, RotateCcw, X } from 'lucide-react'

import { SwipeCard } from '@/features/room/components'
import { Typography } from '@/shared/components'
import { Button } from '@/shared/components/ui'
import { useTranslation } from '@/shared/hooks'
import type { RoomOption } from '@/shared/types'

export type SwipeVoteFieldsProps = {
  options: RoomOption[]
  likes: string[]
  onChange: (likes: string[]) => void
}

const SwipeVoteFields = ({ options, likes, onChange }: SwipeVoteFieldsProps) => {
  const { t } = useTranslation()
  const [index, setIndex] = useState(0)
  const current = options[index]

  const handleSwipe = (isLiked: boolean) => {
    const others = likes.filter((id) => id !== current.id)
    onChange(isLiked ? [...others, current.id] : others)
    setIndex(index + 1)
  }

  if (!current) {
    return (
      <div className="flex min-h-64 flex-col items-center justify-center gap-3 rounded-3xl bg-secondary p-8 text-center text-secondary-foreground animate-in zoom-in-95">
        <PartyPopper aria-hidden className="size-10 animate-bounce" />
        <Typography as="h3" variant="h2" weight="bold" data-testid="room-swipe-done-title">
          {t('swipeDone')}
        </Typography>
        <Typography variant="body-s">{t('swipeDoneHint')}</Typography>
        <Button
          type="button"
          data-testid="room-swipe-restart-btn"
          variant="outline"
          onClick={() => setIndex(0)}
        >
          <RotateCcw aria-hidden />
          {t('restart')}
        </Button>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <SwipeCard
        key={current.id}
        title={current.title}
        progress={`${index + 1} / ${options.length}`}
        onSwipe={handleSwipe}
      />
      <div className="flex justify-center gap-6">
        <Button
          type="button"
          data-testid="room-swipe-skip-btn"
          variant="outline"
          size="icon"
          className="size-16 rounded-full"
          aria-label={t('skip')}
          onClick={() => handleSwipe(false)}
        >
          <X aria-hidden className="size-7" />
        </Button>
        <Button
          type="button"
          data-testid="room-swipe-like-btn"
          size="icon"
          className="size-16 rounded-full"
          aria-label={t('likeAction')}
          onClick={() => handleSwipe(true)}
        >
          <Heart aria-hidden className="size-7" />
        </Button>
      </div>
    </div>
  )
}

export default SwipeVoteFields
