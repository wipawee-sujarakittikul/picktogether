import { ArrowRight, LoaderCircle } from 'lucide-react'

import { Button } from '@/shared/components/ui'
import { useTranslation } from '@/shared/hooks'

export type VoteSubmitButtonProps = {
  hasVoted: boolean
  isPending: boolean
  isDisabled?: boolean
}

const VoteSubmitButton = ({ hasVoted, isPending, isDisabled }: VoteSubmitButtonProps) => {
  const { t } = useTranslation()

  return (
    <Button
      data-testid="room-vote-submit-btn"
      type="submit"
      size="lg"
      className="group w-full justify-between"
      disabled={isPending || isDisabled}
    >
      {t(hasVoted ? 'updateVote' : 'submitVote')}
      {isPending ? (
        <LoaderCircle aria-hidden className="animate-spin" />
      ) : (
        <ArrowRight aria-hidden className="transition-transform group-hover:translate-x-1" />
      )}
    </Button>
  )
}

export default VoteSubmitButton
