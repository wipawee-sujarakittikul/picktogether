import { useSyncExternalStore } from 'react'

const subscribe = (onChange: () => void) => {
  window.addEventListener('hashchange', onChange)
  return () => window.removeEventListener('hashchange', onChange)
}

const getPath = () => window.location.hash.replace(/^#/, '') || '/'

export const useHashPath = () => useSyncExternalStore(subscribe, getPath)
