import { Box, type BoxProps, Image } from '@chakra-ui/react'
import type { DeviceName } from './screens'

const FRAMES: Record<DeviceName, { ratio: number; frame: BoxProps }> = {
  phone: { ratio: 390 / 844, frame: { borderWidth: '6px', borderRadius: '30px' } },
  tablet: { ratio: 834 / 1112, frame: { borderWidth: '9px', borderRadius: '24px' } },
  computer: { ratio: 1440 / 900, frame: { borderWidth: '9px', borderRadius: '16px' } },
}

type DeviceProps = Omit<BoxProps, 'children'> & {
  kind: DeviceName
  /** Stacked so they fade into each other. The hidden ones are not drawn, which keeps scrolling smooth. */
  pictures: readonly { src: string; alt: string }[]
  shown?: number
  /** The first picture of the page should not wait to be scrolled to. */
  isUrgent?: boolean
}

/** A phone, tablet or laptop with a picture of the app on its screen. */
export const Device = ({ kind, pictures, shown = 0, isUrgent, ...rest }: DeviceProps) => {
  const { ratio, frame } = FRAMES[kind]
  return (
    <Box {...rest}>
      <Box bg="navy" borderColor="navy" overflow="hidden" {...frame}>
        <Box position="relative" aspectRatio={ratio} bg="canvas">
          {pictures.map(({ src, alt }, index) => (
            <Image
              key={src}
              src={src}
              alt={alt}
              aria-hidden={index !== shown}
              loading={isUrgent && index === 0 ? 'eager' : 'lazy'}
              decoding="async"
              position="absolute"
              inset="0"
              w="full"
              h="full"
              objectFit="cover"
              objectPosition="top"
              opacity={index === shown ? 1 : 0}
              visibility={index === shown ? 'visible' : 'hidden'}
              transition="opacity 0.25s ease, visibility 0.25s"
            />
          ))}
        </Box>
      </Box>
      {kind === 'computer' && (
        <Box h={{ base: '8px', lg: '14px' }} mx="-5%" bg="navy.soft" borderBottomRadius="14px" />
      )}
    </Box>
  )
}
