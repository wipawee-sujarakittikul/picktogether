import { toast } from 'sonner'

import {
  createDraw,
  createOption,
  createParticipant,
  createVote,
  deleteRoom,
  updateOption,
  updateRoomStatus,
} from '@/features/room/services'
import { Route } from '@/shared/enums'
import { useShowError, useTranslation } from '@/shared/hooks'
import type { TranslationKey } from '@/shared/hooks'
import { getGuestId, getHostToken, setGuestName, setSavedVote } from '@/shared/lib'
import type { Room, VoteAnswer } from '@/shared/types'
import { generatePath, navigate } from '@/shared/utils'

export const useUpdateRoom = (roomId: string, onUpdate: (room: Room) => void) => {
  const { t } = useTranslation()
  const showError = useShowError()
  const hostToken = getHostToken(roomId)

  const run = async (action: () => Promise<{ room: Room }>, messageKey?: TranslationKey) => {
    try {
      const response = await action()
      onUpdate(response.room)
      if (messageKey) toast.success(t(messageKey))
      return true
    } catch (error) {
      showError(error)
      return false
    }
  }

  const handleJoin = (name: string) =>
    run(async () => {
      const response = await createParticipant(roomId, { guestId: getGuestId(), name })
      setGuestName(name)
      return response
    }, 'joinRoom')

  const handleVote = (answer: VoteAnswer) =>
    run(async () => {
      const response = await createVote(roomId, { guestId: getGuestId(), answer })
      setSavedVote(roomId, { answer })
      return response
    }, 'voteSaved')

  const handleAddOption = (title: string) =>
    run(async () => {
      const response = await createOption(roomId, { guestId: getGuestId(), title }, hostToken)
      const isPendingApproval = !hostToken && response.room.settings.optionsPolicy === 'approval'
      toast.success(t(isPendingApproval ? 'pendingApproval' : 'optionAdded'))
      return response
    })

  const handleApprove = (optionId: string) =>
    run(() => updateOption(roomId, optionId, hostToken), 'optionAdded')

  const handleDraw = () => run(() => createDraw(roomId, hostToken))

  const handleClose = async () => {
    const isClosed = await run(() => updateRoomStatus(roomId, hostToken))
    if (isClosed) navigate(generatePath(Route.ROOM_RESULTS, { roomId }))
  }

  const handleDelete = async () => {
    try {
      await deleteRoom(roomId, hostToken)
      toast.success(t('roomDeleted'))
      navigate(generatePath(Route.HOME))
    } catch (error) {
      showError(error)
    }
  }

  return {
    handleJoin,
    handleVote,
    handleAddOption,
    handleApprove,
    handleDraw,
    handleClose,
    handleDelete,
  }
}
