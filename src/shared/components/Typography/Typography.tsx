import type { ComponentProps, ElementType } from 'react'

import { cva } from 'class-variance-authority'
import type { VariantProps } from 'class-variance-authority'
import { cn } from 'cn'
import { Slot } from 'radix-ui'

export const typographyVariants = cva('', {
  variants: {
    variant: {
      display: 'type-display',
      h1: 'type-h1',
      h2: 'type-h2',
      h3: 'type-h3',
      'body-l': 'type-body-l',
      'body-m': 'type-body-m',
      'body-s': 'type-body-s',
      caption: 'type-caption',
    },
    weight: {
      regular: 'font-normal',
      semibold: 'font-semibold',
      bold: 'font-extrabold',
    },
  },
  defaultVariants: { weight: 'regular' },
})

export type TypographyProps = ComponentProps<'p'> &
  VariantProps<typeof typographyVariants> & {
    variant: NonNullable<VariantProps<typeof typographyVariants>['variant']>
    as?: ElementType
    asChild?: boolean
  }

const Typography = ({
  className,
  variant,
  weight,
  as = 'p',
  asChild = false,
  ...props
}: TypographyProps) => {
  const Component = asChild ? Slot.Root : as

  return <Component className={cn(typographyVariants({ variant, weight }), className)} {...props} />
}

export default Typography
