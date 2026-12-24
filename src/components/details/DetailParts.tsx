import { Box, HStack, Skeleton, Stack, Text } from '@chakra-ui/react'
import type { ReactNode } from 'react'
import type { Tone } from '@/components/data/StatusBadge'

type SectionProps = { title?: string; action?: ReactNode; children: ReactNode }

export const DetailSection = ({ title, action, children }: SectionProps) => (
  <Box as="section">
    {title && (
      <HStack mb="2" minH="24px" justify="space-between">
        <Text as="h3" fontSize="sm" fontWeight="600">
          {title}
        </Text>
        {action}
      </HStack>
    )}
    {children}
  </Box>
)

export type Fact = { label: string; value: ReactNode; strong?: boolean; tone?: Tone }

const TONE_COLOR: Partial<Record<Tone, string>> = { good: 'good', bad: 'bad', warn: 'warn' }

/** Label and value lines. Lines without a value are left out. */
export const Facts = ({ items }: { items: (Fact | null | false | undefined)[] }) => (
  <Box borderWidth="1px" borderColor="line" borderRadius="12px" overflow="hidden">
    {items
      .filter((item): item is Fact => !!item && item.value !== '' && item.value != null)
      .map((item, index) => (
        <HStack
          key={item.label}
          px="4"
          py="2.5"
          gap="4"
          justify="space-between"
          align="flex-start"
          borderTopWidth={index ? '1px' : 0}
          borderColor="line"
          fontSize="sm"
        >
          <Text color="ink.muted" flexShrink={0}>
            {item.label}
          </Text>
          <Text
            as="div"
            textAlign="right"
            fontWeight={item.strong ? '700' : '500'}
            color={(item.tone && TONE_COLOR[item.tone]) ?? 'ink'}
            fontVariantNumeric="tabular-nums"
            minW="0"
            overflowWrap="anywhere"
          >
            {item.value}
          </Text>
        </HStack>
      ))}
  </Box>
)

type BigFigureProps = { label: string; value: string; hint?: string; tone?: 'good' | 'bad' }

/** The one number that matters most in a drawer. */
export const BigFigure = ({ label, value, hint, tone }: BigFigureProps) => (
  <Box bg="surface.muted" borderRadius="14px" px="4" py="3.5">
    <Text fontSize="xs" color="ink.muted" fontWeight="500">
      {label}
    </Text>
    <Text
      fontSize={{ base: 'xl', md: '2xl' }}
      fontWeight="700"
      letterSpacing="-0.02em"
      color={tone ?? 'ink'}
      fontVariantNumeric="tabular-nums"
    >
      {value}
    </Text>
    {hint && (
      <Text fontSize="xs" color="ink.muted">
        {hint}
      </Text>
    )}
  </Box>
)

type LineRowProps = {
  title: ReactNode
  text?: ReactNode
  value: ReactNode
  valueText?: ReactNode
  onClick?: () => void
}

export const LineRow = ({ title, text, value, valueText, onClick }: LineRowProps) => (
  <HStack
    as={onClick ? 'button' : 'div'}
    onClick={onClick}
    w="full"
    textAlign="left"
    px="4"
    py="2.5"
    gap="4"
    fontSize="sm"
    align="flex-start"
    borderTopWidth="1px"
    borderColor="line"
    _first={{ borderTopWidth: 0 }}
    _hover={onClick ? { bg: 'surface.muted' } : undefined}
  >
    <Box flex="1" minW="0">
      <Text as="div" fontWeight="500">
        {title}
      </Text>
      {text && (
        <Text as="div" fontSize="xs" color="ink.muted">
          {text}
        </Text>
      )}
    </Box>
    <Box textAlign="right" flexShrink={0} fontVariantNumeric="tabular-nums">
      <Text as="div" fontWeight="600">
        {value}
      </Text>
      {valueText && (
        <Text as="div" fontSize="xs" color="ink.muted">
          {valueText}
        </Text>
      )}
    </Box>
  </HStack>
)

export const LineList = ({ children }: { children: ReactNode }) => (
  <Box borderWidth="1px" borderColor="line" borderRadius="12px" overflow="hidden">
    {children}
  </Box>
)

export const DetailsLoading = () => (
  <Stack gap="4" aria-label="Loading">
    <Skeleton h="84px" borderRadius="14px" />
    <Skeleton h="160px" borderRadius="12px" />
    <Skeleton h="120px" borderRadius="12px" />
  </Stack>
)
