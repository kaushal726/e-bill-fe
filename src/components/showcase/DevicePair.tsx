import { Box, type BoxProps } from '@chakra-ui/react'
import { motion, useReducedMotion } from 'framer-motion'
import { Device } from './Device'
import { SCREENS } from './screens'

const [DASHBOARD, ...OTHER_SCREENS] = SCREENS
const COMPUTER_PICTURES = [{ src: DASHBOARD.computer, alt: 'e-BillX dashboard on a computer' }]
const PHONE_PICTURES = OTHER_SCREENS.map(({ name, phone }) => ({
  src: phone,
  alt: `e-BillX ${name.toLowerCase()} screen on a phone`,
}))
export const PHONE_SCREEN_COUNT = PHONE_PICTURES.length

type DevicePairProps = BoxProps & { phoneShown?: number }

/** The app on a laptop with a phone in front of it. */
export const DevicePair = ({ phoneShown = 0, ...rest }: DevicePairProps) => {
  const isStill = useReducedMotion()
  const enter = (delay: number) => ({
    initial: isStill ? false : { opacity: 0, transform: 'translateY(40px)' },
    animate: { opacity: 1, transform: 'translateY(0px)' },
    transition: { duration: 0.45, delay, ease: [0.22, 1, 0.36, 1] as const },
  })
  return (
    <Box position="relative" pb={{ base: '6', lg: '10' }} pl={{ base: '8', lg: '16' }} {...rest}>
      <motion.div {...enter(0)}>
        <Device
          kind="computer"
          pictures={COMPUTER_PICTURES}
          isUrgent
          mr={{ base: '4%', lg: '3%' }}
        />
      </motion.div>
      <Box position="absolute" left="0" bottom="0" w={{ base: '29%', md: '22%', lg: '25%' }}>
        <motion.div {...enter(0.12)}>
          <Device kind="phone" pictures={PHONE_PICTURES} shown={phoneShown} isUrgent />
        </motion.div>
      </Box>
    </Box>
  )
}
