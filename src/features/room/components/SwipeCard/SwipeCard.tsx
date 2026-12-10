import { Heart, X } from 'lucide-react'
import { motion, useMotionValue, useTransform } from 'motion/react'

import { Typography } from '@/shared/components'

const SWIPE_DISTANCE = 100

export type SwipeCardProps = {
  title: string
  progress: string
  onSwipe: (isLiked: boolean) => void
}

const SwipeCard = ({ title, progress, onSwipe }: SwipeCardProps) => {
  const x = useMotionValue(0)
  const rotate = useTransform(x, [-200, 200], [-14, 14])
  const likeOpacity = useTransform(x, [0, SWIPE_DISTANCE], [0, 1])
  const skipOpacity = useTransform(x, [-SWIPE_DISTANCE, 0], [1, 0])

  return (
    <motion.div
      data-testid="room-swipe-card"
      drag="x"
      dragSnapToOrigin
      style={{ x, rotate }}
      initial={{ scale: 0.9, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      onDragEnd={(_, info) => {
        if (Math.abs(info.offset.x) > SWIPE_DISTANCE) onSwipe(info.offset.x > 0)
      }}
      className="relative flex min-h-64 cursor-grab touch-pan-y flex-col items-center justify-center gap-3 rounded-3xl bg-secondary p-8 text-center text-secondary-foreground active:cursor-grabbing"
    >
      <motion.span aria-hidden style={{ opacity: likeOpacity }} className="absolute top-5 left-5">
        <Heart className="size-10 fill-current text-highlight" />
      </motion.span>
      <motion.span aria-hidden style={{ opacity: skipOpacity }} className="absolute top-5 right-5">
        <X className="size-10" />
      </motion.span>
      <Typography
        as="h3"
        variant="h1"
        weight="bold"
        data-testid="room-swipe-title"
        className="break-words"
      >
        {title}
      </Typography>
      <Typography variant="body-s">{progress}</Typography>
    </motion.div>
  )
}

export default SwipeCard
