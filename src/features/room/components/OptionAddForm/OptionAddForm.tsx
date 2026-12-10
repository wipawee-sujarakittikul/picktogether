import { zodResolver } from '@hookform/resolvers/zod'
import { Plus } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'

import { Typography } from '@/shared/components'
import { Button, Input } from '@/shared/components/ui'
import { useTranslation } from '@/shared/hooks'

export type OptionAddFormProps = {
  onSubmit: (title: string) => Promise<boolean>
}

const OptionAddForm = ({ onSubmit }: OptionAddFormProps) => {
  const { t } = useTranslation()
  const { register, handleSubmit, reset, formState } = useForm({
    mode: 'onChange',
    resolver: zodResolver(z.object({ title: z.string().trim().min(1) })),
    defaultValues: { title: '' },
  })

  return (
    <form
      noValidate
      data-testid="room-option-form"
      className="card-surface flex flex-col gap-3 p-5"
      onSubmit={handleSubmit(async ({ title }) => {
        if (await onSubmit(title)) reset()
      })}
    >
      <Typography as="h2" variant="h3" weight="bold" data-testid="room-option-title">
        {t('addOption')}
      </Typography>
      <div className="flex gap-2">
        <Input
          data-testid="room-option-input"
          maxLength={120}
          aria-label={t('addOptionPlaceholder')}
          placeholder={t('addOptionPlaceholder')}
          {...register('title')}
        />
        <Button
          data-testid="room-option-btn"
          type="submit"
          size="icon"
          className="size-12 shrink-0"
          aria-label={t('submitOption')}
          disabled={formState.isSubmitting}
        >
          <Plus aria-hidden />
        </Button>
      </div>
    </form>
  )
}

export default OptionAddForm
