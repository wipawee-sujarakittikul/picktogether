import { ArrowLeft, EyeOff, Plus } from 'lucide-react'

import {
  ResultList,
  RoomStatus,
  RoomTabs,
  ShareButton,
  VoteStepper,
  WinnerCard,
} from '@/features/room/components'
import { useGetRoom } from '@/features/room/hooks'
import { getLeaderRows } from '@/features/room/utils'
import { EmptyState, Typography } from '@/shared/components'
import { Button } from '@/shared/components/ui'
import { isDrawMode } from '@/shared/constants'
import { Route } from '@/shared/enums'
import { useTranslation } from '@/shared/hooks'
import { generatePath } from '@/shared/utils'

export type ResultsPageProps = { roomId: string }

const ResultsPage = ({ roomId }: ResultsPageProps) => {
  const { t } = useTranslation()
  const { room, error } = useGetRoom(roomId)
  const roomHref = generatePath(Route.ROOM, { roomId })

  if (!room || error) return <RoomStatus error={error} />

  if (!room.results) {
    return (
      <EmptyState data-testid="room-results-hidden" icon={EyeOff} title={t('resultHidden')}>
        <Button asChild>
          <a data-testid="room-results-back-link" href={roomHref}>
            <ArrowLeft aria-hidden />
            {t('joinRoom')}
          </a>
        </Button>
      </EmptyState>
    )
  }

  const leaders =
    isDrawMode(room.votingMode) || !room.results.totalVotes ? [] : getLeaderRows(room.results)
  const isTie = leaders.length > 1
  const winner = isTie ? leaders.map((row) => row.title).join(' · ') : room.results.winner?.title
  const link = `${window.location.origin}/${generatePath(Route.ROOM_RESULTS, { roomId })}`
  const summary = [room.question, winner && `${t(isTie ? 'tie' : 'leader')}: ${winner}`, link]
    .filter(Boolean)
    .join('\n')

  return (
    <div data-testid="room-results-page" className="mx-auto flex max-w-2xl flex-col gap-6 py-2">
      <RoomTabs roomId={roomId} active="results" />
      <VoteStepper current={3} />
      <div className="flex flex-col gap-2 text-center">
        <Typography as="h1" variant="h1" weight="bold" data-testid="room-results-title">
          {t('resultsTitle')}
        </Typography>
        <Typography variant="body-l" className="break-words text-muted-foreground">
          {room.question}
        </Typography>
      </div>
      <WinnerCard title={winner} isTie={isTie} />
      {!isDrawMode(room.votingMode) && (
        <section
          data-testid="room-results-list"
          className="card-surface flex flex-col gap-4 p-5 sm:p-7"
        >
          <Typography as="h2" variant="h3" weight="bold" data-testid="room-results-list-title">
            {t('otherChoices')}
          </Typography>
          <ResultList results={room.results} />
        </section>
      )}
      <div className="grid gap-3 sm:grid-cols-3">
        <Button asChild variant="secondary">
          <a data-testid="room-results-room-link" href={roomHref}>
            <ArrowLeft aria-hidden />
            {t('joinRoom')}
          </a>
        </Button>
        <ShareButton
          data-testid="room-results-share-btn"
          text={summary}
          labelKey="shareResult"
          copiedKey="copiedResult"
        />
        <Button asChild>
          <a data-testid="room-results-create-link" href={generatePath(Route.CREATE)}>
            <Plus aria-hidden />
            {t('navCreate')}
          </a>
        </Button>
      </div>
    </div>
  )
}

export default ResultsPage
