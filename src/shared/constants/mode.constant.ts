import {
  CalendarCheck,
  CircleCheck,
  Dices,
  FerrisWheel,
  GalleryHorizontal,
  ListChecks,
  ListOrdered,
  Scale,
  Sparkles,
  Star,
} from 'lucide-react'

import type { VotingMode } from '@/shared/types'

export const VOTING_MODES = [
  { id: 'poll', labelKey: 'modePoll', helpKey: 'pollHelp', icon: CircleCheck },
  { id: 'multi', labelKey: 'modeMulti', helpKey: 'multiHelp', icon: ListChecks },
  { id: 'swipe', labelKey: 'modeSwipe', helpKey: 'swipeHelp', icon: GalleryHorizontal },
  { id: 'ranked', labelKey: 'modeRanked', helpKey: 'rankHelp', icon: ListOrdered },
  { id: 'rating', labelKey: 'modeRating', helpKey: 'ratingHelp', icon: Star },
  { id: 'smart', labelKey: 'modeSmart', helpKey: 'smartHelp', icon: Sparkles },
  { id: 'random', labelKey: 'modeRandom', helpKey: 'randomHint', icon: Dices },
  { id: 'wheel', labelKey: 'modeWheel', helpKey: 'spinHint', icon: FerrisWheel },
  { id: 'this-or-that', labelKey: 'modeThisOrThat', helpKey: 'pollHelp', icon: Scale },
  { id: 'schedule', labelKey: 'modeSchedule', helpKey: 'scheduleHelp', icon: CalendarCheck },
] as const satisfies {
  id: VotingMode
  labelKey: string
  helpKey: string
  icon: typeof Star
}[]

export const getVotingMode = (id: string) =>
  VOTING_MODES.find((mode) => mode.id === id) ?? VOTING_MODES[0]

export const isDrawMode = (mode: VotingMode) => mode === 'random' || mode === 'wheel'
