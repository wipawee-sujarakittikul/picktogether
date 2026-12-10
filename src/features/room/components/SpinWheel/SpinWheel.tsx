import { Triangle } from 'lucide-react'
import { motion } from 'motion/react'

import type { RoomOption } from '@/shared/types'

const SLICE_CLASSES = [
  'fill-slice-1',
  'fill-slice-2',
  'fill-slice-3',
  'fill-slice-4',
  'fill-slice-5',
  'fill-slice-6',
]

const point = (degrees: number) => {
  const radians = ((degrees - 90) * Math.PI) / 180
  return `${100 + 98 * Math.cos(radians)} ${100 + 98 * Math.sin(radians)}`
}

export type SpinWheelProps = {
  options: RoomOption[]
  winnerId?: string
}

const SpinWheel = ({ options, winnerId }: SpinWheelProps) => {
  const size = 360 / Math.max(1, options.length)
  const winner = options.findIndex((option) => option.id === winnerId)
  const rotate = winner < 0 ? 0 : 360 * 5 - (winner + 0.5) * size

  return (
    <div data-testid="room-wheel" className="relative mx-auto w-full max-w-72 pt-3">
      <Triangle
        aria-hidden
        className="absolute top-0 left-1/2 z-10 size-7 -translate-x-1/2 rotate-180 fill-highlight text-highlight"
      />
      <motion.svg
        aria-hidden
        viewBox="0 0 200 200"
        initial={{ rotate: 0 }}
        animate={{ rotate }}
        transition={{ duration: 3, ease: [0.15, 0.9, 0.2, 1] }}
      >
        <circle cx="100" cy="100" r="98" className="fill-slice-1" />
        {options.length > 1 &&
          options.map((option, index) => (
            <path
              key={option.id}
              d={`M100 100 L${point(index * size)} A98 98 0 ${size > 180 ? 1 : 0} 1 ${point((index + 1) * size)} Z`}
              className={SLICE_CLASSES[index % SLICE_CLASSES.length]}
            />
          ))}
        {options.map((option, index) => (
          <text
            key={option.id}
            x="150"
            y="103"
            textAnchor="middle"
            transform={`rotate(${(index + 0.5) * size - 90} 100 100)`}
            className="fill-primary-foreground text-[9px] font-bold dark:fill-foreground"
          >
            {option.title.slice(0, 12)}
          </text>
        ))}
        <circle cx="100" cy="100" r="18" className="fill-card" />
      </motion.svg>
    </div>
  )
}

export default SpinWheel
