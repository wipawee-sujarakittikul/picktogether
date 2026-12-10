import { Typography } from '@/shared/components'
import { VOTING_MODES } from '@/shared/constants'
import { useTranslation } from '@/shared/hooks'
import type { VotingMode } from '@/shared/types'

export type ModePickerProps = {
  value: VotingMode
  onChange: (value: VotingMode) => void
}

const ModePicker = ({ value, onChange }: ModePickerProps) => {
  const { t } = useTranslation()

  return (
    <fieldset data-testid="create-mode" className="grid gap-3 sm:grid-cols-2">
      <legend className="mb-3">
        <Typography as="span" variant="body-s" weight="semibold">
          {t('modeLabel')}
        </Typography>
      </legend>
      {VOTING_MODES.map(({ id, labelKey, helpKey, icon: Icon }) => (
        <label key={id} className="choice items-start">
          <input
            type="radio"
            name="votingMode"
            className="sr-only"
            data-testid={`create-mode-radio-${id}`}
            checked={value === id}
            onChange={() => onChange(id)}
          />
          <Icon aria-hidden className="mt-0.5 shrink-0 text-highlight" />
          <span className="flex flex-col">
            <Typography as="span" variant="body-s" weight="bold">
              {t(labelKey)}
            </Typography>
            <Typography as="span" variant="caption" className="opacity-80">
              {t(helpKey)}
            </Typography>
          </span>
        </label>
      ))}
    </fieldset>
  )
}

export default ModePicker
