import { useState } from 'react'

import { toast } from 'sonner'

import { createRoom } from '@/features/create/services'
import type { CreateRoomRequest } from '@/features/create/types'
import { Route } from '@/shared/enums'
import { useShowError, useTranslation } from '@/shared/hooks'
import { setGuestName, setHostToken } from '@/shared/lib'
import { generatePath, navigate } from '@/shared/utils'

export const useCreateRoom = () => {
  const { t } = useTranslation()
  const showError = useShowError()
  const [isPending, setIsPending] = useState(false)

  const handleCreateRoom = async (body: CreateRoomRequest) => {
    setIsPending(true)

    try {
      const response = await createRoom(body)
      setHostToken(response.room.id, response.hostToken)
      setGuestName(body.hostName)
      toast.success(t('roomCreated'))
      navigate(generatePath(Route.ROOM, { roomId: response.room.id }))
    } catch (error) {
      showError(error)
      setIsPending(false)
    }
  }

  return { isPending, handleCreateRoom }
}
