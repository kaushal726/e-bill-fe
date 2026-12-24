import { Box } from '@chakra-ui/react'
import { SelectInput } from '@/components/form/fields'
import { PERIODS, type PeriodKey } from '@/utils/dates'

type PeriodPickerProps = { value: PeriodKey; onChange: (value: PeriodKey) => void }

export const PeriodPicker = ({ value, onChange }: PeriodPickerProps) => (
  <Box w={{ base: '148px', md: '170px' }}>
    <SelectInput aria-label="Period" value={value} options={PERIODS} onChange={onChange} />
  </Box>
)
