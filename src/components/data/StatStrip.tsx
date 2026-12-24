import { Box, Flex, HStack, SimpleGrid, Skeleton, Text } from '@chakra-ui/react'

export type Stat = {
  label: string
  value: string
  hint?: string
  tone?: 'good' | 'bad' | 'warn'
  /** Turns the figure into a shortcut, for example to the matching filter. */
  onClick?: () => void
}

type Source = { isLoading: boolean; data: unknown }

/** The first figure is the main one of the page and stands out. */
type StatStripProps = {
  stats: Stat[]
  /** Every request the figures are worked out from. Leave out when all of it is already here. */
  sources?: Source[]
}

/** In place of a figure that could not be loaded: a zero would be a wrong amount. */
const UNKNOWN = '\u2013'
const withoutFigure = ({ label, onClick }: Stat): Stat => ({ label, onClick, value: UNKNOWN })

const FIGURE = { letterSpacing: '-0.03em', fontVariantNumeric: 'tabular-nums' } as const
/** Lighter tones that stay readable on navy. */
const TONE_ON_NAVY = { good: 'green.300', bad: 'orange.300', warn: 'orange.200' } as const

const DesktopTile = ({
  stat,
  isLead,
  isLoading,
}: {
  stat: Stat
  isLead: boolean
  isLoading: boolean
}) => (
  <Box
    as={stat.onClick ? 'button' : 'div'}
    onClick={stat.onClick}
    textAlign="left"
    minW="0"
    px={{ base: '4', xl: '5' }}
    py="4.5"
    borderRadius="22px"
    bg={isLead ? 'navy' : 'surface'}
    color={isLead ? 'white' : 'ink'}
    borderWidth="1px"
    borderColor={isLead ? 'navy' : 'line'}
    boxShadow="0 8px 30px rgba(15,23,42,0.04)"
    cursor={stat.onClick ? 'pointer' : 'default'}
    transition="border-color 120ms"
    _hover={stat.onClick && { borderColor: 'accent' }}
  >
    <Text fontSize="sm" color={isLead ? 'whiteAlpha.700' : 'ink.muted'}>
      {stat.label}
    </Text>
    <Skeleton loading={isLoading} mt="1" maxW={isLoading ? '130px' : undefined}>
      <Text
        {...FIGURE}
        fontSize="2xl"
        fontWeight="800"
        color={isLead ? 'white' : stat.tone}
        truncate
      >
        {stat.value}
      </Text>
    </Skeleton>
    <Text fontSize="sm" mt="0.5" color={isLead ? 'whiteAlpha.800' : 'ink.muted'} truncate>
      {stat.hint ?? '\u00a0'}
    </Text>
  </Box>
)

/** Phones get one card: a large main figure with the rest in a line under it. */
type PhoneCardProps = { stats: Stat[]; isLoading: boolean }

const PhoneCard = ({ stats: [lead, ...others], isLoading }: PhoneCardProps) => (
  <Box hideFrom="md" bg="navy" color="white" borderRadius="22px" px="5" pt="4.5" pb="4">
    <Flex
      as={lead.onClick ? 'button' : 'div'}
      onClick={lead.onClick}
      direction="column"
      w="full"
      textAlign="left"
    >
      <Text fontSize="sm" color="whiteAlpha.700">
        {lead.label}
      </Text>
      <Skeleton loading={isLoading} my="1">
        <Text {...FIGURE} fontSize="26px" lineHeight="1.1" fontWeight="800">
          {lead.value}
        </Text>
      </Skeleton>
      {lead.hint && (
        <Text fontSize="sm" color="whiteAlpha.800">
          {lead.hint}
        </Text>
      )}
    </Flex>
    {others.length > 0 && (
      <HStack
        mt="4"
        pt="3.5"
        gap="4"
        align="flex-start"
        borderTopWidth="1px"
        borderColor="whiteAlpha.200"
      >
        {others.map((stat) => (
          <Box
            key={stat.label}
            as={stat.onClick ? 'button' : 'div'}
            onClick={stat.onClick}
            flex="1"
            minW="0"
            textAlign="left"
          >
            <Text fontSize="xs" color="whiteAlpha.700" lineHeight="1.3">
              {stat.label}
            </Text>
            <Text
              {...FIGURE}
              fontSize="sm"
              fontWeight="700"
              mt="0.5"
              color={stat.tone && TONE_ON_NAVY[stat.tone]}
              truncate
            >
              {isLoading ? '...' : stat.value}
            </Text>
          </Box>
        ))}
      </HStack>
    )}
  </Box>
)

export const StatStrip = ({ stats, sources = [] }: StatStripProps) => {
  const isLoading = sources.some((source) => source.isLoading)
  const hasFailed = !isLoading && sources.some((source) => source.data === undefined)
  const shown = hasFailed ? stats.map(withoutFigure) : stats

  return (
    <>
      <PhoneCard stats={shown} isLoading={isLoading} />
      <SimpleGrid
        hideBelow="md"
        columns={{ md: shown.length === 3 ? 3 : 2, xl: shown.length }}
        gap={{ base: '3', xl: '4' }}
      >
        {shown.map((stat, index) => (
          <DesktopTile key={stat.label} stat={stat} isLead={index === 0} isLoading={isLoading} />
        ))}
      </SimpleGrid>
    </>
  )
}
