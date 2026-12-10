import { Ban, Heart, Meh, ShieldCheck } from 'lucide-react'

import { Appear, Typography } from '@/shared/components'
import { useTranslation } from '@/shared/hooks'
import type { Preference, RoomOption } from '@/shared/types'

const PREFERENCES = [
  { id: 'must', icon: ShieldCheck },
  { id: 'like', icon: Heart },
  { id: 'okay', icon: Meh },
  { id: 'avoid', icon: Ban },
] as const

export type SmartVoteFieldsProps = {
  options: RoomOption[]
  preferences: Record<string, Preference>
  onChange: (preferences: Record<string, Preference>) => void
}

const SmartVoteFields = ({ options, preferences, onChange }: SmartVoteFieldsProps) => {
  const { t } = useTranslation()

  return (
    <div className="grid gap-3">
      {options.map((option, index) => (
        <Appear key={option.id} order={index}>
          <fieldset
            data-testid={`room-vote-smart-row-${index}`}
            className="rounded-2xl border-2 bg-tile p-4"
          >
            <legend className="sr-only">{option.title}</legend>
            <Typography variant="body-m" weight="semibold" className="mb-3 break-words">
              {option.title}
            </Typography>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {PREFERENCES.map(({ id, icon: Icon }) => (
                <label key={id} className="choice min-h-12 flex-col justify-center gap-1 px-2 py-2">
                  <input
                    type="radio"
                    name={`smart-${option.id}`}
                    className="sr-only"
                    data-testid={`room-vote-smart-radio-${index}-${id}`}
                    checked={(preferences[option.id] ?? 'okay') === id}
                    onChange={() => onChange({ ...preferences, [option.id]: id })}
                  />
                  <Icon aria-hidden className="size-5" />
                  <Typography as="span" variant="caption" weight="semibold" className="text-center">
                    {t(id)}
                  </Typography>
                </label>
              ))}
            </div>
          </fieldset>
        </Appear>
      ))}
    </div>
  )
}

export default SmartVoteFields
