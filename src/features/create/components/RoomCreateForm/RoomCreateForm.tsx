import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowRight, LoaderCircle } from 'lucide-react'
import { Controller, FormProvider, useForm, useWatch } from 'react-hook-form'

import {
  ModePicker,
  OptionListInput,
  RoomSettingsFields,
  SelectField,
} from '@/features/create/components'
import type { CreateRoomRequest } from '@/features/create/types'
import { buildRoomFormSchema, toOptionTitles } from '@/features/create/utils'
import type { RoomFormFields } from '@/features/create/utils'
import {
  Button,
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
  Input,
} from '@/shared/components/ui'
import { CATEGORIES, CONTENT_LANGUAGES, getCategory, isDrawMode } from '@/shared/constants'
import { useTranslation } from '@/shared/hooks'
import { getGuestId, getGuestName } from '@/shared/lib'

export type RoomCreateFormProps = {
  defaultCategory: string
  defaultQuestion: string
  isPending: boolean
  onSubmit: (body: CreateRoomRequest) => void
}

const RoomCreateForm = ({
  defaultCategory,
  defaultQuestion,
  isPending,
  onSubmit,
}: RoomCreateFormProps) => {
  const { t, language } = useTranslation()
  const form = useForm<RoomFormFields>({
    mode: 'onChange',
    resolver: zodResolver(buildRoomFormSchema(t)),
    defaultValues: {
      question: defaultQuestion,
      category: getCategory(defaultCategory).id,
      votingMode: 'poll',
      options: [{ title: '' }, { title: '' }],
      hostName: getGuestName(),
      contentLanguage: language,
      optionsPolicy: 'everyone',
      showResultsDuringVoting: false,
      allowChangeVote: true,
      expiresHours: '168',
    },
  })
  const { register, control, formState } = form
  const votingMode = useWatch({ control, name: 'votingMode' })

  const handleSubmit = (fields: RoomFormFields) =>
    onSubmit({
      question: fields.question,
      category: fields.category,
      votingMode: fields.votingMode,
      options: toOptionTitles(fields.options),
      hostName: fields.hostName.trim() || t('hostBadge'),
      guestId: getGuestId(),
      contentLanguage: fields.contentLanguage,
      settings: {
        optionsPolicy: fields.optionsPolicy,
        showResultsDuringVoting: fields.showResultsDuringVoting,
        allowChangeVote: fields.allowChangeVote,
        expiresHours: Number(fields.expiresHours),
      },
    })

  return (
    <FormProvider {...form}>
      <form
        noValidate
        data-testid="create-form"
        className="card-surface flex min-w-0 flex-col gap-6 p-5 sm:p-8"
        onSubmit={form.handleSubmit(handleSubmit)}
      >
        <Field data-invalid={Boolean(formState.errors.question)}>
          <FieldLabel htmlFor="create-question">{t('questionLabel')}</FieldLabel>
          <Input
            id="create-question"
            data-testid="create-question-input"
            maxLength={240}
            placeholder={t('questionPlaceholder')}
            aria-invalid={Boolean(formState.errors.question)}
            {...register('question')}
          />
          <FieldError errors={[formState.errors.question]} />
        </Field>
        <Controller
          control={control}
          name="category"
          render={({ field }) => (
            <SelectField
              id="create-category"
              label={t('categoryLabel')}
              value={field.value}
              items={CATEGORIES.map(({ id, labelKey }) => ({ id, label: t(labelKey) }))}
              onChange={field.onChange}
            />
          )}
        />
        <Controller
          control={control}
          name="votingMode"
          render={({ field }) => (
            <ModePicker
              value={field.value}
              onChange={(value) => {
                field.onChange(value)
                if (formState.isSubmitted) void form.trigger('options')
              }}
            />
          )}
        />
        <OptionListInput hintKey={isDrawMode(votingMode) ? 'drawOptionsHint' : 'optionsHelp'} />
        <Field>
          <FieldLabel htmlFor="create-host-name">{t('hostName')}</FieldLabel>
          <Input
            id="create-host-name"
            data-testid="create-host-name-input"
            maxLength={36}
            placeholder={t('hostNamePlaceholder')}
            {...register('hostName')}
          />
        </Field>
        <Controller
          control={control}
          name="contentLanguage"
          render={({ field }) => (
            <Field>
              <SelectField
                id="create-content-language"
                label={t('contentLanguage')}
                value={field.value}
                items={[...CONTENT_LANGUAGES]}
                onChange={field.onChange}
              />
              <FieldDescription>{t('contentLanguageHint')}</FieldDescription>
            </Field>
          )}
        />
        <RoomSettingsFields />
        <Button
          data-testid="create-submit-btn"
          type="submit"
          size="lg"
          className="justify-between"
          disabled={isPending}
        >
          {t(isPending ? 'creating' : 'createButton')}
          {isPending ? (
            <LoaderCircle aria-hidden className="animate-spin" />
          ) : (
            <ArrowRight aria-hidden />
          )}
        </Button>
      </form>
    </FormProvider>
  )
}

export default RoomCreateForm
