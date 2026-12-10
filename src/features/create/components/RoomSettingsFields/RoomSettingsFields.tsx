import { ChevronDown, Settings2 } from 'lucide-react'
import { Controller, useFormContext } from 'react-hook-form'

import { SelectField } from '@/features/create/components'
import type { RoomFormFields } from '@/features/create/utils'
import { Typography } from '@/shared/components'
import { Field, FieldLabel, Switch } from '@/shared/components/ui'
import { useTranslation } from '@/shared/hooks'

const TOGGLES = [
  { name: 'showResultsDuringVoting', labelKey: 'showResults' },
  { name: 'allowChangeVote', labelKey: 'allowChange' },
] as const

const RoomSettingsFields = () => {
  const { t } = useTranslation()
  const { control } = useFormContext<RoomFormFields>()

  return (
    <details
      data-testid="create-settings"
      className="group rounded-2xl border px-4 py-3 [&[open]>div]:animate-in [&[open]>div]:fade-in [&[open]>div]:slide-in-from-top-2"
    >
      <summary data-testid="create-settings-btn" className="flex list-none items-center gap-2 py-1">
        <Settings2 aria-hidden className="size-5" />
        <Typography as="span" variant="body-m" weight="semibold" className="flex-1">
          {t('advanced')}
        </Typography>
        <ChevronDown aria-hidden className="size-5 transition-transform group-open:rotate-180" />
      </summary>
      <div className="flex flex-col gap-5 pt-4 pb-2">
        <Controller
          control={control}
          name="optionsPolicy"
          render={({ field }) => (
            <SelectField
              id="create-policy"
              label={t('optionsPolicy')}
              value={field.value}
              items={[
                { id: 'everyone', label: t('policyEveryone') },
                { id: 'host', label: t('policyHost') },
                { id: 'approval', label: t('policyApproval') },
              ]}
              onChange={field.onChange}
            />
          )}
        />
        {TOGGLES.map(({ name, labelKey }) => (
          <Controller
            key={name}
            control={control}
            name={name}
            render={({ field }) => (
              <Field orientation="horizontal">
                <Switch
                  id={`create-${name}`}
                  data-testid={`create-${name}-switch`}
                  checked={field.value}
                  onCheckedChange={field.onChange}
                />
                <FieldLabel htmlFor={`create-${name}`}>{t(labelKey)}</FieldLabel>
              </Field>
            )}
          />
        ))}
        <Controller
          control={control}
          name="expiresHours"
          render={({ field }) => (
            <SelectField
              id="create-expires"
              label={t('expiration')}
              value={field.value}
              items={[
                { id: '24', label: t('hours24') },
                { id: '168', label: t('days7') },
                { id: '720', label: t('days30') },
              ]}
              onChange={field.onChange}
            />
          )}
        />
      </div>
    </details>
  )
}

export default RoomSettingsFields
