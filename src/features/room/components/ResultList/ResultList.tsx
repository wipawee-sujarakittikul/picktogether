import { CircleAlert, Trophy } from 'lucide-react'
import { motion } from 'motion/react'

import { getLeaderRows, getResultValue } from '@/features/room/utils'
import { Typography } from '@/shared/components'
import { useTranslation } from '@/shared/hooks'
import type { ResultRow, Results } from '@/shared/types'

export type ResultListProps = { results: Results }

const ResultList = ({ results }: ResultListProps) => {
  const { t } = useTranslation()
  const max = Math.max(1, ...results.rows.map(getResultValue))
  const isTie = getLeaderRows(results).length > 1
  const toLabel = (row: ResultRow) => {
    if (results.mode === 'rating') return `${t('resultAverage')}: ${getResultValue(row)}/5`
    if (results.mode === 'smart') return `${t('resultScore')}: ${getResultValue(row)}%`
    if (results.mode === 'ranked') return `${t('resultScore')}: ${getResultValue(row)}`
    return `${row.count} ${t('resultVotes')}`
  }

  if (!results.totalVotes) {
    return (
      <Typography variant="body-s" className="text-muted-foreground">
        {t('noVotes')}
      </Typography>
    )
  }

  return (
    <ol className="flex flex-col gap-3">
      {results.rows.map((row, index) => {
        const isLeader = getResultValue(row) === max
        const LeaderIcon = isTie ? CircleAlert : Trophy

        return (
          <motion.li
            layout
            key={row.optionId}
            data-testid={`room-result-row-${index}`}
            initial={{ opacity: 0, x: -24 }}
            animate={{ opacity: 1, x: 0 }}
            whileHover={{ y: -2 }}
            transition={{ delay: index * 0.08 }}
            data-leader={isLeader}
            className="tile flex items-start gap-3 p-3 data-[leader=true]:border-highlight"
          >
            <span
              data-leader={isLeader}
              className="grid size-9 shrink-0 place-items-center rounded-full bg-secondary font-extrabold text-secondary-foreground data-[leader=true]:bg-highlight data-[leader=true]:text-primary-foreground"
            >
              {isLeader ? <LeaderIcon aria-hidden className="size-4" /> : index + 1}
            </span>
            <div className="min-w-0 flex-1">
              <Typography variant="body-m" weight="bold" className="break-words">
                {row.title}
              </Typography>
              <Typography variant="caption" className="mb-2 text-muted-foreground">
                {toLabel(row)}
                {isLeader && isTie && ` · ${t('tie')}`}
              </Typography>
              <div className="h-2 overflow-hidden rounded-full bg-muted">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${(getResultValue(row) / max) * 100}%` }}
                  transition={{ duration: 0.6, delay: 0.15 + index * 0.08, ease: 'easeOut' }}
                  data-leader={isLeader}
                  className="h-full rounded-full bg-primary data-[leader=true]:bg-highlight"
                />
              </div>
            </div>
          </motion.li>
        )
      })}
    </ol>
  )
}

export default ResultList
