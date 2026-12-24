import { Box, Button, Flex, IconButton } from '@chakra-ui/react'
import { Pause, Play } from 'lucide-react'
import { useRef, useState } from 'react'
import { Device } from '@/components/showcase/Device'
import { PAINT } from '@/styles/paint'
import { Heading, Lead, Panel, Reveal } from './parts'
import { type DeviceName, SCREENS } from '@/components/showcase/screens'
import { useAutoplay } from './useAutoplay'

const DEVICES: { value: DeviceName; label: string; phoneWidth: string }[] = [
  { value: 'phone', label: 'Phone', phoneWidth: '64%' },
  { value: 'tablet', label: 'Tablet', phoneWidth: '88%' },
  { value: 'computer', label: 'Computer', phoneWidth: '90%' },
]

const picturesFor = (device: DeviceName) =>
  SCREENS.map((screen) => ({
    src: screen[device],
    alt: `e-BillX ${screen.name.toLowerCase()} screen on a ${device}`,
  }))
const PICTURES: Record<DeviceName, ReturnType<typeof picturesFor>> = {
  phone: picturesFor('phone'),
  tablet: picturesFor('tablet'),
  computer: picturesFor('computer'),
}

type ChipProps = { label: string; isOn: boolean; onClick: () => void }

const Chip = ({ label, isOn, onClick }: ChipProps) => (
  <Button
    h="44px"
    px={{ base: '4', md: '5' }}
    borderRadius="full"
    bg={isOn ? 'white' : 'transparent'}
    color={isOn ? 'ink' : 'white'}
    borderWidth="1px"
    borderColor={isOn ? 'white' : 'whiteAlpha.500'}
    _hover={{ bg: isOn ? 'white' : 'whiteAlpha.200' }}
    aria-pressed={isOn}
    onClick={onClick}
  >
    {label}
  </Button>
)

/** Computers and tablets see the three devices side by side. */
const SideBySide = ({ shown }: { shown: number }) => (
  <Flex hideBelow="md" align="flex-end" justify="center" gap="4%" mt="14" px="3%">
    <Device kind="computer" pictures={PICTURES.computer} shown={shown} flex="1440" />
    <Device kind="tablet" pictures={PICTURES.tablet} shown={shown} flex="560" />
    <Device kind="phone" pictures={PICTURES.phone} shown={shown} flex="300" />
  </Flex>
)

/** Phones see one device at a time, as large as it fits. */
const OneAtATime = ({ shown }: { shown: number }) => {
  const [device, setDevice] = useState<DeviceName>('phone')
  return (
    <Box hideFrom="md" mt="6">
      <Flex h="470px" align="center" justify="center">
        {DEVICES.filter(({ value }) => value === device).map(({ value, phoneWidth }) => (
          <Device
            key={value}
            kind={value}
            pictures={PICTURES[value]}
            shown={shown}
            w={phoneWidth}
            maxW={value === 'phone' ? '214px' : '330px'}
          />
        ))}
      </Flex>
      <Flex mt="6" gap="2" justify="center">
        {DEVICES.map(({ value, label }) => (
          <Chip
            key={value}
            label={label}
            isOn={value === device}
            onClick={() => setDevice(value)}
          />
        ))}
      </Flex>
    </Box>
  )
}

export const DeviceShow = () => {
  const ref = useRef<HTMLDivElement>(null)
  const { current, isPlaying, canPlay, pick, toggle } = useAutoplay({ ref, count: SCREENS.length })
  return (
    <Panel bg={PAINT.deep} color="white">
      <Reveal>
        <Heading>Same shop on every screen.</Heading>
        <Lead mt="4">
          Make a bill on your phone and it is on the counter computer too. Nothing to install, it
          opens in your browser.
        </Lead>
      </Reveal>
      <Box ref={ref}>
        <Flex
          mt={{ base: '6', lg: '8' }}
          gap="2"
          wrap="wrap"
          role="group"
          aria-label="Screens of the app"
        >
          {SCREENS.map(({ name }, index) => (
            <Chip key={name} label={name} isOn={index === current} onClick={() => pick(index)} />
          ))}
          {canPlay && (
            <IconButton
              aria-label={isPlaying ? 'Stop changing screens' : 'Change screens by itself'}
              variant="ghost"
              color="white"
              boxSize="44px"
              borderRadius="full"
              _hover={{ bg: 'whiteAlpha.200' }}
              onClick={toggle}
            >
              {isPlaying ? <Pause size={18} /> : <Play size={18} />}
            </IconButton>
          )}
        </Flex>
        <SideBySide shown={current} />
        <OneAtATime shown={current} />
      </Box>
    </Panel>
  )
}
