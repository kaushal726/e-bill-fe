import { Button, Text } from '@chakra-ui/react'
import { ResponsiveModal } from './ResponsiveModal'

type ConfirmModalProps = {
  open: boolean
  onClose: () => void
  onConfirm: () => void
  title: string
  text: string
  confirmLabel?: string
  cancelLabel?: string
  /** Red for what cannot be undone. */
  tone?: 'normal' | 'danger'
  isWorking?: boolean
}

export const ConfirmModal = ({
  open,
  onClose,
  onConfirm,
  title,
  text,
  confirmLabel = 'Delete',
  cancelLabel = 'Cancel',
  tone = 'danger',
  isWorking,
}: ConfirmModalProps) => (
  <ResponsiveModal
    open={open}
    onClose={onClose}
    title={title}
    width="420px"
    role="alertdialog"
    footer={
      <>
        <Button variant="outline" onClick={onClose}>
          {cancelLabel}
        </Button>
        <Button
          {...(tone === 'danger' && { bg: 'bad', _hover: { bg: 'bad.strong' } })}
          loading={isWorking}
          onClick={onConfirm}
        >
          {confirmLabel}
        </Button>
      </>
    }
  >
    <Text fontSize="sm" color="ink.soft">
      {text}
    </Text>
  </ResponsiveModal>
)
