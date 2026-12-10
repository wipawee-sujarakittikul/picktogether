import type { ReactNode } from 'react'

import { motion } from 'motion/react'

export type AppearProps = {
  className?: string
  'data-testid'?: string
  order?: number
  children: ReactNode
}

const Appear = ({ order = 0, children, ...props }: AppearProps) => (
  <motion.div
    {...props}
    initial={{ opacity: 0, y: 18 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true }}
    transition={{ duration: 0.3, delay: Math.min(order, 10) * 0.05 }}
  >
    {children}
  </motion.div>
)

export default Appear
