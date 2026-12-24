import { Box } from '@chakra-ui/react'
import type { AttendanceStatus, Settlement } from '@/types/models'

export type Tone = 'good' | 'warn' | 'bad' | 'accent' | 'neutral'

const TONES: Record<Tone, { bg: string; color: string }> = {
  good: { bg: 'good.soft', color: 'good' },
  warn: { bg: 'warn.soft', color: 'warn' },
  bad: { bg: 'bad.soft', color: 'bad' },
  accent: { bg: 'accent.soft', color: 'accent.text' },
  neutral: { bg: 'surface.sunken', color: 'ink.soft' },
}

export const StatusBadge = ({ tone, children }: { tone: Tone; children: string }) => (
  <Box
    as="span"
    display="inline-flex"
    alignItems="center"
    px="2"
    h="22px"
    borderRadius="6px"
    fontSize="xs"
    fontWeight="600"
    whiteSpace="nowrap"
    {...TONES[tone]}
  >
    {children}
  </Box>
)

const SETTLEMENTS: Record<Settlement, { label: string; tone: Tone }> = {
  paid: { label: 'Paid', tone: 'good' },
  partial: { label: 'Part paid', tone: 'warn' },
  unpaid: { label: 'Unpaid', tone: 'bad' },
  advance: { label: 'Advance', tone: 'accent' },
}

export const SettlementBadge = ({ value }: { value: Settlement }) => (
  <StatusBadge tone={SETTLEMENTS[value].tone}>{SETTLEMENTS[value].label}</StatusBadge>
)

export const ATTENDANCE: Record<AttendanceStatus, { label: string; tone: Tone }> = {
  present: { label: 'Present', tone: 'good' },
  halfday: { label: 'Half day', tone: 'warn' },
  absent: { label: 'Absent', tone: 'bad' },
  leave: { label: 'Leave', tone: 'accent' },
}
