import { Box, Button, Center, Stack, Text } from '@chakra-ui/react'
import { CloudOff, type LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'

type MessageProps = { icon: LucideIcon; title: string; text?: string; action?: ReactNode }

export const EmptyState = ({ icon: Icon, title, text, action }: MessageProps) => (
  <Center py={{ base: '12', md: '16' }} px="6">
    <Stack align="center" textAlign="center" gap="3" maxW="340px">
      <Box p="3" borderRadius="14px" bg="surface.muted" color="ink.muted">
        <Icon size={24} aria-hidden />
      </Box>
      <Box>
        <Text fontWeight="600">{title}</Text>
        {text && (
          <Text fontSize="sm" color="ink.muted" mt="1">
            {text}
          </Text>
        )}
      </Box>
      {action}
    </Stack>
  </Center>
)

export const ErrorState = ({ onRetry }: { onRetry: () => void }) => (
  <EmptyState
    icon={CloudOff}
    title="This could not be loaded"
    text="Check your connection and try again."
    action={
      <Button variant="outline" h="44px" onClick={onRetry}>
        Try again
      </Button>
    }
  />
)
