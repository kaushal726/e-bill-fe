import { Box, Flex, Stack, Text } from '@chakra-ui/react'
import { Boxes, HandCoins, ReceiptIndianRupee } from 'lucide-react'
import type { ReactNode } from 'react'
import { NAVY_BACKGROUND } from '@/components/shell/navyBackground'
import { Brand } from '@/components/shell/Brand'

const POINTS = [
  { icon: ReceiptIndianRupee, text: 'Bills in seconds' },
  { icon: Boxes, text: 'Stock that updates itself' },
  { icon: HandCoins, text: 'Every due in one place' },
]

type AuthLayoutProps = { title: string; text?: string; children: ReactNode }

/** Desktop: form beside a navy panel. Phone: form in a sheet over a short navy top. */
export const AuthLayout = ({ title, text, children }: AuthLayoutProps) => (
  <Flex
    minH="100dvh"
    direction={{ base: 'column', lg: 'row' }}
    bg={{ base: 'navy', lg: 'surface' }}
  >
    <Flex
      direction="column"
      justify="space-between"
      flex={{ lg: '1.1' }}
      bg={NAVY_BACKGROUND}
      color="white"
      px={{ base: '6', lg: '14' }}
      pt={{ base: '9', lg: '12' }}
      pb={{ base: '16', lg: '14' }}
    >
      <Brand />
      <Stack gap="5" hideBelow="lg">
        {POINTS.map(({ icon: Icon, text: point }) => (
          <Flex key={point} align="center" gap="4">
            <Box p="3" borderRadius="16px" bg="whiteAlpha.200">
              <Icon size={22} aria-hidden />
            </Box>
            <Text fontSize="2xl" fontWeight="700" letterSpacing="-0.02em">
              {point}
            </Text>
          </Flex>
        ))}
      </Stack>
    </Flex>
    <Flex
      flex="1"
      align={{ base: 'flex-start', lg: 'center' }}
      justify="center"
      bg="surface"
      mt={{ base: '-8', lg: '0' }}
      borderTopRadius={{ base: '28px', lg: '0' }}
      px="6"
      py={{ base: '9', lg: '12' }}
    >
      <Stack w="full" maxW="380px" gap="6">
        <Box>
          <Text
            as="h1"
            fontSize={{ base: '2xl', md: '3xl' }}
            fontWeight="800"
            letterSpacing="-0.03em"
          >
            {title}
          </Text>
          {text && (
            <Text mt="1" color="ink.muted" overflowWrap="anywhere">
              {text}
            </Text>
          )}
        </Box>
        {children}
      </Stack>
    </Flex>
  </Flex>
)
