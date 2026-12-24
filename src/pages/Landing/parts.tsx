import { Box, type BoxProps, type ButtonProps, Text, type TextProps } from '@chakra-ui/react'
import { motion, useReducedMotion } from 'framer-motion'
import { MessageCircle } from 'lucide-react'
import type { ReactNode } from 'react'
import { PillButton } from '@/components/common/PillButton'
import { GET_APP_LINK } from '@/utils/plans'

/** One coloured block of the page. */
export const Panel = (props: BoxProps) => (
  <Box
    as="section"
    borderRadius={{ base: '28px', lg: '36px' }}
    px={{ base: '5', lg: '12' }}
    py={{ base: '12', lg: '24' }}
    scrollMarginTop="84px"
    overflow="hidden"
    {...props}
  />
)

export const Heading = (props: TextProps) => (
  <Text
    as="h2"
    fontFamily="display"
    fontWeight="800"
    fontSize={{ base: '38px', md: '48px', lg: '64px' }}
    lineHeight="1"
    letterSpacing="-0.035em"
    textWrap="balance"
    {...props}
  />
)

export const Lead = (props: TextProps) => (
  <Text
    fontSize={{ base: 'lg', lg: 'xl' }}
    lineHeight="1.5"
    maxW="56ch"
    textWrap="pretty"
    {...props}
  />
)

/** Rises into place the first time it is scrolled to. */
export const Reveal = ({ children }: { children: ReactNode }) => {
  const isStill = useReducedMotion()
  return (
    <motion.div
      initial={isStill ? false : { opacity: 0, transform: 'translateY(20px)' }}
      whileInView={{ opacity: 1, transform: 'translateY(0px)' }}
      viewport={{ once: true, margin: '0px 0px -80px 0px' }}
      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  )
}

export const GetAppButton = (props: ButtonProps) => (
  <PillButton asChild {...props}>
    <a href={GET_APP_LINK} target="_blank" rel="noopener noreferrer">
      <MessageCircle size={20} aria-hidden /> Get it on WhatsApp
    </a>
  </PillButton>
)
