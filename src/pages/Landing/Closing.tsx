import { Box, Flex } from '@chakra-ui/react'
import { AnimatePresence, motion, useInView } from 'framer-motion'
import type { RefObject } from 'react'
import { MadeBy } from '@/components/common/MadeBy'
import { PAINT } from '@/styles/paint'
import { formatMoney } from '@/utils/format'
import { PLANS } from '@/utils/plans'
import { GetAppButton, Heading, Lead, Panel } from './parts'

const [CHEAPEST] = PLANS

export const LastCall = () => (
  <Panel bg={PAINT.mint} color="ink" mt="2">
    <Flex
      direction={{ base: 'column', lg: 'row' }}
      align={{ base: 'stretch', lg: 'flex-end' }}
      justify="space-between"
      gap="8"
    >
      <Box>
        <Heading fontSize={{ base: '44px', md: '64px', lg: '88px' }}>
          Make your next bill here.
        </Heading>
        <Lead mt="4" fontWeight="500">
          From {formatMoney(CHEAPEST.price)} a {CHEAPEST.per}. Message us and we set up your shop.
        </Lead>
      </Box>
      <GetAppButton
        h="60px"
        px="8"
        fontSize="lg"
        flexShrink="0"
        alignSelf={{ sm: 'flex-start', lg: 'flex-end' }}
      />
    </Flex>
  </Panel>
)

export const Footer = () => <MadeBy as="footer" px="5" py="5" />

type PhoneBarProps = Record<'first' | 'last', RefObject<HTMLElement | null>>

/** Keeps the way to get the app at hand on a phone, while neither the first nor the last button is near. */
export const PhoneBar = ({ first, last }: PhoneBarProps) => {
  const isAtFirst = useInView(first, { initial: true })
  const isAtLast = useInView(last)
  const isShown = !isAtFirst && !isAtLast
  return (
    <AnimatePresence>
      {isShown && (
        <Box
          asChild
          hideFrom="md"
          position="fixed"
          insetX="0"
          bottom="0"
          zIndex="docked"
          bg="white"
          borderTopWidth="1px"
          borderColor="line"
          px="3"
          pt="3"
          pb="calc(12px + env(safe-area-inset-bottom))"
        >
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
          >
            <GetAppButton w="full" />
          </motion.div>
        </Box>
      )}
    </AnimatePresence>
  )
}
