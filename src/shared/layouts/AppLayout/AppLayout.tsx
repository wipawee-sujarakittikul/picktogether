import type { ReactNode } from 'react'

import { motion } from 'motion/react'

import { AppHeader, MobileNav, Typography } from '@/shared/components'
import { useTranslation } from '@/shared/hooks'

export type AppLayoutProps = {
  pageKey: string
  children: ReactNode
}

const AppLayout = ({ pageKey, children }: AppLayoutProps) => {
  const { t } = useTranslation()

  return (
    <div
      data-testid="app-layout"
      className="relative isolate flex min-h-dvh flex-col overflow-x-clip"
    >
      <motion.div
        aria-hidden
        initial={{ y: '-30%', opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        className="absolute -top-72 -left-1/4 -z-10 h-[34rem] w-[150%] rounded-b-[50%] bg-wash"
      />
      <AppHeader />
      <motion.main
        key={pageKey}
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.28 }}
        className="mx-auto w-full max-w-6xl flex-1 px-4 pb-12 sm:px-6"
      >
        {children}
      </motion.main>
      <footer className="px-4 pt-4 pb-28 text-center text-muted-foreground md:pb-8">
        <Typography variant="caption">{t('footerNote')}</Typography>
      </footer>
      <MobileNav />
    </div>
  )
}

export default AppLayout
