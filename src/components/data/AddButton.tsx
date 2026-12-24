import { Button, Portal } from '@chakra-ui/react'
import { Plus } from 'lucide-react'

type AddButtonProps = {
  label: string
  onClick: () => void
  /** For actions the phone's bottom bar already has. */
  desktopOnly?: boolean
}

const ABOVE_PHONE_BAR = 'calc(76px + env(safe-area-inset-bottom))'

/** Main action of a page, floating at the bottom right where the thumb is. */
export const AddButton = ({ label, onClick, desktopOnly }: AddButtonProps) => (
  <Portal>
    <Button
      hideBelow={desktopOnly ? 'lg' : undefined}
      onClick={onClick}
      position="fixed"
      zIndex="docked"
      right={{ base: '4', lg: '7' }}
      bottom={{ base: ABOVE_PHONE_BAR, lg: '7' }}
      h={{ base: '48px', lg: '52px' }}
      px="5"
      borderRadius="full"
      boxShadow="0 6px 18px rgba(15, 23, 42, 0.2)"
      animation="riseIn"
    >
      <Plus size={19} aria-hidden />
      {label}
    </Button>
  </Portal>
)
