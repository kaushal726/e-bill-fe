import { FieldShell } from '@/components/form/fields'
import { PasswordInput } from '@/components/ui/password-input'

type PasswordFieldProps = {
  label: string
  value: string
  error?: string
  autoComplete: 'current-password' | 'new-password'
  onChange: (value: string) => void
}

export const PasswordField = ({ label, error, onChange, ...input }: PasswordFieldProps) => (
  <FieldShell label={label} error={error}>
    <PasswordInput
      {...input}
      h="48px"
      fontSize="16px"
      borderColor="line.strong"
      borderRadius="12px"
      onChange={(event) => onChange(event.target.value)}
    />
  </FieldShell>
)
