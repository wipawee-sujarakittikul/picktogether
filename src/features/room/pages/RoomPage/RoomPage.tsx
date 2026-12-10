import { ArrowRight, EyeOff, Lock, Trash2, Trophy } from 'lucide-react'
import { toast } from 'sonner'

import {
  DrawPanel,
  OptionAddForm,
  ParticipantJoinForm,
  ParticipantList,
  PendingOptionList,
  ResultList,
  RoomHeader,
  RoomStatus,
  RoomTabs,
  VoteForm,
  VoteStepper,
} from '@/features/room/components'
import { useGetRoom, useUpdateRoom } from '@/features/room/hooks'
import { ConfirmButton, EmptyState, Typography } from '@/shared/components'
import { Button } from '@/shared/components/ui'
import { isDrawMode } from '@/shared/constants'
import { Route } from '@/shared/enums'
import { useTranslation } from '@/shared/hooks'
import { getGuestId, getHostToken, getSavedVote } from '@/shared/lib'
import { copyText, generatePath } from '@/shared/utils'

export type RoomPageProps = { roomId: string }

const RoomPage = ({ roomId }: RoomPageProps) => {
  const { t } = useTranslation()
  const { room, error, setRoom } = useGetRoom(roomId)
  const actions = useUpdateRoom(roomId, setRoom)

  if (!room || error) return <RoomStatus error={error} />

  const isHost = Boolean(getHostToken(roomId))
  const isJoined = room.participants.some((participant) => participant.id === getGuestId())
  const isClosed = room.status === 'closed'
  const canAdd = isJoined && !isClosed && (room.settings.optionsPolicy !== 'host' || isHost)
  const resultsHref = generatePath(Route.ROOM_RESULTS, { roomId })
  const handleInvite = async () => {
    const link = `${window.location.origin}/${generatePath(Route.ROOM, { roomId })}`
    if (await copyText(link, t('roomLinkPrompt'))) toast.success(t('copiedShare'))
  }
  const getStep = () => {
    if (isClosed || room.results?.draw) return 3
    if (!isJoined) return 0
    return getSavedVote(roomId) ? 2 : 1
  }

  const renderMain = () => {
    if (!isJoined) return <ParticipantJoinForm onSubmit={actions.handleJoin} />
    if (isClosed) {
      return (
        <EmptyState data-testid="room-closed" icon={Trophy} title={t('closed')}>
          <Button asChild size="lg">
            <a data-testid="room-closed-results-link" href={resultsHref}>
              {t('viewResults')}
              <ArrowRight aria-hidden />
            </a>
          </Button>
        </EmptyState>
      )
    }
    if (isDrawMode(room.votingMode)) {
      return <DrawPanel room={room} isHost={isHost} onDraw={actions.handleDraw} />
    }
    return <VoteForm key={room.id} room={room} onSubmit={actions.handleVote} />
  }

  return (
    <div data-testid="room-page" className="flex flex-col gap-6 py-2">
      <RoomHeader room={room} />
      <RoomTabs roomId={roomId} active="vote" />
      <VoteStepper current={getStep()} />
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <div className="min-w-0">{renderMain()}</div>
        <aside className="flex min-w-0 flex-col gap-4">
          <ParticipantList participants={room.participants} onInvite={handleInvite} />
          {canAdd && <OptionAddForm onSubmit={actions.handleAddOption} />}
          {isHost && room.pendingOptionItems.length > 0 && (
            <PendingOptionList
              options={room.pendingOptionItems}
              onApprove={actions.handleApprove}
            />
          )}
          <section data-testid="room-live" className="card-surface flex flex-col gap-3 p-5">
            <Typography as="h2" variant="h3" weight="bold" data-testid="room-live-title">
              {t('viewResults')}
            </Typography>
            {room.results && !isDrawMode(room.votingMode) && <ResultList results={room.results} />}
            {!room.results && (
              <Typography variant="body-s" className="flex gap-2 text-muted-foreground">
                <EyeOff aria-hidden className="size-5 shrink-0" />
                {t('resultHidden')}
              </Typography>
            )}
            {room.results && (
              <Button asChild variant="secondary">
                <a data-testid="room-live-results-link" href={resultsHref}>
                  {t('viewResults')}
                  <ArrowRight aria-hidden />
                </a>
              </Button>
            )}
          </section>
          {isHost && !isClosed && (
            <ConfirmButton
              data-testid="room-close-btn"
              title={t('closeVoting')}
              description={t('closeConfirm')}
              onConfirm={actions.handleClose}
            >
              <Lock aria-hidden />
              {t('closeVoting')}
            </ConfirmButton>
          )}
          {isHost && (
            <ConfirmButton
              data-testid="room-delete-btn"
              title={t('deleteRoom')}
              description={t('deleteConfirm')}
              onConfirm={actions.handleDelete}
            >
              <Trash2 aria-hidden />
              {t('deleteRoom')}
            </ConfirmButton>
          )}
        </aside>
      </div>
    </div>
  )
}

export default RoomPage
