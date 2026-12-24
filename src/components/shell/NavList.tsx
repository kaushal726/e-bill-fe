import { Box, HStack, Stack, Text } from '@chakra-ui/react'
import { useEffect, useRef } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { SlidingHighlight } from '@/components/common/SlidingHighlight'
import { PAINT } from '@/styles/paint'
import { activePath, DASHBOARD, NAV_SECTIONS, type NavItem } from './navItems'

const ROW_RADIUS = '12px'

type NavRowProps = { item: NavItem; isActive: boolean }

const NavRow = ({ item, isActive }: NavRowProps) => (
  <HStack
    asChild
    gap="3"
    px="3"
    minH="38px"
    borderRadius={ROW_RADIUS}
    fontSize="15px"
    fontWeight={isActive ? '600' : '500'}
    color={isActive ? 'white' : 'whiteAlpha.900'}
    position="relative"
    transition="color 100ms, background 100ms"
    _hover={isActive ? undefined : { bg: 'navy.soft', color: 'white' }}
  >
    <Link to={item.path} aria-current={isActive ? 'page' : undefined}>
      {isActive && <SlidingHighlight group="sidebar" bg="accent" borderRadius={ROW_RADIUS} />}
      <Box as="span" position="relative" color={isActive ? 'white' : PAINT.mint}>
        <item.icon size={19} aria-hidden />
      </Box>
      <Box as="span" position="relative">
        {item.label}
      </Box>
    </Link>
  </HStack>
)

export const NavList = () => {
  const list = useRef<HTMLDivElement>(null)
  const current = activePath(useLocation().pathname)
  const renderRow = (item: NavItem) => (
    <NavRow key={item.path} item={item} isActive={item.path === current} />
  )

  // On a short screen the open page can be below the fold of the menu.
  useEffect(() => {
    list.current?.querySelector('[aria-current]')?.scrollIntoView({ block: 'nearest' })
  }, [current])

  return (
    <Stack ref={list} as="nav" aria-label="Main menu" gap="3.5">
      {renderRow(DASHBOARD)}
      {NAV_SECTIONS.map((section) => (
        <Box key={section.label}>
          <Text px="3" mb="1" fontSize="xs" fontWeight="600" color="whiteAlpha.700">
            {section.label}
          </Text>
          <Stack gap="0.5">{section.items.map(renderRow)}</Stack>
        </Box>
      ))}
    </Stack>
  )
}
