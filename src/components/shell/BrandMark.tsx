import { chakra, type HTMLChakraProps } from '@chakra-ui/react'
import { PAINT } from '@/styles/paint'

const TORN_BILL = 'M3 7a5 5 0 0 1 5-5h16a5 5 0 0 1 5 5v23l-4.33-4-4.33 4L16 26l-4.34 4-4.33-4L3 30z'
const RUPEE = 'M9.5 7.5h13M9.5 12.5h13M11 7.5c8.5 0 8.5 9.8 0 9.8l6.8 5.2'

type BrandMarkProps = HTMLChakraProps<'svg'> & {
  /** Dark bill, for a mint background. */
  isDark?: boolean
}

/** A torn bill. The browser tab icon in public/favicon.svg is the same drawing. */
export const BrandMark = ({ isDark = false, ...props }: BrandMarkProps) => (
  <chakra.svg viewBox="0 0 32 32" flexShrink={0} aria-hidden {...props}>
    <chakra.path d={TORN_BILL} fill={isDark ? 'ink' : PAINT.mint} />
    <chakra.path
      d={RUPEE}
      fill="none"
      stroke={isDark ? PAINT.mint : 'ink'}
      strokeWidth="3.2"
      strokeLinejoin="round"
    />
  </chakra.svg>
)
