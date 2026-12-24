import { Box, Button, HStack, IconButton, SimpleGrid, Stack, Text } from '@chakra-ui/react'
import { Landmark, Pencil, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Panel } from '@/components/data/Panel'
import { EmptyState } from '@/components/data/States'
import { TextField } from '@/components/form/fields'
import { FormModal } from '@/components/form/FormModal'
import { useConfirm } from '@/hooks/useConfirm'
import { useForm } from '@/hooks/useForm'
import type { BankAccount } from '@/types/models'
import { collectErrors } from '@/utils/validate'

const NEW_ACCOUNT: BankAccount = {
  bankName: '',
  accountHolderName: '',
  accountNumber: '',
  ifscCode: '',
  upiId: '',
}

const validate = (form: BankAccount) =>
  collectErrors<keyof BankAccount>({
    bankName: !form.bankName.trim() && 'Bank name is required',
    accountHolderName: !form.accountHolderName.trim() && 'Name is required',
    accountNumber: !/^\d{6,20}$/.test(form.accountNumber.trim()) && 'Enter a valid account number',
    ifscCode: !/^[A-Z]{4}0[A-Z0-9]{6}$/i.test(form.ifscCode.trim()) && 'Enter a valid IFSC code',
  })

type BankFormProps = {
  account: BankAccount
  isSaving: boolean
  onSave: (account: BankAccount) => void
  onClose: () => void
}

const BankForm = ({ account, isSaving, onSave, onClose }: BankFormProps) => {
  const { values, errors, set, submit } = useForm({ ...NEW_ACCOUNT, ...account }, validate)
  return (
    <FormModal
      open
      onClose={onClose}
      onSubmit={() => submit(onSave)}
      title="Bank account"
      submitLabel="Save"
      isSaving={isSaving}
    >
      <SimpleGrid columns={{ base: 1, md: 2 }} gap="4">
        <TextField
          label="Bank"
          required
          value={values.bankName}
          error={errors.bankName}
          onChange={set('bankName')}
        />
        <TextField
          label="Account holder"
          required
          value={values.accountHolderName}
          error={errors.accountHolderName}
          onChange={set('accountHolderName')}
        />
        <TextField
          label="Account number"
          required
          value={values.accountNumber}
          error={errors.accountNumber}
          onChange={set('accountNumber')}
        />
        <TextField
          label="IFSC code"
          required
          value={values.ifscCode}
          error={errors.ifscCode}
          onChange={set('ifscCode')}
        />
      </SimpleGrid>
      <TextField label="UPI ID" value={values.upiId ?? ''} onChange={set('upiId')} />
    </FormModal>
  )
}

type BankAccountsProps = {
  accounts: BankAccount[]
  isSaving: boolean
  /** Saves the whole list, then runs the callback. */
  onSave: (accounts: BankAccount[], onDone: () => void) => void
}

export const BankAccounts = ({ accounts, isSaving, onSave }: BankAccountsProps) => {
  const confirm = useConfirm()
  const [editing, setEditing] = useState<number | null>(null)
  const close = () => setEditing(null)

  const saveAccount = (account: BankAccount) => {
    const isNew = editing === accounts.length
    const next = isNew
      ? [...accounts, account]
      : accounts.map((row, index) => (index === editing ? account : row))
    onSave(next, close)
  }

  const removeAccount = async (index: number) => {
    const isConfirmed = await confirm({
      title: 'Remove this bank account?',
      text: 'It will no longer be printed on your bills.',
      confirmLabel: 'Remove',
      tone: 'danger',
    })
    if (!isConfirmed) return
    onSave(
      accounts.filter((_, position) => position !== index),
      close,
    )
  }

  return (
    <Panel
      title="Bank accounts"
      hint="The first one is printed on your bills"
      action={
        <Button variant="outline" h="40px" onClick={() => setEditing(accounts.length)}>
          <Plus size={16} aria-hidden /> Add
        </Button>
      }
    >
      {accounts.length === 0 ? (
        <EmptyState
          icon={Landmark}
          title="No bank account yet"
          text="Add one so customers know where to pay."
        />
      ) : (
        <Stack gap="0">
          {accounts.map((account, index) => (
            <HStack
              key={`${account.accountNumber}-${index}`}
              px={{ base: '4', md: '5' }}
              py="3"
              gap="2"
              borderTopWidth="1px"
              borderColor="line"
            >
              <Box flex="1" minW="0">
                <Text fontSize="sm" fontWeight="600" truncate>
                  {account.bankName}, {account.accountNumber}
                </Text>
                <Text fontSize="xs" color="ink.muted" truncate>
                  {[account.accountHolderName, account.ifscCode, account.upiId]
                    .filter(Boolean)
                    .join(', ')}
                </Text>
              </Box>
              <IconButton
                aria-label="Edit account"
                variant="ghost"
                boxSize="44px"
                onClick={() => setEditing(index)}
              >
                <Pencil size={16} />
              </IconButton>
              <IconButton
                aria-label="Remove account"
                variant="ghost"
                boxSize="44px"
                color="bad"
                disabled={isSaving}
                onClick={() => removeAccount(index)}
              >
                <Trash2 size={16} />
              </IconButton>
            </HStack>
          ))}
        </Stack>
      )}
      {editing !== null && (
        <BankForm
          account={accounts[editing] ?? NEW_ACCOUNT}
          isSaving={isSaving}
          onSave={saveAccount}
          onClose={close}
        />
      )}
    </Panel>
  )
}
