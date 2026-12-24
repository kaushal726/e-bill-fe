import { HStack, Text } from '@chakra-ui/react'
import { BrandMark } from './BrandMark'

const DISPLAY_NAME = {
  fontFamily: 'display',
  fontWeight: '800',
  lineHeight: '1',
  letterSpacing: '-0.035em',
}

const SIZES = {
  sm: {
    gap: '2.5',
    mark: '32px',
    name: { fontWeight: '700', fontSize: 'md', letterSpacing: '-0.01em' },
  },
  /** The sidebar. */
  md: { gap: '3', mark: '42px', name: { ...DISPLAY_NAME, fontSize: '32px' } },
  /** Pages where the name is the main thing, like log in. */
  lg: {
    gap: { base: '2.5', lg: '3.5' },
    mark: { base: '46px', lg: '60px' },
    name: { ...DISPLAY_NAME, fontSize: { base: '34px', lg: '44px' } },
  },
}

type BrandProps = { isOnMint?: boolean; size?: keyof typeof SIZES }

export const Brand = ({ isOnMint = false, size = 'sm' }: BrandProps) => {
  const { gap, mark, name } = SIZES[size]
  return (
    <HStack gap={gap}>
      <BrandMark boxSize={mark} isDark={isOnMint} />
      <Text {...name}>e-BillX</Text>
    </HStack>
  )
}
