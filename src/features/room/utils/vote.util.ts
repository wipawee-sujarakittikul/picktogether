import type { ResultRow, Results } from '@/shared/types'

export const sortByRanking = <T extends { id: string }>(items: T[], ranking: string[]) => {
  const position = (id: string) => {
    const index = ranking.indexOf(id)
    return index === -1 ? ranking.length : index
  }

  return [...items].sort((first, second) => position(first.id) - position(second.id))
}

export const moveItem = <T>(items: T[], from: number, to: number) => {
  const next = [...items]
  next.splice(to, 0, ...next.splice(from, 1))
  return next
}

export const getResultValue = (row: ResultRow) => row.average ?? (row.score || row.count)

export const getLeaderRows = (results: Results) => {
  const max = Math.max(1, ...results.rows.map(getResultValue))
  return results.rows.filter((row) => getResultValue(row) === max)
}
