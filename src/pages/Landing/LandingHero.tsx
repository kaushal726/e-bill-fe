import { Box, Flex, Grid, Text } from '@chakra-ui/react'
import { useRef } from 'react'
import { PillButton } from '@/components/common/PillButton'
import { DevicePair, PHONE_SCREEN_COUNT } from '@/components/showcase/DevicePair'
import { PAINT } from '@/styles/paint'
import { formatMoney } from '@/utils/format'
import { PLANS } from '@/utils/plans'
import { GetAppButton, Lead, Panel } from './parts'
import { useAutoplay } from './useAutoplay'

const [CHEAPEST] = PLANS

const Devices = () => {
  const ref = useRef<HTMLDivElement>(null)
  const { current } = useAutoplay({ ref, count: PHONE_SCREEN_COUNT, isOnce: true })
  return (
    <Box ref={ref}>
      <DevicePair phoneShown={current} mr={{ lg: '-5' }} />
    </Box>
  )
}

export const LandingHero = () => (
  <Panel
    bg={PAINT.mint}
    color="ink"
    py={{ base: '9', lg: '14' }}
    minH={{ lg: 'min(calc(100dvh - 80px), 860px)' }}
    display="flex"
    alignItems="center"
  >
    <Grid
      w="full"
      templateColumns={{ base: 'minmax(0, 1fr)', lg: 'minmax(0, 0.68fr) minmax(0, 1fr)' }}
      alignItems="center"
      gap={{ base: '9', lg: '10' }}
    >
      <Box>
        <Text
          as="h1"
          fontFamily="display"
          fontWeight="800"
          fontSize={{ base: 'clamp(42px, 13vw, 72px)', lg: 'clamp(56px, 5.2vw, 100px)' }}
          lineHeight="0.96"
          letterSpacing="-0.045em"
          textWrap="balance"
        >
          Billing, stock and dues in one app.
        </Text>
        <Lead mt={{ base: '4', lg: '6' }} maxW="40ch" fontWeight="500">
          Make GST bills, know what is in stock and see who owes you. On your phone, tablet or
          computer.
        </Lead>
        <Flex mt={{ base: '6', lg: '8' }} gap="3" direction={{ base: 'column', sm: 'row' }}>
          <GetAppButton h="56px" fontSize="lg" />
          <PillButton
            asChild
            h="56px"
            fontSize="lg"
            bg="white"
            color="ink"
            _hover={{ bg: 'surface.muted' }}
          >
            <a href="#prices">
              From {formatMoney(CHEAPEST.price)} a {CHEAPEST.per}
            </a>
          </PillButton>
        </Flex>
      </Box>
      <Devices />
    </Grid>
  </Panel>
)
