import {
  Field,
  FieldLabel,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/shared/components/ui'

export type SelectFieldProps = {
  id: string
  label: string
  value: string
  items: { id: string; label: string }[]
  onChange: (value: string) => void
}

const SelectField = ({ id, label, value, items, onChange }: SelectFieldProps) => (
  <Field>
    <FieldLabel htmlFor={id}>{label}</FieldLabel>
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger id={id} data-testid={`${id}-select`} className="w-full">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {items.map((item) => (
          <SelectItem key={item.id} value={item.id} data-testid={`${id}-select-${item.id}`}>
            {item.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  </Field>
)

export default SelectField
