import { SimpleGrid, Text } from '@chakra-ui/react'
import { API_ENDPOINTS } from '@/api/apiEndpoints'
import { request } from '@/api/request'
import { TextField } from '@/components/form/fields'
import { FormModal } from '@/components/form/FormModal'
import { useApiMutation } from '@/hooks/useApi'
import { useForm } from '@/hooks/useForm'
import type { Supplier } from '@/types/models'
import { collectErrors, isGstin, isMobile } from '@/utils/validate'

const TEXT_KEYS = [
  'name',
  'mobileNumber',
  'address',
  'gstNumber',
  'bankName',
  'accountHolderName',
  'bankAccountNumber',
  'ifscCode',
] as const

type SupplierValues = Record<(typeof TEXT_KEYS)[number], string>

const validate = (form: SupplierValues) =>
  collectErrors<keyof SupplierValues>({
    name: !form.name.trim() && 'Name is required',
    mobileNumber: !isMobile(form.mobileNumber) && 'Enter a 10 digit mobile number',
    gstNumber:
      !!form.gstNumber.trim() && !isGstin(form.gstNumber) && 'GST number has 15 characters',
  })

type SupplierFormProps = {
  supplier?: Supplier
  onClose: () => void
  onSaved?: (supplier: Supplier) => void
}

export const SupplierForm = ({ supplier, onClose, onSaved }: SupplierFormProps) => {
  const initial = Object.fromEntries(
    TEXT_KEYS.map((key) => [key, supplier?.[key] ?? '']),
  ) as SupplierValues
  const form = useForm(initial, validate)
  const save = useApiMutation(
    (body: SupplierValues) =>
      supplier
        ? request<Supplier>('patch', `${API_ENDPOINTS.SUPPLIERS.UPDATE}/${supplier._id}`, { body })
        : request<Supplier>('post', API_ENDPOINTS.SUPPLIERS.CREATE, { body }),
    'Supplier saved',
  )

  const submit = () =>
    form.submit((values) =>
      save.mutate(values, {
        onSuccess: (saved) => {
          onSaved?.(saved)
          onClose()
        },
      }),
    )

  const field = (key: keyof SupplierValues, label: string) => (
    <TextField
      label={label}
      value={form.values[key]}
      error={form.errors[key]}
      onChange={form.set(key)}
    />
  )

  return (
    <FormModal
      open
      onClose={onClose}
      onSubmit={submit}
      title={supplier ? 'Edit supplier' : 'New supplier'}
      submitLabel="Save supplier"
      isSaving={save.isPending}
      width="600px"
    >
      <SimpleGrid columns={{ base: 1, md: 2 }} gap="4">
        <TextField
          label="Name"
          required
          autoFocus
          value={form.values.name}
          error={form.errors.name}
          onChange={form.set('name')}
        />
        <TextField
          label="Mobile number"
          required
          type="tel"
          maxLength={10}
          value={form.values.mobileNumber}
          error={form.errors.mobileNumber}
          onChange={form.set('mobileNumber')}
        />
        {field('address', 'Address')}
        {field('gstNumber', 'GST number')}
      </SimpleGrid>
      <Text fontSize="sm" fontWeight="600" mt="2">
        Bank details
      </Text>
      <SimpleGrid columns={{ base: 1, md: 2 }} gap="4">
        {field('bankName', 'Bank name')}
        {field('accountHolderName', 'Account holder')}
        {field('bankAccountNumber', 'Account number')}
        {field('ifscCode', 'IFSC code')}
      </SimpleGrid>
    </FormModal>
  )
}
