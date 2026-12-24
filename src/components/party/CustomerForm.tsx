import { SimpleGrid } from '@chakra-ui/react'
import { API_ENDPOINTS } from '@/api/apiEndpoints'
import { request } from '@/api/request'
import { TextField } from '@/components/form/fields'
import { FormModal } from '@/components/form/FormModal'
import { useApiMutation } from '@/hooks/useApi'
import { useForm } from '@/hooks/useForm'
import type { Customer } from '@/types/models'
import { collectErrors, isEmail, isMobile } from '@/utils/validate'

type CustomerValues = { name: string; mobileNumber: string; email: string; address: string }

const validate = (form: CustomerValues) =>
  collectErrors<keyof CustomerValues>({
    name: !form.name.trim() && 'Name is required',
    mobileNumber: !isMobile(form.mobileNumber) && 'Enter a 10 digit mobile number',
    email: !!form.email.trim() && !isEmail(form.email) && 'Enter a valid email',
  })

type CustomerFormProps = {
  customer?: Customer
  onClose: () => void
  onSaved?: (customer: Customer) => void
}

export const CustomerForm = ({ customer, onClose, onSaved }: CustomerFormProps) => {
  const form = useForm<CustomerValues>(
    {
      name: customer?.name ?? '',
      mobileNumber: customer?.mobileNumber ?? '',
      email: customer?.email ?? '',
      address: customer?.address ?? '',
    },
    validate,
  )
  const save = useApiMutation(
    (body: CustomerValues) =>
      customer
        ? request<Customer>('patch', `${API_ENDPOINTS.CUSTOMERS.UPDATE}/${customer._id}`, { body })
        : request<Customer>('post', API_ENDPOINTS.CUSTOMERS.CREATE, { body }),
    'Customer saved',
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

  return (
    <FormModal
      open
      onClose={onClose}
      onSubmit={submit}
      title={customer ? 'Edit customer' : 'New customer'}
      submitLabel="Save customer"
      isSaving={save.isPending}
    >
      <TextField
        label="Name"
        required
        autoFocus
        value={form.values.name}
        error={form.errors.name}
        onChange={form.set('name')}
      />
      <SimpleGrid columns={{ base: 1, md: 2 }} gap="4">
        <TextField
          label="Mobile number"
          required
          type="tel"
          maxLength={10}
          value={form.values.mobileNumber}
          error={form.errors.mobileNumber}
          onChange={form.set('mobileNumber')}
        />
        <TextField
          label="Email"
          type="email"
          value={form.values.email}
          error={form.errors.email}
          onChange={form.set('email')}
        />
      </SimpleGrid>
      <TextField label="Address" value={form.values.address} onChange={form.set('address')} />
    </FormModal>
  )
}
