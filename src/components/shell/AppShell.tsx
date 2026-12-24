import { Box, Center, Flex, Spinner } from '@chakra-ui/react'
import { Suspense, useEffect, useRef } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { preloadPages } from '@/routes/lazyPage'
import { AccountMenu } from './AccountMenu'
import { BottomNav } from './BottomNav'
import { Brand } from './Brand'
import { NavList } from './NavList'

// After the first page has loaded its own data.
const PRELOAD_DELAY_MS = 1500
const SIDEBAR_WIDTH = '252px'

const PageLoader = () => (
  <Center h="100%">
    <Spinner color="accent" aria-label="Loading page" />
  </Center>
)

export const AppShell = () => {
  const scrollArea = useRef<HTMLDivElement>(null)
  const { pathname } = useLocation()

  useEffect(() => {
    scrollArea.current?.scrollTo(0, 0)
  }, [pathname])

  useEffect(() => {
    const timer = setTimeout(preloadPages, PRELOAD_DELAY_MS)
    return () => clearTimeout(timer)
  }, [])

  return (
    <Flex h="100dvh" direction={{ base: 'column', lg: 'row' }} bg="canvas">
      <Flex
        as="aside"
        hideBelow="lg"
        direction="column"
        w={SIDEBAR_WIDTH}
        flexShrink={0}
        bg="navy"
        color="white"
      >
        <Box px="5" pt="5" pb="5">
          <Brand size="md" />
        </Box>
        <Box
          flex="1"
          overflowY="auto"
          px="3"
          pb="4"
          css={{ scrollbarWidth: 'thin', scrollbarColor: '#334155 transparent' }}
        >
          <NavList />
        </Box>
        <Box p="3" borderTopWidth="1px" borderColor="whiteAlpha.200">
          <AccountMenu />
        </Box>
      </Flex>

      <Box as="main" flex="1" minW="0" minH="0" overflowY="auto" ref={scrollArea}>
        <Suspense fallback={<PageLoader />}>
          <Outlet />
        </Suspense>
      </Box>
      <BottomNav />
    </Flex>
  )
}
