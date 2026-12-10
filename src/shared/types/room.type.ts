export type VotingMode =
  | 'poll'
  | 'multi'
  | 'swipe'
  | 'ranked'
  | 'rating'
  | 'smart'
  | 'random'
  | 'wheel'
  | 'this-or-that'
  | 'schedule'

export type Category =
  | 'food'
  | 'movies'
  | 'travel'
  | 'activities'
  | 'games'
  | 'shopping'
  | 'dates'
  | 'schedule'
  | 'custom'

export type Preference = 'must' | 'like' | 'okay' | 'avoid'

export type RoomOption = {
  id: string
  title: string
  description: string
}

export type ResultRow = {
  optionId: string
  title: string
  count: number
  score: number
  average: number | null
}

export type Results = {
  mode: VotingMode
  totalVotes: number
  rows: ResultRow[]
  winner: { title: string } | null
  draw: { option: { id: string; title: string } } | null
}

export type Participant = { id: string; name: string }

export type Room = {
  id: string
  question: string
  category: Category
  votingMode: VotingMode
  status: 'open' | 'closed'
  expiresAt: string
  settings: {
    optionsPolicy: 'host' | 'everyone' | 'approval'
    allowChangeVote: boolean
  }
  options: RoomOption[]
  pendingOptionItems: RoomOption[]
  participants: Participant[]
  participantCount: number
  voteCount: number
  results?: Results
}

export type VoteAnswer = {
  optionId?: string
  optionIds?: string[]
  likes?: string[]
  ranking?: string[]
  scores?: Record<string, number>
  preferences?: Record<string, Preference>
}
