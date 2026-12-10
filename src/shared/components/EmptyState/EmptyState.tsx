import type { ReactNode } from 'react'

import type { LucideIcon } from 'lucide-react'
import { motion } from 'motion/react'

import { Typography } from '@/shared/components'

export type EmptyStateProps = {
  'data-testid': string
  icon: LucideIcon
  title: string
  children: ReactNode
}

const EmptyState = ({ icon: Icon, title, children, ...props }: EmptyStateProps) => (
  <section
    {...props}
    className="mx-auto flex max-w-md flex-col items-center gap-4 py-16 text-center"
  >
    <motion.span
      initial={{ scale: 0 }}
      animate={{ scale: 1, y: [0, -8, 0] }}
      transition={{ y: { duration: 2.4, repeat: Infinity } }}
      className="grid size-20 place-items-center rounded-full bg-secondary text-secondary-foreground"
    >
      <Icon aria-hidden className="size-9" />
    </motion.span>
    <Typography as="h1" variant="h2" weight="bold" data-testid={`${props['data-testid']}-title`}>
      {title}
    </Typography>
    {children}
  </section>
)

export default EmptyState
