import { useState } from 'react'
import type { FormEvent } from 'react'

import { CircleCheck } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { toast } from 'sonner'

import {
  ChoiceVoteFields,
  RankedVoteFields,
  RatingVoteFields,
  SmartVoteFields,
  SwipeVoteFields,
  VoteSubmitButton,
} from '@/features/room/components'
import { sortByRanking } from '@/features/room/utils'
import { Typography } from '@/shared/components'
import { getVotingMode } from '@/shared/constants'
import { useTranslation } from '@/shared/hooks'
import type { TranslationKey } from '@/shared/hooks'
import { getSavedVote } from '@/shared/lib'
import type { Preference, Room, VoteAnswer } from '@/shared/types'

export type VoteFormProps = {
  room: Room
  onSubmit: (answer: VoteAnswer) => Promise<boolean>
}

const VoteForm = ({ room, onSubmit }: VoteFormProps) => {
  const { t } = useTranslation()
  const [saved] = useState(() => getSavedVote<{ answer: VoteAnswer }>(room.id)?.answer)
  const [draft, setDraft] = useState<VoteAnswer>(saved ?? {})
  const [hasVoted, setHasVoted] = useState(Boolean(saved))
  const [isPending, setIsPending] = useState(false)
  const mode = room.votingMode
  const ids = room.options.map((option) => option.id)
  const selected = draft.optionIds ?? (draft.optionId ? [draft.optionId] : [])
  const picked = selected.filter((id) => ids.includes(id))
  const scores = draft.scores ?? {}
  const preferences = draft.preferences ?? {}
  const ranking = sortByRanking(room.options, draft.ranking ?? []).map((option) => option.id)
  const likes = (draft.likes ?? []).filter((id) => ids.includes(id))
  const isLocked = hasVoted && !room.settings.allowChangeVote
  const patch = (next: VoteAnswer) => setDraft((current) => ({ ...current, ...next }))

  const buildAnswer = (): VoteAnswer | TranslationKey => {
    if (mode === 'ranked') return { ranking }
    if (mode === 'swipe') return { likes }
    if (mode === 'rating') {
      if (ids.some((id) => !scores[id])) return 'rateAll'
      return { scores: Object.fromEntries(ids.map((id) => [id, scores[id]])) }
    }
    if (mode === 'smart') {
      const entries = ids.map((id): [string, Preference] => [id, preferences[id] ?? 'okay'])
      return { preferences: Object.fromEntries(entries) }
    }
    if (!picked.length) return 'selectOne'
    if (mode === 'multi' || mode === 'schedule') return { optionIds: picked }
    return { optionId: picked[0] }
  }

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    const answer = buildAnswer()
    if (typeof answer === 'string') return toast.error(t(answer))

    setIsPending(true)
    const isSaved = await onSubmit(answer)
    if (isSaved) setHasVoted(true)
    setIsPending(false)
  }

  const renderFields = () => {
    if (mode === 'ranked') {
      return (
        <RankedVoteFields
          options={room.options}
          ranking={ranking}
          onChange={(next) => patch({ ranking: next })}
        />
      )
    }
    if (mode === 'rating') {
      return (
        <RatingVoteFields
          options={room.options}
          scores={scores}
          onChange={(next) => patch({ scores: next })}
        />
      )
    }
    if (mode === 'smart') {
      return (
        <SmartVoteFields
          options={room.options}
          preferences={preferences}
          onChange={(next) => patch({ preferences: next })}
        />
      )
    }
    if (mode === 'swipe') {
      return (
        <SwipeVoteFields
          options={room.options}
          likes={likes}
          onChange={(next) => patch({ likes: next })}
        />
      )
    }
    return (
      <ChoiceVoteFields
        options={room.options}
        selected={picked}
        isMultiple={mode === 'multi' || mode === 'schedule'}
        onChange={(next) => patch({ optionIds: next, optionId: next[0] })}
      />
    )
  }

  return (
    <form
      data-testid="room-vote-form"
      className="card-surface flex flex-col gap-4 p-5 sm:p-7"
      onSubmit={handleSubmit}
    >
      <Typography as="h2" variant="h2" weight="bold" data-testid="room-vote-title">
        {t('yourVote')}
      </Typography>
      <Typography variant="body-m" className="text-muted-foreground">
        {t(getVotingMode(mode).helpKey)}
      </Typography>
      {renderFields()}
      <AnimatePresence initial={false}>
        {hasVoted && (
          <motion.div
            data-testid="room-vote-saved"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="flex items-center gap-2 rounded-2xl bg-accent p-3 text-accent-foreground">
              <motion.span
                initial={{ scale: 0, rotate: -90 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: 'spring', bounce: 0.6, delay: 0.15 }}
              >
                <CircleCheck aria-hidden className="size-5" />
              </motion.span>
              <Typography variant="body-s" weight="semibold">
                {t('voteSaved')}
              </Typography>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      <VoteSubmitButton hasVoted={hasVoted} isPending={isPending} isDisabled={isLocked} />
    </form>
  )
}

export default VoteForm
