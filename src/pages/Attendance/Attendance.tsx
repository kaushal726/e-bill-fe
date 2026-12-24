import { Stack } from '@chakra-ui/react'
import { useSearchParams } from 'react-router-dom'
import { Segments } from '@/components/form/fields'
import { Page } from '@/components/shell/Page'
import { MarkAttendance } from './MarkAttendance'
import { PaySheet } from './PaySheet'

const TABS = [
  { value: 'mark', label: 'Daily' },
  { value: 'pay', label: 'Pay' },
] as const

const Attendance = () => {
  const [params, setParams] = useSearchParams()
  const tab = params.get('tab') === 'pay' ? 'pay' : 'mark'

  return (
    <Page
      title="Attendance"
      actions={
        <Segments
          label="Section"
          value={tab}
          options={TABS}
          onChange={(value) => setParams(value === 'pay' ? { tab: 'pay' } : {}, { replace: true })}
        />
      }
    >
      <Stack key={tab} gap={{ base: '3', md: '4' }} animation="riseIn">
        {tab === 'pay' ? <PaySheet /> : <MarkAttendance />}
      </Stack>
    </Page>
  )
}

export default Attendance
