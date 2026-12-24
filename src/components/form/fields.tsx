import { Box, Field, Input, InputGroup, NativeSelect, Textarea } from '@chakra-ui/react'
import { useId, type HTMLInputTypeAttribute, type ReactNode } from 'react'
import { SlidingHighlight } from '@/components/common/SlidingHighlight'

const CONTROL_STYLE = {
  h: '44px',
  bg: 'surface',
  borderColor: 'line.strong',
  borderRadius: '10px',
  // Below 16px, iPhones zoom the whole page when a field is tapped.
  fontSize: { base: '16px', md: 'sm' },
  // Only the typed text has to be 16px, so the hint can be smaller.
  _placeholder: { fontSize: 'sm' },
  _focusVisible: { borderColor: 'accent', outline: '1px solid', outlineColor: 'accent' },
} as const

type FieldShellProps = {
  label: string
  hint?: string
  error?: string
  required?: boolean
  children: ReactNode
}

export const FieldShell = ({ label, hint, error, required, children }: FieldShellProps) => (
  <Field.Root invalid={!!error} required={required}>
    <Field.Label fontSize="sm" fontWeight="500" color="ink.soft">
      {label}
      <Field.RequiredIndicator />
    </Field.Label>
    {children}
    {error ? (
      <Field.ErrorText>{error}</Field.ErrorText>
    ) : (
      hint && <Field.HelperText color="ink.muted">{hint}</Field.HelperText>
    )}
  </Field.Root>
)

type TextFieldProps = Omit<FieldShellProps, 'children'> & {
  value: string
  onChange: (value: string) => void
  type?: HTMLInputTypeAttribute
  placeholder?: string
  maxLength?: number
  disabled?: boolean
  autoFocus?: boolean
  autoComplete?: string
  max?: string
}

export const TextField = ({ label, hint, error, required, onChange, ...input }: TextFieldProps) => (
  <FieldShell label={label} hint={hint} error={error} required={required}>
    <Input
      {...CONTROL_STYLE}
      {...input}
      data-first-field={input.autoFocus || undefined}
      inputMode={input.type === 'tel' ? 'numeric' : undefined}
      onChange={(event) => onChange(event.target.value)}
    />
  </FieldShell>
)

type NumberFieldProps = Omit<TextFieldProps, 'type' | 'maxLength' | 'max'> & {
  /** Shown inside the field, for example a rupee sign or "%". */
  prefix?: string
  suffix?: string
  /** Two for money. Pass QUANTITY_DECIMALS for a quantity. */
  decimals?: number
}

const NUMBER_PATTERN = /^\d*\.?\d*$/
const MONEY_DECIMALS = 2
export const QUANTITY_DECIMALS = 3

/** Extra decimals are refused, so the amount on screen is always the amount saved. */
const canType = (next: string, current: string, decimals: number) =>
  NUMBER_PATTERN.test(next) &&
  ((next.split('.')[1] ?? '').length <= decimals || next.length < current.length)

export const NumberField = ({
  label,
  hint,
  error,
  required,
  onChange,
  prefix,
  suffix,
  decimals,
  ...input
}: NumberFieldProps) => (
  <FieldShell label={label} hint={hint} error={error} required={required}>
    <NumberInput
      {...input}
      onChange={onChange}
      prefix={prefix}
      suffix={suffix}
      decimals={decimals}
    />
  </FieldShell>
)

type NumberInputProps = {
  value: string
  onChange: (value: string) => void
  prefix?: string
  suffix?: string
  decimals?: number
  placeholder?: string
  disabled?: boolean
  autoFocus?: boolean
  'aria-label'?: string
}

export const NumberInput = ({
  onChange,
  prefix,
  suffix,
  decimals = MONEY_DECIMALS,
  ...input
}: NumberInputProps) => (
  <InputGroup
    startElement={prefix}
    endElement={suffix}
    startElementProps={{ color: 'ink.muted', fontSize: 'sm' }}
    endElementProps={{ color: 'ink.muted', fontSize: 'sm' }}
  >
    <Input
      {...CONTROL_STYLE}
      {...input}
      data-first-field={input.autoFocus || undefined}
      inputMode="decimal"
      fontVariantNumeric="tabular-nums"
      onFocus={(event) => event.target.select()}
      onChange={(event) => {
        if (canType(event.target.value, input.value, decimals)) onChange(event.target.value)
      }}
    />
  </InputGroup>
)

export type Option<V extends string = string> = { value: V; label: string }

type SelectInputProps<V extends string> = {
  value: V
  onChange: (value: V) => void
  options: readonly Option<V>[]
  placeholder?: string
  disabled?: boolean
  'aria-label'?: string
}

export const SelectInput = <V extends string>({
  value,
  onChange,
  options,
  placeholder,
  disabled,
  'aria-label': ariaLabel,
}: SelectInputProps<V>) => (
  <NativeSelect.Root disabled={disabled}>
    <NativeSelect.Field
      {...CONTROL_STYLE}
      aria-label={ariaLabel}
      value={value}
      onChange={(event) => onChange(event.target.value as V)}
    >
      {placeholder !== undefined && <option value="">{placeholder}</option>}
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </NativeSelect.Field>
    <NativeSelect.Indicator color="ink.muted" />
  </NativeSelect.Root>
)

export const SelectField = <V extends string>({
  label,
  hint,
  error,
  required,
  ...select
}: Omit<FieldShellProps, 'children'> & SelectInputProps<V>) => (
  <FieldShell label={label} hint={hint} error={error} required={required}>
    <SelectInput {...select} />
  </FieldShell>
)

export const NoteField = ({ value, onChange }: Pick<TextFieldProps, 'value' | 'onChange'>) => (
  <FieldShell label="Note">
    <Textarea
      {...CONTROL_STYLE}
      h="auto"
      rows={2}
      value={value}
      placeholder="Optional"
      onChange={(event) => onChange(event.target.value)}
    />
  </FieldShell>
)

type SegmentsProps<V extends string> = {
  value: V
  onChange: (value: V) => void
  options: readonly Option<V>[]
  label: string
  fill?: boolean
}

/** A few choices side by side, for when all of them should be visible. */
export const Segments = <V extends string>({
  value,
  onChange,
  options,
  label,
  fill,
}: SegmentsProps<V>) => {
  const group = useId()
  return (
    <Box
      role="radiogroup"
      aria-label={label}
      display="flex"
      w={fill ? 'full' : 'fit-content'}
      maxW="100%"
      overflowX="auto"
      p="3px"
      gap="2px"
      borderRadius="11px"
      bg="surface.sunken"
      css={{ scrollbarWidth: 'none' }}
    >
      {options.map((option) => {
        const isSelected = option.value === value
        return (
          <Box
            key={option.value}
            as="button"
            {...{ type: 'button' }}
            role="radio"
            aria-checked={isSelected}
            onClick={() => onChange(option.value)}
            flex={fill ? '1' : 'none'}
            position="relative"
            px="3.5"
            h={{ base: '40px', md: '34px' }}
            borderRadius="8px"
            fontSize="sm"
            fontWeight="600"
            whiteSpace="nowrap"
            cursor="pointer"
            color={isSelected ? 'ink' : 'ink.muted'}
            transition="color 100ms"
          >
            {isSelected && (
              <SlidingHighlight
                group={group}
                bg="surface"
                borderWidth="1px"
                borderColor="line"
                borderRadius="8px"
              />
            )}
            <Box as="span" position="relative">
              {option.label}
            </Box>
          </Box>
        )
      })}
    </Box>
  )
}
