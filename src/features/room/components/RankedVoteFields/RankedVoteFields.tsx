import { ChevronDown, ChevronUp, GripVertical } from 'lucide-react'
import { Reorder } from 'motion/react'

import { moveItem, sortByRanking } from '@/features/room/utils'
import { Typography } from '@/shared/components'
import { Button } from '@/shared/components/ui'
import { useTranslation } from '@/shared/hooks'
import type { RoomOption } from '@/shared/types'

export type RankedVoteFieldsProps = {
  options: RoomOption[]
  ranking: string[]
  onChange: (ranking: string[]) => void
}

const RankedVoteFields = ({ options, ranking, onChange }: RankedVoteFieldsProps) => {
  const { t } = useTranslation()
  const ordered = sortByRanking(options, ranking)
  const ids = ordered.map((option) => option.id)

  return (
    <Reorder.Group axis="y" values={ids} onReorder={onChange} className="flex flex-col gap-3">
      {ordered.map((option, index) => (
        <Reorder.Item
          key={option.id}
          value={option.id}
          data-testid={`room-vote-rank-row-${index}`}
          whileDrag={{ scale: 1.03 }}
          className="flex min-h-14 cursor-grab touch-none items-center gap-3 rounded-2xl border-2 bg-tile py-2 pr-2 pl-3 active:cursor-grabbing"
        >
          <GripVertical aria-hidden className="size-5 shrink-0 text-muted-foreground" />
          <span className="grid size-8 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground">
            {index + 1}
          </span>
          <Typography
            as="span"
            variant="body-m"
            weight="semibold"
            className="min-w-0 flex-1 break-words"
          >
            {option.title}
          </Typography>
          <Button
            type="button"
            data-testid={`room-vote-rank-up-btn-${index}`}
            variant="ghost"
            size="icon"
            aria-label={`${t('moveUp')}: ${option.title}`}
            disabled={index === 0}
            onClick={() => onChange(moveItem(ids, index, index - 1))}
          >
            <ChevronUp aria-hidden />
          </Button>
          <Button
            type="button"
            data-testid={`room-vote-rank-down-btn-${index}`}
            variant="ghost"
            size="icon"
            aria-label={`${t('moveDown')}: ${option.title}`}
            disabled={index === ids.length - 1}
            onClick={() => onChange(moveItem(ids, index, index + 1))}
          >
            <ChevronDown aria-hidden />
          </Button>
        </Reorder.Item>
      ))}
    </Reorder.Group>
  )
}

export default RankedVoteFields
