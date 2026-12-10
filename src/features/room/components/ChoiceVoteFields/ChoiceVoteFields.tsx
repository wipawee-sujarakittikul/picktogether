import { Check } from 'lucide-react'
import { motion } from 'motion/react'

import { Appear, Typography } from '@/shared/components'
import type { RoomOption } from '@/shared/types'

export type ChoiceVoteFieldsProps = {
  options: RoomOption[]
  selected: string[]
  isMultiple: boolean
  onChange: (selected: string[]) => void
}

const ChoiceVoteFields = ({ options, selected, isMultiple, onChange }: ChoiceVoteFieldsProps) => {
  const toggle = (id: string) => {
    if (!isMultiple) return onChange([id])
    onChange(selected.includes(id) ? selected.filter((item) => item !== id) : [...selected, id])
  }

  return (
    <div className="grid gap-3">
      {options.map((option, index) => (
        <Appear key={option.id} order={index}>
          <motion.label
            whileHover={{ y: -3 }}
            whileTap={{ scale: 0.98 }}
            animate={{ scale: selected.includes(option.id) ? 1.015 : 1 }}
            className="choice group"
          >
            <input
              type={isMultiple ? 'checkbox' : 'radio'}
              name="pick"
              className="peer sr-only"
              data-testid={`room-vote-option-${index}`}
              checked={selected.includes(option.id)}
              onChange={() => toggle(option.id)}
            />
            <span className="grid size-6 shrink-0 place-items-center rounded-full border-2 border-input text-primary-foreground transition-colors duration-300 peer-checked:border-primary peer-checked:bg-primary [&>svg]:scale-0 [&>svg]:transition-transform peer-checked:[&>svg]:scale-100">
              <Check aria-hidden className="size-4" />
            </span>
            <span className="min-w-0 break-words">
              <Typography as="span" variant="body-m" weight="semibold">
                {option.title}
              </Typography>
              {option.description && (
                <Typography variant="caption" className="opacity-80">
                  {option.description}
                </Typography>
              )}
            </span>
          </motion.label>
        </Appear>
      ))}
    </div>
  )
}

export default ChoiceVoteFields
