import { HStack, IconButton, Text } from '@chakra-ui/react'
import { ChevronLeft, ChevronRight } from 'lucide-react'

type StepperProps = {
  label: string
  /** What the arrows move by, for example "day". */
  unit: string
  onStep: (by: number) => void
  canGoNext?: boolean
}

/** Previous and next arrows around a day, week or month. */
export const Stepper = ({ label, unit, onStep, canGoNext = true }: StepperProps) => (
  <HStack gap="1" borderWidth="1px" borderColor="line.strong" borderRadius="12px" bg="surface">
    <IconButton
      aria-label={`Previous ${unit}`}
      variant="ghost"
      boxSize="42px"
      onClick={() => onStep(-1)}
    >
      <ChevronLeft size={18} />
    </IconButton>
    <Text
      flex="1"
      minW="124px"
      textAlign="center"
      fontSize="sm"
      fontWeight="600"
      whiteSpace="nowrap"
    >
      {label}
    </Text>
    <IconButton
      aria-label={`Next ${unit}`}
      variant="ghost"
      boxSize="42px"
      disabled={!canGoNext}
      onClick={() => onStep(1)}
    >
      <ChevronRight size={18} />
    </IconButton>
  </HStack>
)
