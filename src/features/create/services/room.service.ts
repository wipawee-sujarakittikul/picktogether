import type { CreateRoomRequest, CreateRoomResponse } from '@/features/create/types'
import { request } from '@/shared/lib'

export const createRoom = (body: CreateRoomRequest) =>
  request<CreateRoomResponse>('/rooms', { method: 'POST', body })
