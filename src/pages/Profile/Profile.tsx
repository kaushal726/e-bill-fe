import { Box, Button, Grid, SimpleGrid, Stack } from '@chakra-ui/react'
import { API_ENDPOINTS } from '@/api/apiEndpoints'
import { request } from '@/api/request'
import { Panel } from '@/components/data/Panel'
import { ErrorState } from '@/components/data/States'
import { StatusBadge } from '@/components/data/StatusBadge'
import { DetailsLoading, Facts } from '@/components/details/DetailParts'
import { TextField } from '@/components/form/fields'
import { Page } from '@/components/shell/Page'
import { useApiMutation } from '@/hooks/useApi'
import { useForm } from '@/hooks/useForm'
import { useProfile } from '@/hooks/useProfile'
import type { Profile as ProfileData } from '@/types/models'
import { formatDate } from '@/utils/dates'
import { collectErrors, isGstin, isMobile } from '@/utils/validate'
import { BankAccounts } from './BankAccounts'

type ProfileValues = {
  shopName: string
  firstName: string
  lastName: string
  mobileNumber: string
  gstin: string
  address: string
  pincode: string
}

const toValues = (profile: ProfileData): ProfileValues => ({
  shopName: profile.shopName ?? '',
  firstName: profile.firstName ?? '',
  lastName: profile.lastName ?? '',
  mobileNumber: String(profile.mobileNumber ?? ''),
  gstin: profile.gstin ?? '',
  address: profile.address ?? '',
  pincode: profile.pincode ?? '',
})

const validate = (form: ProfileValues) =>
  collectErrors<keyof ProfileValues>({
    shopName: !form.shopName.trim() && 'Shop name is required',
    firstName: !form.firstName.trim() && 'Name is required',
    mobileNumber: !isMobile(form.mobileNumber) && 'Enter a 10 digit mobile number',
    gstin: !!form.gstin.trim() && !isGstin(form.gstin) && 'A GST number has 15 letters and digits',
    pincode:
      !!form.pincode.trim() && !/^\d{6}$/.test(form.pincode.trim()) && 'Enter a 6 digit PIN code',
  })

const ShopForm = ({ profile }: { profile: ProfileData }) => {
  const { values, errors, set, submit } = useForm(toValues(profile), validate)
  const save = useApiMutation(
    (body: Partial<ProfileData>) => request('put', API_ENDPOINTS.AUTH.EDIT, { body }),
    'Profile saved',
  )

  return (
    <Grid
      templateColumns={{ base: 'minmax(0, 1fr)', xl: 'minmax(0, 1.4fr) minmax(0, 1fr)' }}
      gap="4"
      alignItems="start"
    >
      <Stack gap="4">
        <Panel title="Shop details" hint="Printed at the top of every bill">
          <form
            onSubmit={(event) => {
              event.preventDefault()
              submit((form) => save.mutate(form))
            }}
          >
            <Stack px={{ base: '4', md: '5' }} pb="5" gap="4">
              <TextField
                label="Shop name"
                required
                value={values.shopName}
                error={errors.shopName}
                onChange={set('shopName')}
              />
              <TextField label="Address" value={values.address} onChange={set('address')} />
              <SimpleGrid columns={2} gap="4">
                <TextField
                  label="PIN code"
                  maxLength={6}
                  value={values.pincode}
                  error={errors.pincode}
                  onChange={set('pincode')}
                />
                <TextField
                  label="GST number"
                  maxLength={15}
                  value={values.gstin}
                  error={errors.gstin}
                  onChange={set('gstin')}
                />
                <TextField
                  label="Your first name"
                  required
                  value={values.firstName}
                  error={errors.firstName}
                  onChange={set('firstName')}
                />
                <TextField label="Last name" value={values.lastName} onChange={set('lastName')} />
              </SimpleGrid>
              <TextField
                label="Mobile number"
                required
                type="tel"
                maxLength={10}
                value={values.mobileNumber}
                error={errors.mobileNumber}
                onChange={set('mobileNumber')}
              />
              <Button
                type="submit"
                h="44px"
                alignSelf={{ md: 'flex-start' }}
                loading={save.isPending}
              >
                Save details
              </Button>
            </Stack>
          </form>
        </Panel>
      </Stack>
      <Stack gap="4">
        <BankAccounts
          accounts={profile.bankAccounts ?? []}
          isSaving={save.isPending}
          onSave={(bankAccounts, onDone) => save.mutate({ bankAccounts }, { onSuccess: onDone })}
        />
        <Panel title="Account">
          <Box px={{ base: '4', md: '5' }} pb="5">
            <Facts
              items={[
                { label: 'Email', value: profile.emailId },
                profile.subscription && {
                  label: 'Plan',
                  value: (
                    <StatusBadge tone={profile.subscription.isActive ? 'good' : 'bad'}>
                      {profile.subscription.isActive ? 'Active' : 'Ended'}
                    </StatusBadge>
                  ),
                },
                profile.subscription && {
                  label: 'Valid till',
                  value: formatDate(profile.subscription.expiresAt),
                },
              ]}
            />
          </Box>
        </Panel>
      </Stack>
    </Grid>
  )
}

const Profile = () => {
  const { data, isLoading, refetch } = useProfile()
  return (
    <Page title="Shop profile">
      {isLoading && (
        <Panel p="5">
          <DetailsLoading />
        </Panel>
      )}
      {!isLoading && !data && (
        <Panel>
          <ErrorState onRetry={refetch} />
        </Panel>
      )}
      {data && <ShopForm profile={data} />}
    </Page>
  )
}

export default Profile
