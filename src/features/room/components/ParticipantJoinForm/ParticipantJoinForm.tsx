import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowRight } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'

import { Typography } from '@/shared/components'
import { Button, Field, FieldError, FieldLabel, Input } from '@/shared/components/ui'
import { useTranslation } from '@/shared/hooks'
import { getGuestName } from '@/shared/lib'

export type ParticipantJoinFormProps = {
  onSubmit: (name: string) => Promise<boolean>
}

const ParticipantJoinForm = ({ onSubmit }: ParticipantJoinFormProps) => {
  const { t } = useTranslation()
  const { register, handleSubmit, formState } = useForm({
    mode: 'onChange',
    resolver: zodResolver(z.object({ name: z.string().trim().min(1, t('nameLabel')) })),
    defaultValues: { name: getGuestName() },
  })

  return (
    <form
      noValidate
      data-testid="room-join-form"
      className="card-surface flex flex-col gap-4 p-5 sm:p-7"
      onSubmit={handleSubmit(async ({ name }) => void (await onSubmit(name)))}
    >
      <Typography as="h2" variant="h2" weight="bold" data-testid="room-join-title">
        {t('joinRoom')}
      </Typography>
      <Typography variant="body-m" className="text-muted-foreground">
        {t('joinPrompt')}
      </Typography>
      <Field data-invalid={Boolean(formState.errors.name)}>
        <FieldLabel htmlFor="room-join-name">{t('nameLabel')}</FieldLabel>
        <Input
          id="room-join-name"
          data-testid="room-join-name-input"
          maxLength={36}
          placeholder={t('namePlaceholder')}
          aria-invalid={Boolean(formState.errors.name)}
          {...register('name')}
        />
        <FieldError errors={[formState.errors.name]} />
      </Field>
      <Button
        data-testid="room-join-btn"
        type="submit"
        size="lg"
        className="justify-between"
        disabled={formState.isSubmitting}
      >
        {t('joinButton')}
        <ArrowRight aria-hidden />
      </Button>
    </form>
  )
}

export default ParticipantJoinForm
