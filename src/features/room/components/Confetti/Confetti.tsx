import { motion } from 'motion/react'

const COLORS = ['bg-slice-1', 'bg-slice-2', 'bg-slice-3', 'bg-slice-4', 'bg-slice-5', 'bg-slice-6']
const PIECES = Array.from({ length: 28 }, (_, index) => index)

export type ConfettiProps = { delay?: number }

const Confetti = ({ delay = 0 }: ConfettiProps) => (
  <span aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
    {PIECES.map((index) => (
      <motion.span
        key={index}
        initial={{ x: 0, y: 0, opacity: 0, rotate: 0 }}
        animate={{
          x: Math.cos(index * 2.4) * (60 + (index % 5) * 35),
          y: [0, Math.sin(index * 2.4) * 90 - 40, 180],
          opacity: [0, 1, 0],
          rotate: index * 70,
        }}
        transition={{ duration: 1.8, delay, ease: 'easeOut' }}
        className={`absolute top-1/3 left-1/2 h-3 w-2 rounded-sm ${COLORS[index % COLORS.length]}`}
      />
    ))}
  </span>
)

export default Confetti
