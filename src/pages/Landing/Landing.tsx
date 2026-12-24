import { Box } from '@chakra-ui/react'
import { useRef } from 'react'
import { Footer, LastCall, PhoneBar } from './Closing'
import { DeviceShow } from './DeviceShow'
import { Features } from './Features'
import { HowToStart } from './HowToStart'
import { LandingHero } from './LandingHero'
import { Prices } from './Prices'
import { Questions } from './Questions'
import { TopBar } from './TopBar'

const Landing = () => {
  const first = useRef<HTMLDivElement>(null)
  const last = useRef<HTMLDivElement>(null)
  return (
    <Box minH="100dvh" bg="white" color="ink" px="2">
      <TopBar />
      <Box as="main">
        <Box ref={first}>
          <LandingHero />
        </Box>
        <Features />
        <DeviceShow />
        <HowToStart />
        <Prices />
        <Box h="2" />
        <Questions />
        <Box ref={last}>
          <LastCall />
        </Box>
      </Box>
      <Footer />
      <PhoneBar first={first} last={last} />
    </Box>
  )
}

export default Landing
