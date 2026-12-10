import { Star } from 'lucide-react'

import { Appear, Typography } from '@/shared/components'
import type { RoomOption } from '@/shared/types'

const SCORES = [1, 2, 3, 4, 5]

export type RatingVoteFieldsProps = {
  options: RoomOption[]
  scores: Record<string, number>
  onChange: (scores: Record<string, number>) => void
}

const RatingVoteFields = ({ options, scores, onChange }: RatingVoteFieldsProps) => (
  <div className="grid gap-3">
    {options.map((option, index) => (
      <Appear key={option.id} order={index}>
        <fieldset
          data-testid={`room-vote-rating-row-${index}`}
          className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border-2 bg-tile p-4"
        >
          <legend className="sr-only">{option.title}</legend>
          <Typography as="span" variant="body-m" weight="semibold" className="min-w-0 break-words">
            {option.title}
          </Typography>
          <div className="flex">
            {SCORES.map((score) => (
              <label
                key={score}
                className="grid size-11 cursor-pointer place-items-center rounded-full transition-transform hover:scale-125 active:scale-90 has-focus-visible:outline-3 has-focus-visible:outline-ring"
              >
                <input
                  type="radio"
                  name={`rating-${option.id}`}
                  className="sr-only"
                  data-testid={`room-vote-rating-radio-${index}-${score}`}
                  aria-label={`${score} / 5`}
                  checked={scores[option.id] === score}
                  onChange={() => onChange({ ...scores, [option.id]: score })}
                />
                <Star
                  aria-hidden
                  data-filled={score <= (scores[option.id] ?? 0)}
                  className="size-7 text-muted-foreground transition-all duration-200 data-[filled=true]:scale-110 data-[filled=true]:fill-slice-5 data-[filled=true]:text-slice-5"
                />
              </label>
            ))}
          </div>
        </fieldset>
      </Appear>
    ))}
  </div>
)

export default RatingVoteFields
