import { Button, Stack } from '@chakra-ui/react'
import { useId, type FormEvent, type ReactNode } from 'react'
import { ResponsiveModal } from './ResponsiveModal'

type FormModalProps = {
  open: boolean
  onClose: () => void
  onSubmit: () => void
  title: string
  submitLabel: string
  isSaving?: boolean
  width?: string
  children: ReactNode
}

export const FormModal = ({
  open,
  onClose,
  onSubmit,
  title,
  submitLabel,
  isSaving,
  width,
  children,
}: FormModalProps) => {
  const formId = useId()

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    if (!isSaving) onSubmit()
  }

  return (
    <ResponsiveModal
      open={open}
      onClose={onClose}
      title={title}
      width={width}
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form={formId} loading={isSaving}>
            {submitLabel}
          </Button>
        </>
      }
    >
      <form id={formId} onSubmit={handleSubmit} noValidate>
        <Stack gap="4">{children}</Stack>
      </form>
    </ResponsiveModal>
  )
}
