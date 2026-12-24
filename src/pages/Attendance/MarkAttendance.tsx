import { Box, Button, Flex, HStack, SimpleGrid, Skeleton, Stack, Text } from '@chakra-ui/react'
import { CalendarCheck } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { API_ENDPOINTS } from '@/api/apiEndpoints'
import { request } from '@/api/request'
import { Panel } from '@/components/data/Panel'
import { EmptyState, ErrorState } from '@/components/data/States'
import { ATTENDANCE } from '@/components/data/StatusBadge'
import { Stepper } from '@/components/data/Stepper'
import { useApiMutation, useApiQuery } from '@/hooks/useApi'
import type { AttendanceRecord, AttendanceStatus, Staff } from '@/types/models'
import { formatDate, shiftDay, toDay } from '@/utils/dates'
import { titleCase } from '@/utils/format'

const STATUSES: AttendanceStatus[] = ['present', 'halfday', 'absent', 'leave']
const SELECTED: Record<AttendanceStatus, string> = {
  present: 'good',
  halfday: 'warn',
  absent: 'bad',
  leave: 'navy',
}

type Mark = { staffId: string; status: AttendanceStatus }

type StatusButtonsProps = {
  name: string
  value?: AttendanceStatus
  isFuture: boolean
  onPick: (status: AttendanceStatus) => void
}

const StatusButtons = ({ name, value, isFuture, onPick }: StatusButtonsProps) => (
  <SimpleGrid
    columns={4}
    gap="1.5"
    w={{ base: 'full', md: '380px' }}
    role="group"
    aria-label={name}
  >
    {STATUSES.map((status) => {
      const isPicked = value === status
      return (
        <Button
          key={status}
          variant="outline"
          h={{ base: '44px', md: '38px' }}
          px="0"
          fontSize="13px"
          aria-pressed={isPicked}
          // Only leave can be planned ahead.
          disabled={isFuture && status !== 'leave'}
          bg={isPicked ? SELECTED[status] : 'surface'}
          color={isPicked ? 'white' : 'ink.soft'}
          borderColor={isPicked ? SELECTED[status] : 'line.strong'}
          _hover={isPicked ? { bg: SELECTED[status] } : undefined}
          onClick={() => onPick(status)}
        >
          {ATTENDANCE[status].label}
        </Button>
      )
    })}
  </SimpleGrid>
)

const describeDay = (day: string) =>
  day === toDay() ? `Today, ${formatDate(day)}` : formatDate(day)

const countLine = (marks: Map<string, AttendanceStatus>, total: number) => {
  const counts = STATUSES.map((status) => ({
    status,
    count: [...marks.values()].filter((value) => value === status).length,
  })).filter(({ count }) => count > 0)
  const left = total - marks.size
  return [
    ...counts.map(({ status, count }) => `${count} ${ATTENDANCE[status].label.toLowerCase()}`),
    ...(left > 0 ? [`${left} not marked`] : []),
  ].join(', ')
}

export const MarkAttendance = () => {
  const navigate = useNavigate()
  const [day, setDay] = useState(toDay())
  // Shown at once while the save is on its way.
  const [pending, setPending] = useState<Record<string, AttendanceStatus>>({})
  const team = useApiQuery<{ staff: Staff[] }>(API_ENDPOINTS.STAFF.BASE, {
    status: 'active',
    page: 1,
    limit: 100,
  })
  const saved = useApiQuery<AttendanceRecord[]>(API_ENDPOINTS.ATTENDANCE.DATE, { date: day })
  const save = useApiMutation((records: Mark[]) =>
    request('post', API_ENDPOINTS.ATTENDANCE.MARK_BULK, { body: { date: day, records } }),
  )

  const staff = (team.data?.staff ?? []).filter(({ joinDate }) => toDay(joinDate) <= day)
  const isStale = saved.isPlaceholderData
  const marks = new Map<string, AttendanceStatus>([
    ...(isStale ? [] : (saved.data ?? []).map((row) => [row.staffId._id, row.status] as const)),
    ...Object.entries(pending),
  ])
  const shownMarks = new Map([...marks].filter(([id]) => staff.some(({ _id }) => _id === id)))
  const unmarked = staff.filter(({ _id }) => !marks.has(_id))
  const isFuture = day > toDay()

  const mark = (records: Mark[]) => {
    setPending((now) => ({
      ...now,
      ...Object.fromEntries(records.map(({ staffId, status }) => [staffId, status])),
    }))
    save.mutate(records, { onError: () => setPending({}) })
  }

  const goToDay = (next: string) => {
    setPending({})
    setDay(next)
  }

  const renderList = () => {
    if (team.isError || saved.isError) {
      return (
        <ErrorState
          onRetry={() => {
            team.refetch()
            saved.refetch()
          }}
        />
      )
    }
    if (team.isLoading || saved.isLoading) {
      return (
        <Stack px="5" pb="5" gap="3" aria-label="Loading">
          {STATUSES.map((status) => (
            <Skeleton key={status} h="52px" borderRadius="12px" />
          ))}
        </Stack>
      )
    }
    if (staff.length === 0) {
      return (
        <EmptyState
          icon={CalendarCheck}
          title="Nobody to mark"
          text="Add your staff first. People show up here from the day they joined."
          action={
            <Button h="44px" onClick={() => navigate('/staff')}>
              Go to staff
            </Button>
          }
        />
      )
    }
    return staff.map((person) => (
      <Flex
        key={person._id}
        direction={{ base: 'column', md: 'row' }}
        align={{ base: 'stretch', md: 'center' }}
        gap={{ base: '2.5', md: '4' }}
        px={{ base: '4', md: '5' }}
        py={{ base: '4', md: '2.5' }}
        borderTopWidth="1px"
        borderColor="line"
      >
        <Box flex="1" minW="0">
          <Text fontWeight="600" fontSize="sm" truncate>
            {person.name}
          </Text>
          <Text fontSize="xs" color="ink.muted">
            {titleCase(person.role)}
          </Text>
        </Box>
        <StatusButtons
          name={person.name}
          value={marks.get(person._id)}
          isFuture={isFuture}
          onPick={(status) => mark([{ staffId: person._id, status }])}
        />
      </Flex>
    ))
  }

  return (
    <Panel>
      <Flex
        p={{ base: '4', md: '5' }}
        gap="3"
        direction={{ base: 'column', md: 'row' }}
        align={{ base: 'stretch', md: 'center' }}
      >
        <Stepper label={describeDay(day)} unit="day" onStep={(by) => goToDay(shiftDay(day, by))} />
        <HStack flex="1" justify="space-between" minH="40px">
          <Text fontSize="sm" color="ink.soft">
            {!isStale && staff.length > 0 && countLine(shownMarks, staff.length)}
          </Text>
          {!isFuture && !isStale && saved.data && unmarked.length > 0 && (
            <Button
              variant="outline"
              h="40px"
              flexShrink={0}
              onClick={() => mark(unmarked.map(({ _id }) => ({ staffId: _id, status: 'present' })))}
            >
              Mark {unmarked.length === staff.length ? 'all' : 'rest'} present
            </Button>
          )}
        </HStack>
      </Flex>
      {renderList()}
    </Panel>
  )
}
