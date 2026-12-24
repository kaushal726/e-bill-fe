import { Box, type BoxProps } from '@chakra-ui/react'
import { motion, useReducedMotion } from 'framer-motion'

const STILL = { duration: 0 } as const
const SLIDE = { duration: 0.14, ease: 'easeOut' } as const

type SlidingHighlightProps = BoxProps & {
  /** Same for every choice of one group, so the highlight moves between them. */
  group: string
}

/** Background of the selected choice. It slides over when another one is picked. */
export const SlidingHighlight = ({ group, ...style }: SlidingHighlightProps) => {
  const isStill = useReducedMotion()
  return (
    <Box asChild position="absolute" inset="0" aria-hidden {...style}>
      <motion.div layoutId={group} transition={isStill ? STILL : SLIDE} />
    </Box>
  )
}
