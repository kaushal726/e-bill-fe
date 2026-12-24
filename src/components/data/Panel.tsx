import { Box, HStack, Text, type BoxProps } from '@chakra-ui/react'
import type { ReactNode } from 'react'

type PanelProps = Omit<BoxProps, 'title'> & {
  title?: string
  hint?: string
  action?: ReactNode
  children: ReactNode
}

/** The white surface every block of content sits on. */
export const Panel = ({ title, hint, action, children, ...rest }: PanelProps) => (
  <Box
    as="section"
    bg="surface"
    borderWidth="1px"
    borderColor="line"
    borderRadius={{ base: '18px', md: '22px' }}
    boxShadow="0 8px 30px rgba(15,23,42,0.04)"
    overflow="hidden"
    minW="0"
    {...rest}
  >
    {title && (
      <HStack px={{ base: '4', md: '5' }} pt="4" pb="3" gap="3" align="center">
        <Box flex="1" minW="0">
          <Text as="h2" fontSize="md" fontWeight="700" letterSpacing="-0.01em">
            {title}
          </Text>
          {hint && (
            <Text fontSize="xs" color="ink.muted" mt="0.5">
              {hint}
            </Text>
          )}
        </Box>
        {action}
      </HStack>
    )}
    {children}
  </Box>
)
