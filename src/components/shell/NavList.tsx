import { Box, HStack, Stack, Text } from '@chakra-ui/react'
import { Link, useLocation } from 'react-router-dom'
import { SlidingHighlight } from '@/components/common/SlidingHighlight'
import { activePath, DASHBOARD, NAV_SECTIONS, type NavItem } from './navItems'

type NavRowProps = { item: NavItem; isActive: boolean }

const NavRow = ({ item, isActive }: NavRowProps) => (
  <HStack
    asChild
    gap="3"
    px="3"
    minH="38px"
    borderRadius="11px"
    fontSize="sm"
    fontWeight={isActive ? '600' : '500'}
    color={isActive ? 'white' : 'whiteAlpha.800'}
    position="relative"
    transition="color 100ms, background 100ms"
    _hover={{ bg: isActive ? undefined : 'whiteAlpha.100' }}
  >
    <Link to={item.path} aria-current={isActive ? 'page' : undefined}>
      {isActive && <SlidingHighlight group="sidebar" bg="accent" borderRadius="11px" />}
      <Box as="span" position="relative">
        <item.icon size={17} aria-hidden />
      </Box>
      <Box as="span" position="relative">
        {item.label}
      </Box>
    </Link>
  </HStack>
)

export const NavList = () => {
  const current = activePath(useLocation().pathname)
  const renderRow = (item: NavItem) => (
    <NavRow key={item.path} item={item} isActive={item.path === current} />
  )

  return (
    <Stack as="nav" aria-label="Main menu" gap="5">
      {renderRow(DASHBOARD)}
      {NAV_SECTIONS.map((section) => (
        <Box key={section.label}>
          <Text px="3" mb="1.5" fontSize="xs" fontWeight="600" color="whiteAlpha.600">
            {section.label}
          </Text>
          <Stack gap="0.5">{section.items.map(renderRow)}</Stack>
        </Box>
      ))}
    </Stack>
  )
}
