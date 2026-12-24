import { Box, Flex, Grid, Heading, HStack, Text } from '@chakra-ui/react'
import type { ReactNode } from 'react'

type DashboardCardProps = { title: string; action?: ReactNode; children: ReactNode; minH?: string }

export const DashboardCard = ({ title, action, children, minH }: DashboardCardProps) => (
  <Box
    bg="rgba(255,255,255,0.86)"
    border="1px solid rgba(255,255,255,0.75)"
    borderRadius="28px"
    p={{ base: 4, md: 5 }}
    minH={minH}
    minW="0"
    boxShadow="0 18px 60px rgba(15,23,42,0.08)"
  >
    <Flex justify="space-between" align="center" mb={4} gap={3}>
      <Heading size="md" color="gray.900">
        {title}
      </Heading>
      {action}
    </Flex>
    {children}
  </Box>
)

const TILE_BACKGROUND = {
  dark: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
  warm: 'linear-gradient(135deg, #9a3412 0%, #f97316 100%)',
  cool: 'linear-gradient(135deg, #115e59 0%, #14b8a6 100%)',
}

type StatTileProps = {
  label: string
  value: string
  helper: string
  icon: ReactNode
  tone: keyof typeof TILE_BACKGROUND
  onClick: () => void
}

export const StatTile = ({ label, value, helper, icon, tone, onClick }: StatTileProps) => (
  <Box
    as="button"
    onClick={onClick}
    textAlign="left"
    cursor="pointer"
    p={5}
    minW="0"
    borderRadius="26px"
    color="white"
    bg={TILE_BACKGROUND[tone]}
    boxShadow="0 18px 40px rgba(15,23,42,0.16)"
  >
    <Flex justify="space-between" align="start" gap={3}>
      <Box minW="0">
        <Text fontSize="sm" color="whiteAlpha.800">
          {label}
        </Text>
        <Text
          mt={2}
          fontSize={{ base: '2xl', '2xl': '3xl' }}
          fontWeight="800"
          letterSpacing="-0.03em"
        >
          {value}
        </Text>
        <Text mt={2} fontSize="sm" color="whiteAlpha.800">
          {helper}
        </Text>
      </Box>
      <Flex
        align="center"
        justify="center"
        boxSize="44px"
        flexShrink={0}
        borderRadius="18px"
        bg="whiteAlpha.200"
      >
        {icon}
      </Flex>
    </Flex>
  </Box>
)

export const EmptyChart = ({ message }: { message: string }) => (
  <Flex minH="220px" align="center" justify="center">
    <Text fontSize="sm" color="gray.500">
      {message}
    </Text>
  </Flex>
)

type CountGridProps = { items: { label: string; value: number }[]; columns: number }

/** Small white count boxes, used inside the tinted panels. */
export const CountGrid = ({ items, columns }: CountGridProps) => (
  <Grid templateColumns={`repeat(${columns}, minmax(0, 1fr))`} gap={3}>
    {items.map((item) => (
      <Box key={item.label} p={3} borderRadius="18px" bg="white">
        <Text fontSize="xs" color="gray.500">
          {item.label}
        </Text>
        <Text fontSize="xl" fontWeight="800" color="gray.900">
          {item.value}
        </Text>
      </Box>
    ))}
  </Grid>
)

type TintedPanelProps = {
  tint: 'orange' | 'teal'
  title: string
  icon: ReactNode
  children: ReactNode
}

export const TintedPanel = ({ tint, title, icon, children }: TintedPanelProps) => (
  <Box p={4} borderRadius="24px" bg={`${tint}.50`} border="1px solid" borderColor={`${tint}.100`}>
    <HStack justify="space-between" mb={3}>
      <Text fontWeight="700" color="gray.900">
        {title}
      </Text>
      {icon}
    </HStack>
    {children}
  </Box>
)
