import type { ReactNode } from 'react'

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
  Button,
} from '@/shared/components/ui'
import { useTranslation } from '@/shared/hooks'

export type ConfirmButtonProps = {
  'data-testid': string
  title: string
  description: string
  children: ReactNode
  onConfirm: () => void
}

const ConfirmButton = ({
  title,
  description,
  children,
  onConfirm,
  ...props
}: ConfirmButtonProps) => {
  const { t } = useTranslation()

  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button {...props} variant="destructive" className="w-full">
          {children}
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle data-testid={`${props['data-testid']}-title`}>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel data-testid={`${props['data-testid']}-cancel`}>
            {t('cancel')}
          </AlertDialogCancel>
          <AlertDialogAction data-testid={`${props['data-testid']}-confirm`} onClick={onConfirm}>
            {t('confirm')}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}

export default ConfirmButton
