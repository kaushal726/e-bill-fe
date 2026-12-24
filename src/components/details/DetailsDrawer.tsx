import { Box, CloseButton, Drawer, HStack, Portal, Stack, Text } from '@chakra-ui/react'
import type { ReactNode } from 'react'

type DetailsDrawerProps = {
  open: boolean
  onClose: () => void
  title: string
  subtitle?: ReactNode
  badge?: ReactNode
  /** Buttons at the bottom, main action last. */
  actions?: ReactNode
  children: ReactNode
}

/** Everything about one row. Slides in from the right on every screen size. */
export const DetailsDrawer = ({
  open,
  onClose,
  title,
  subtitle,
  badge,
  actions,
  children,
}: DetailsDrawerProps) => (
  <Drawer.Root
    open={open}
    onOpenChange={(event) => {
      if (!event.open) onClose()
    }}
    placement="end"
    lazyMount
    unmountOnExit
  >
    <Portal>
      <Drawer.Backdrop bg="blackAlpha.400" />
      <Drawer.Positioner>
        <Drawer.Content
          bg="surface"
          maxW={{ base: '100%', md: '480px' }}
          borderLeftRadius={{ base: '0', md: '18px' }}
          boxShadow="none"
        >
          <Drawer.Header px="5" pt="5" pb="4" borderBottomWidth="1px" borderColor="line">
            <Box flex="1" minW="0" pr="10">
              <HStack gap="2.5">
                <Drawer.Title fontSize={{ base: 'md', md: 'lg' }} lineHeight="1.3" lineClamp={2}>
                  {title}
                </Drawer.Title>
                {badge}
              </HStack>
              {subtitle && (
                <Text as="div" fontSize="sm" color="ink.muted" mt="0.5">
                  {subtitle}
                </Text>
              )}
            </Box>
          </Drawer.Header>
          <Drawer.Body px="5" py="5">
            <Stack gap="6">{children}</Stack>
          </Drawer.Body>
          {actions && (
            <Drawer.Footer
              px="5"
              pt="3"
              pb="calc(14px + env(safe-area-inset-bottom))"
              borderTopWidth="1px"
              borderColor="line"
              gap="2"
              css={{ '& > button, & > a': { minHeight: '44px' } }}
            >
              {actions}
            </Drawer.Footer>
          )}
          <Drawer.CloseTrigger asChild>
            <CloseButton boxSize="44px" top="3" insetEnd="3" />
          </Drawer.CloseTrigger>
        </Drawer.Content>
      </Drawer.Positioner>
    </Portal>
  </Drawer.Root>
)
