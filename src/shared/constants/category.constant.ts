import {
  CalendarDays,
  Clapperboard,
  Gamepad2,
  Gift,
  Heart,
  Plane,
  Sparkles,
  Target,
  UtensilsCrossed,
} from 'lucide-react'

import type { Category } from '@/shared/types'

export const CATEGORIES = [
  { id: 'food', labelKey: 'catFood', textKey: 'catFoodText', icon: UtensilsCrossed },
  { id: 'movies', labelKey: 'catMovies', textKey: 'catMoviesText', icon: Clapperboard },
  { id: 'travel', labelKey: 'catTravel', textKey: 'catTravelText', icon: Plane },
  { id: 'activities', labelKey: 'catActivities', textKey: 'catActivitiesText', icon: Target },
  { id: 'games', labelKey: 'catGames', textKey: 'catGamesText', icon: Gamepad2 },
  { id: 'shopping', labelKey: 'catShopping', textKey: 'catShoppingText', icon: Gift },
  { id: 'dates', labelKey: 'catDates', textKey: 'catDatesText', icon: Heart },
  { id: 'schedule', labelKey: 'catSchedule', textKey: 'catScheduleText', icon: CalendarDays },
  { id: 'custom', labelKey: 'catCustom', textKey: 'customCategoryText', icon: Sparkles },
] as const satisfies { id: Category; labelKey: string; textKey: string; icon: typeof Gift }[]

export const getCategory = (id: string) =>
  CATEGORIES.find((category) => category.id === id) ?? CATEGORIES[CATEGORIES.length - 1]
