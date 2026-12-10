import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowRight, QrCode } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'

import { Typography } from '@/shared/components'
import { Button, Field, FieldError, FieldLabel, Input } from '@/shared/components/ui'
import { Route } from '@/shared/enums'
import { useTranslation } from '@/shared/hooks'
import { generatePath, navigate } from '@/shared/utils'

const extractRoomId = (value: string) => {
  const trimmed = value.trim()
  const fromLink = /room\/([A-Za-z0-9]+)/.exec(trimmed)?.[1]
  return (fromLink ?? trimmed).toUpperCase()
}

const RoomJoinForm = () => {
  const { t } = useTranslation()
  const schema = z.object({
    code: z
      .string()
      .refine((value) => /^[A-Z0-9]{4,12}$/.test(extractRoomId(value)), t('joinCodeInvalid')),
  })
  const { register, handleSubmit, formState } = useForm({
    mode: 'onChange',
    resolver: zodResolver(schema),
    defaultValues: { code: '' },
  })

  return (
    <form
      noValidate
      data-testid="home-join-form"
      className="card-surface flex flex-col gap-4 p-5 sm:p-7"
      onSubmit={handleSubmit(({ code }) =>
        navigate(generatePath(Route.ROOM, { roomId: extractRoomId(code) })),
      )}
    >
      <div className="flex items-center gap-3 rounded-2xl bg-highlight-soft p-4 text-highlight">
        <QrCode aria-hidden className="size-9 shrink-0" />
        <Typography as="h2" variant="h3" weight="bold" data-testid="home-join-title">
          {t('joinCodeTitle')}
        </Typography>
      </div>
      <Field data-invalid={Boolean(formState.errors.code)}>
        <FieldLabel htmlFor="home-join-code">{t('joinCodeLabel')}</FieldLabel>
        <Input
          id="home-join-code"
          data-testid="home-join-code-input"
          className="text-center font-semibold tracking-widest uppercase placeholder:tracking-normal placeholder:normal-case"
          autoComplete="off"
          placeholder={t('joinCodePlaceholder')}
          aria-invalid={Boolean(formState.errors.code)}
          {...register('code')}
        />
        <FieldError errors={[formState.errors.code]} />
      </Field>
      <Button
        data-testid="home-join-btn"
        type="submit"
        variant="secondary"
        className="justify-between"
      >
        {t('joinRoom')}
        <ArrowRight aria-hidden />
      </Button>
    </form>
  )
}

export default RoomJoinForm
