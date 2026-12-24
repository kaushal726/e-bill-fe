import { CloseButton, Dialog, Drawer, Portal } from '@chakra-ui/react'
import { useRef, type ReactNode } from 'react'
import { useIsPhone } from '@/hooks/useIsPhone'

type ResponsiveModalProps = {
  open: boolean
  onClose: () => void
  title: string
  children: ReactNode
  footer: ReactNode
  width?: string
  role?: 'dialog' | 'alertdialog'
}

/** Centred window on larger screens, bottom sheet on phones. */
export const ResponsiveModal = ({
  open,
  onClose,
  title,
  children,
  footer,
  width = '520px',
  role = 'dialog',
}: ResponsiveModalProps) => {
  const isPhone = useIsPhone()
  const content = useRef<HTMLDivElement>(null)
  // The field to type in first, else the first button. The library throws when it gets
  // nothing, which happens when two windows close together.
  const findFirstField = () =>
    content.current?.querySelector<HTMLElement>('[data-first-field]') ??
    content.current?.querySelector<HTMLElement>('input, select, textarea, button') ??
    document.body
  const handleOpenChange = (event: { open: boolean }) => {
    if (!event.open) onClose()
  }

  if (isPhone) {
    return (
      <Drawer.Root
        open={open}
        onOpenChange={handleOpenChange}
        initialFocusEl={findFirstField}
        placement="bottom"
        role={role}
        lazyMount
        unmountOnExit
      >
        <Portal>
          <Drawer.Backdrop />
          <Drawer.Positioner>
            <Drawer.Content ref={content} bg="surface" borderTopRadius="20px" maxH="92dvh">
              <Drawer.Header px="4" pt="5" pb="2">
                <Drawer.Title fontSize="md">{title}</Drawer.Title>
              </Drawer.Header>
              <Drawer.Body px="4" py="2">
                {children}
              </Drawer.Body>
              <Drawer.Footer
                px="4"
                pt="3"
                pb="calc(16px + env(safe-area-inset-bottom))"
                css={{ '& > button': { flex: 1, height: '48px' } }}
              >
                {footer}
              </Drawer.Footer>
              <Drawer.CloseTrigger asChild>
                <CloseButton boxSize="44px" top="2" />
              </Drawer.CloseTrigger>
            </Drawer.Content>
          </Drawer.Positioner>
        </Portal>
      </Drawer.Root>
    )
  }

  return (
    <Dialog.Root
      open={open}
      onOpenChange={handleOpenChange}
      initialFocusEl={findFirstField}
      placement="center"
      scrollBehavior="inside"
      role={role}
      lazyMount
      unmountOnExit
    >
      <Portal>
        <Dialog.Backdrop />
        <Dialog.Positioner>
          <Dialog.Content ref={content} bg="surface" borderRadius="16px" maxW={width}>
            <Dialog.Header pb="2">
              <Dialog.Title fontSize="lg">{title}</Dialog.Title>
            </Dialog.Header>
            <Dialog.Body py="2">{children}</Dialog.Body>
            <Dialog.Footer pt="4">{footer}</Dialog.Footer>
            <Dialog.CloseTrigger asChild>
              <CloseButton size="sm" />
            </Dialog.CloseTrigger>
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  )
}
