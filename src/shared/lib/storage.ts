const GUEST_ID_KEY = 'pt_guest_id'
const GUEST_NAME_KEY = 'pt_guest_name'

const createGuestId = () =>
  crypto.randomUUID?.() ?? `g-${Date.now()}-${Math.random().toString(36).slice(2)}`

export const getGuestId = () => {
  const saved = localStorage.getItem(GUEST_ID_KEY)
  if (saved) return saved

  const created = createGuestId()
  localStorage.setItem(GUEST_ID_KEY, created)
  return created
}

export const getGuestName = () => localStorage.getItem(GUEST_NAME_KEY) ?? ''
export const setGuestName = (name: string) => localStorage.setItem(GUEST_NAME_KEY, name)

export const getHostToken = (roomId: string) => localStorage.getItem(`pt_host_${roomId}`) ?? ''
export const setHostToken = (roomId: string, token: string) =>
  localStorage.setItem(`pt_host_${roomId}`, token)

export const getSavedVote = <T>(roomId: string): T | null => {
  try {
    return JSON.parse(localStorage.getItem(`pt_vote_${roomId}_${getGuestId()}`) ?? 'null')
  } catch {
    return null
  }
}

export const setSavedVote = (roomId: string, vote: unknown) =>
  localStorage.setItem(`pt_vote_${roomId}_${getGuestId()}`, JSON.stringify(vote))
