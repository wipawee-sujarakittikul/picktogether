import { z } from 'zod'

import { isDrawMode } from '@/shared/constants'
import type { TranslationKey } from '@/shared/hooks'

export const toOptionTitles = (options: { title: string }[]) =>
  options.map(({ title }) => title.trim()).filter(Boolean)

export const buildRoomFormSchema = (t: (key: TranslationKey) => string) =>
  z
    .object({
      question: z.string().trim().min(1, t('questionRequired')),
      category: z.enum([
        'food',
        'movies',
        'travel',
        'activities',
        'games',
        'shopping',
        'dates',
        'schedule',
        'custom',
      ]),
      votingMode: z.enum([
        'poll',
        'multi',
        'swipe',
        'ranked',
        'rating',
        'smart',
        'random',
        'wheel',
        'this-or-that',
        'schedule',
      ]),
      options: z.array(z.object({ title: z.string() })),
      hostName: z.string(),
      contentLanguage: z.string(),
      optionsPolicy: z.string(),
      showResultsDuringVoting: z.boolean(),
      allowChangeVote: z.boolean(),
      expiresHours: z.string(),
    })
    .superRefine(({ votingMode, options }, context) => {
      const count = toOptionTitles(options).length
      const fail = (key: TranslationKey) =>
        context.addIssue({ code: 'custom', path: ['options'], message: t(key) })

      if (votingMode === 'this-or-that' && count !== 2) return fail('thisOrThatNeedsTwo')
      if (!isDrawMode(votingMode) && count < 2) fail('addAtLeastTwo')
    })

export type RoomFormFields = z.infer<ReturnType<typeof buildRoomFormSchema>>
