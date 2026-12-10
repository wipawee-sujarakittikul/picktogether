import type { Category, VotingMode } from '@/shared/types'

export type CreateRoomRequest = {
  question: string
  category: Category
  votingMode: VotingMode
  options: string[]
  hostName: string
  guestId: string
  contentLanguage: string
  settings: {
    optionsPolicy: string
    showResultsDuringVoting: boolean
    allowChangeVote: boolean
    expiresHours: number
  }
}

export type CreateRoomResponse = { room: { id: string }; hostToken: string }
