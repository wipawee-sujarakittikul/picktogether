import { request } from '@/shared/lib'
import type { Room, VoteAnswer } from '@/shared/types'

type RoomResponse = { room: Room }

export const getRoom = (roomId: string) => request<RoomResponse>(`/rooms/${roomId}`)

export const createParticipant = (roomId: string, body: { guestId: string; name: string }) =>
  request<RoomResponse>(`/rooms/${roomId}/join`, { method: 'POST', body })

export const createVote = (roomId: string, body: { guestId: string; answer: VoteAnswer }) =>
  request<RoomResponse>(`/rooms/${roomId}/vote`, { method: 'POST', body })

export const createOption = (
  roomId: string,
  body: { guestId: string; title: string },
  hostToken: string,
) => request<RoomResponse>(`/rooms/${roomId}/options`, { method: 'POST', body, hostToken })

export const updateOption = (roomId: string, optionId: string, hostToken: string) =>
  request<RoomResponse>(`/rooms/${roomId}/approve-option`, {
    method: 'POST',
    body: { optionId },
    hostToken,
  })

export const createDraw = (roomId: string, hostToken: string) =>
  request<RoomResponse>(`/rooms/${roomId}/draw`, { method: 'POST', body: {}, hostToken })

export const updateRoomStatus = (roomId: string, hostToken: string) =>
  request<RoomResponse>(`/rooms/${roomId}/close`, { method: 'POST', body: {}, hostToken })

export const deleteRoom = (roomId: string, hostToken: string) =>
  request<{ deleted: boolean }>(`/rooms/${roomId}`, { method: 'DELETE', hostToken })
