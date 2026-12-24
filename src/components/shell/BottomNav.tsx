import { Box, Center, CloseButton, Drawer, Flex, Portal, SimpleGrid, Text } from '@chakra-ui/react'
import { LayoutGrid, Plus } from 'lucide-react'
import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { SlidingHighlight } from '@/components/common/SlidingHighlight'
import { activePath, NAV_SECTIONS, PHONE_TABS, type NavItem } from './navItems'

const TAB_STYLE = {
  flex: '1',
  direction: 'column',
  align: 'center',
  justify: 'center',
  gap: '0.5',
  minH: '60px',
  fontSize: '11px',
  fontWeight: '600',
} as const

const Tab = ({ tab, isActive }: { tab: NavItem; isActive: boolean }) => (
  <Flex asChild {...TAB_STYLE} color={isActive ? 'accent.text' : 'ink.muted'}>
    <Link to={tab.path} aria-current={isActive ? 'page' : undefined}>
      <Center position="relative" w="48px" h="28px">
        {isActive && <SlidingHighlight group="bottom-bar" bg="accent.soft" borderRadius="full" />}
        <Box as="span" position="relative">
          <tab.icon size={20} aria-hidden />
        </Box>
      </Center>
      {tab.label}
    </Link>
  </Flex>
)

/** All pages as large tiles, like a phone's app screen. */
const MenuTiles = ({ current, onNavigate }: { current?: string; onNavigate: () => void }) =>
  NAV_SECTIONS.map((section) => (
    <Box key={section.label} mb="5">
      <Text fontSize="sm" fontWeight="600" color="ink.muted" mb="2.5">
        {section.label}
      </Text>
      <SimpleGrid columns={4} gap="2">
        {section.items.map(({ path, label, icon: Icon }) => (
          <Flex key={path} asChild direction="column" align="center" gap="1.5" textAlign="center">
            <Link
              to={path}
              onClick={onNavigate}
              aria-current={path === current ? 'page' : undefined}
            >
              <Center
                boxSize="52px"
                borderRadius="18px"
                bg={path === current ? 'accent' : 'accent.soft'}
                color={path === current ? 'white' : 'accent.text'}
              >
                <Icon size={21} aria-hidden />
              </Center>
              <Text fontSize="11px" fontWeight="500" lineHeight="1.25">
                {label}
              </Text>
            </Link>
          </Flex>
        ))}
      </SimpleGrid>
    </Box>
  ))

export const BottomNav = () => {
  const [isMenuOpen, setMenuOpen] = useState(false)
  const current = activePath(useLocation().pathname)
  const isOnTab = PHONE_TABS.some((tab) => tab.path === current)
  const [home, sales, dues] = PHONE_TABS

  return (
    <>
      <Flex
        as="nav"
        aria-label="Quick menu"
        hideFrom="lg"
        flexShrink={0}
        px="2"
        pb="env(safe-area-inset-bottom)"
        bg="surface"
        borderTopWidth="1px"
        borderColor="line"
      >
        <Tab tab={home} isActive={home.path === current} />
        <Tab tab={sales} isActive={sales.path === current} />
        <Center flex="1">
          <Center asChild boxSize="50px" borderRadius="18px" bg="warm" color="white">
            <Link to="/sales/new" aria-label="New bill">
              <Plus size={26} aria-hidden />
            </Link>
          </Center>
        </Center>
        <Tab tab={dues} isActive={dues.path === current} />
        <Flex
          as="button"
          {...TAB_STYLE}
          color={isOnTab ? 'ink.muted' : 'accent.text'}
          onClick={() => setMenuOpen(true)}
        >
          <Center position="relative" w="48px" h="28px">
            {!isOnTab && (
              <SlidingHighlight group="bottom-bar" bg="accent.soft" borderRadius="full" />
            )}
            <Box as="span" position="relative">
              <LayoutGrid size={20} aria-hidden />
            </Box>
          </Center>
          More
        </Flex>
      </Flex>

      <Drawer.Root placement="bottom" open={isMenuOpen} onOpenChange={(e) => setMenuOpen(e.open)}>
        <Portal>
          <Drawer.Backdrop />
          <Drawer.Positioner>
            <Drawer.Content bg="surface" borderTopRadius="26px" maxH="88dvh">
              <Drawer.Header px="5" pt="5" pb="3">
                <Drawer.Title fontSize="md">All pages</Drawer.Title>
              </Drawer.Header>
              <Drawer.Body px="5" pb="calc(16px + env(safe-area-inset-bottom))">
                <MenuTiles current={current} onNavigate={() => setMenuOpen(false)} />
              </Drawer.Body>
              <Drawer.CloseTrigger asChild>
                <CloseButton boxSize="44px" top="2" />
              </Drawer.CloseTrigger>
            </Drawer.Content>
          </Drawer.Positioner>
        </Portal>
      </Drawer.Root>
    </>
  )
}
