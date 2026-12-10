import { Moon, Sun } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useTheme } from 'next-themes'

import { Button } from '@/shared/components/ui'
import { useTranslation } from '@/shared/hooks'

const ThemeToggle = () => {
  const { resolvedTheme, setTheme } = useTheme()
  const { t } = useTranslation()
  const isDark = resolvedTheme === 'dark'
  const Icon = isDark ? Moon : Sun

  return (
    <Button
      data-testid="app-header-theme-btn"
      variant="outline"
      size="icon"
      aria-label={t('themeToggle')}
      aria-pressed={isDark}
      onClick={() => setTheme(isDark ? 'light' : 'dark')}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={resolvedTheme}
          initial={{ rotate: -90, opacity: 0, scale: 0.5 }}
          animate={{ rotate: 0, opacity: 1, scale: 1 }}
          exit={{ rotate: 90, opacity: 0, scale: 0.5 }}
          transition={{ duration: 0.18 }}
        >
          <Icon aria-hidden />
        </motion.span>
      </AnimatePresence>
    </Button>
  )
}

export default ThemeToggle
