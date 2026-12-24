import { Center, HStack, SimpleGrid, Text } from '@chakra-ui/react'
import { ATTENDANCE } from '@/components/data/StatusBadge'
import type { AttendanceRecord, AttendanceStatus } from '@/types/models'
import { monthDays, toDay } from '@/utils/dates'

const WEEKDAYS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su']
const CELL_COLORS: Record<AttendanceStatus, { bg: string; color: string }> = {
  present: { bg: 'good.soft', color: 'good' },
  halfday: { bg: 'warn.soft', color: 'warn' },
  absent: { bg: 'bad.soft', color: 'bad' },
  leave: { bg: 'surface.sunken', color: 'ink' },
}

/** Empty cells before the 1st, for a week that starts on Monday. */
const leadingBlanks = (firstDay: string) => (new Date(firstDay).getUTCDay() + 6) % 7

type AttendanceCalendarProps = { month: string; records: AttendanceRecord[] }

export const AttendanceCalendar = ({ month, records }: AttendanceCalendarProps) => {
  const { from, to } = monthDays(month)
  const statusByDay = new Map(records.map((record) => [record.date.slice(0, 10), record.status]))
  const today = toDay()

  return (
    <>
      <SimpleGrid columns={7} gap="1.5">
        {WEEKDAYS.map((day) => (
          <Text key={day} fontSize="xs" color="ink.muted" textAlign="center">
            {day}
          </Text>
        ))}
        {Array.from({ length: leadingBlanks(from) }, (_, index) => (
          <span key={index} />
        ))}
        {Array.from({ length: Number(to.slice(8)) }, (_, index) => {
          const day = `${month}-${String(index + 1).padStart(2, '0')}`
          const status = statusByDay.get(day)
          return (
            <Center
              key={day}
              h="38px"
              borderRadius="11px"
              fontSize="sm"
              fontWeight="600"
              borderWidth={day === today ? '2px' : '1px'}
              borderColor={day === today ? 'accent' : status ? 'transparent' : 'line'}
              color="ink.muted"
              aria-label={`${index + 1}, ${status ? ATTENDANCE[status].label : 'not marked'}`}
              {...(status && CELL_COLORS[status])}
            >
              {index + 1}
            </Center>
          )
        })}
      </SimpleGrid>
      <HStack mt="3" gap="4" wrap="wrap">
        {(Object.keys(CELL_COLORS) as AttendanceStatus[]).map((status) => (
          <HStack key={status} gap="1.5" fontSize="xs" color="ink.soft">
            <Center boxSize="12px" borderRadius="4px" bg={CELL_COLORS[status].bg} aria-hidden />
            {ATTENDANCE[status].label}
          </HStack>
        ))}
      </HStack>
    </>
  )
}
