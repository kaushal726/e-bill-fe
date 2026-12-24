import { Flex, HStack, Link as TextLink } from '@chakra-ui/react'
import { Link } from 'react-router-dom'
import { PillButton } from '@/components/common/PillButton'
import { Brand } from '@/components/shell/Brand'

const LINKS = [
  { label: 'Features', href: '#features' },
  { label: 'Prices', href: '#prices' },
  { label: 'Questions', href: '#questions' },
]

export const TopBar = () => (
  <Flex
    as="header"
    position="sticky"
    top="0"
    zIndex="docked"
    bg="white"
    align="center"
    justify="space-between"
    h={{ base: '60px', lg: '72px' }}
    mx="-2"
    px={{ base: '5', lg: '8' }}
  >
    <Brand />
    <HStack as="nav" gap="1" hideBelow="md" aria-label="On this page">
      {LINKS.map(({ label, href }) => (
        <TextLink
          key={href}
          href={href}
          color="ink"
          fontWeight="600"
          px="4"
          h="44px"
          borderRadius="full"
          _hover={{ bg: 'surface.muted', textDecoration: 'none' }}
        >
          {label}
        </TextLink>
      ))}
    </HStack>
    <PillButton asChild h="44px" px="6">
      <Link to="/login">Log in</Link>
    </PillButton>
  </Flex>
)
