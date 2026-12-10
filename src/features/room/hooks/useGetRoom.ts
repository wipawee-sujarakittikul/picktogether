import { useCallback, useEffect, useState } from 'react'

import { getRoom } from '@/features/room/services'
import { ApiError } from '@/shared/lib'
import type { Room } from '@/shared/types'

const REFRESH_INTERVAL_MS = 5000
const FATAL_STATUSES = [404, 410]

export const useGetRoom = (roomId: string) => {
  const [room, setRoom] = useState<Room | null>(null)
  const [error, setError] = useState<ApiError | null>(null)

  const refresh = useCallback(async () => {
    try {
      const response = await getRoom(roomId)
      setError(null)
      setRoom((current) =>
        JSON.stringify(current) === JSON.stringify(response.room) ? current : response.room,
      )
    } catch (cause) {
      if (cause instanceof ApiError) setError(cause)
    }
  }, [roomId])

  useEffect(() => {
    const first = window.setTimeout(refresh, 0)
    const timer = window.setInterval(refresh, REFRESH_INTERVAL_MS)

    return () => {
      window.clearTimeout(first)
      window.clearInterval(timer)
    }
  }, [refresh])

  const isFatal = Boolean(error) && (!room || FATAL_STATUSES.includes(error?.status ?? 0))

  return { room, error: isFatal ? error : null, setRoom }
}
