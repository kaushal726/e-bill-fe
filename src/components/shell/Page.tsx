import { Box, Flex, HStack, IconButton, Stack, Text } from '@chakra-ui/react'
import { ArrowLeft } from 'lucide-react'
import { useEffect, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { MadeByFoot } from '@/components/common/MadeBy'
import { AccountMenu } from './AccountMenu'

type PageProps = {
  title: string
  /** One short line, only when the title alone does not explain the page. */
  hint?: string
  actions?: ReactNode
  /** Where the back arrow goes. Shows the arrow when set. */
  backTo?: string
  /** Page background, for the dashboard. */
  background?: string
  children: ReactNode
}

/** Every signed-in page: a white title bar on top, then the content. */
export const Page = ({ title, hint, actions, backTo, background, children }: PageProps) => {
  const navigate = useNavigate()

  useEffect(() => {
    document.title = `${title} | e-BillX`
  }, [title])

  return (
    <Flex direction="column" minH="100%" bg={background}>
      <Box
        as="header"
        position="sticky"
        top="0"
        zIndex="docked"
        bg="surface"
        borderBottomWidth="1px"
        borderColor="line"
        px={{ base: '4', md: '6' }}
      >
        <HStack minH={{ base: '60px', md: '64px' }} gap="3">
          {backTo && (
            <IconButton
              aria-label="Go back"
              variant="ghost"
              ml="-2"
              minW="44px"
              h="44px"
              onClick={() => navigate(backTo)}
            >
              <ArrowLeft size={19} />
            </IconButton>
          )}
          <Box flex="1" minW="0">
            <Text
              as="h1"
              fontSize={{ base: 'md', md: 'lg' }}
              fontWeight="700"
              letterSpacing="-0.01em"
              truncate
            >
              {title}
            </Text>
            {hint && (
              <Text fontSize="xs" color="ink.muted" truncate>
                {hint}
              </Text>
            )}
          </Box>
          {actions}
          <Box hideFrom="lg">
            <AccountMenu compact />
          </Box>
        </HStack>
      </Box>
      <Stack
        flex="1"
        gap={{ base: '3', md: '4' }}
        p={{ base: '3', md: '6' }}
        // Room for the floating add button below the last row.
        pb="24"
        animation="riseIn"
        w="full"
        maxW="1400px"
        mx="auto"
      >
        {children}
        <MadeByFoot mt="auto" />
      </Stack>
    </Flex>
  )
}
