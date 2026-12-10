import { StrictMode } from 'react'

import { MotionConfig } from 'motion/react'
import { ThemeProvider } from 'next-themes'
import { createRoot } from 'react-dom/client'

import './globals.css'
import { Toaster } from '@/shared/components/ui'
import { I18nProvider } from '@/shared/providers'

import App from './App'

createRoot(document.getElementById('root') as HTMLElement).render(
  <StrictMode>
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
      <MotionConfig reducedMotion="user">
        <I18nProvider>
          <App />
          <Toaster position="top-center" richColors />
        </I18nProvider>
      </MotionConfig>
    </ThemeProvider>
  </StrictMode>,
)
