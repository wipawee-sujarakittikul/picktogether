import type { ClipboardEvent, KeyboardEvent } from 'react'

import { Plus, X } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useFieldArray, useFormContext } from 'react-hook-form'

import type { RoomFormFields } from '@/features/create/utils'
import { toOptionTitles } from '@/features/create/utils'
import { Typography } from '@/shared/components'
import { Button, Field, FieldDescription, FieldError, Input } from '@/shared/components/ui'
import { useTranslation } from '@/shared/hooks'
import type { TranslationKey } from '@/shared/hooks'

const MAX_OPTIONS = 40

export type OptionListInputProps = { hintKey: TranslationKey }

const OptionListInput = ({ hintKey }: OptionListInputProps) => {
  const { t } = useTranslation()
  const { control, register, getValues, formState } = useFormContext<RoomFormFields>()
  const { fields, append, insert, remove, replace } = useFieldArray({ control, name: 'options' })
  const placeholders = t('optionsPlaceholder').split('\n')
  const error = formState.errors.options?.root ?? formState.errors.options
  const isFull = fields.length >= MAX_OPTIONS

  const handleKeyDown = (event: KeyboardEvent, index: number) => {
    if (event.key !== 'Enter' || event.nativeEvent.isComposing) return
    event.preventDefault()
    if (!isFull) insert(index + 1, { title: '' })
  }

  const handlePaste = (event: ClipboardEvent, index: number) => {
    const text = event.clipboardData.getData('text')
    if (!text.includes('\n')) return
    event.preventDefault()
    const current = getValues('options')
    const pasted = toOptionTitles(text.split('\n').map((title) => ({ title })))
    const next = [
      ...current.slice(0, index),
      ...pasted.map((title) => ({ title })),
      ...current.slice(index + 1),
    ]
    replace(next.slice(0, MAX_OPTIONS))
  }

  return (
    <Field data-testid="create-options" data-invalid={Boolean(error)}>
      <Typography as="span" variant="body-s" weight="semibold">
        {t('optionsLabel')}
      </Typography>
      <ul className="flex flex-col gap-3">
        <AnimatePresence initial={false}>
          {fields.map((field, index) => (
            <motion.li
              key={field.id}
              layout
              data-testid={`create-options-row-${index}`}
              initial={{ opacity: 0, y: -12, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, x: 48, scale: 0.96 }}
              transition={{ type: 'spring', stiffness: 420, damping: 32 }}
              className="tile flex items-center gap-2 p-2 focus-within:border-primary"
            >
              <span
                aria-hidden
                className="grid size-9 shrink-0 place-items-center rounded-xl bg-secondary font-extrabold text-secondary-foreground"
              >
                {index + 1}
              </span>
              <Input
                data-testid={`create-options-input-${index}`}
                maxLength={120}
                aria-label={`${t('choiceLabel')} ${index + 1}`}
                aria-invalid={Boolean(error)}
                placeholder={placeholders[index] ?? t('choiceLabel')}
                className="min-w-0 flex-1 border-0 bg-transparent px-2 shadow-none dark:bg-transparent"
                onKeyDown={(event) => handleKeyDown(event, index)}
                onPaste={(event) => handlePaste(event, index)}
                {...register(`options.${index}.title`)}
              />
              <Button
                type="button"
                data-testid={`create-options-remove-btn-${index}`}
                variant="ghost"
                size="icon"
                aria-label={`${t('removeChoice')} ${index + 1}`}
                disabled={fields.length === 1}
                onClick={() => remove(index)}
              >
                <X aria-hidden />
              </Button>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
      <motion.div layout>
        <Button
          type="button"
          data-testid="create-options-add-btn"
          variant="outline"
          className="w-full border-2 border-dashed"
          disabled={isFull}
          onClick={() => append({ title: '' })}
        >
          <Plus aria-hidden />
          {t('addChoice')}
        </Button>
      </motion.div>
      <FieldDescription>{t(hintKey)}</FieldDescription>
      <FieldError errors={[error]} />
    </Field>
  )
}

export default OptionListInput
