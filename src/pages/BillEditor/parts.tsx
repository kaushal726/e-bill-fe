import { Box, Button, HStack, IconButton, SimpleGrid, Stack, Text } from '@chakra-ui/react'
import { Plus, Trash2, UserPlus } from 'lucide-react'
import { useState } from 'react'
import { API_ENDPOINTS } from '@/api/apiEndpoints'
import {
  FieldShell,
  NoteField,
  NumberField,
  NumberInput,
  Segments,
  SelectField,
  TextField,
} from '@/components/form/fields'
import { PaymentInput } from '@/components/form/PaymentInput'
import { CustomerForm } from '@/components/party/CustomerForm'
import { PartyPicker } from '@/components/party/PartyPicker'
import { SupplierForm } from '@/components/party/SupplierForm'
import { useApiQuery } from '@/hooks/useApi'
import type { Staff } from '@/types/models'
import { toDay } from '@/utils/dates'
import { formatMoney } from '@/utils/format'
import { BILL_KINDS } from './billKinds'
import type { BillEditorState } from './useBillDraft'

type PartProps = { state: BillEditorState }

const PARTY_MODES = [
  { value: 'saved', label: 'Saved' },
  { value: 'walkin', label: 'Walk-in' },
] as const

export const PartyPart = ({ state: { draft, change, laterPaid } }: PartProps) => {
  const [isAdding, setAdding] = useState(false)
  const kind = BILL_KINDS[draft.kind]
  const NewPartyForm = draft.kind === 'sale' ? CustomerForm : SupplierForm

  // Money was already collected against this walk-in bill, so its owner is fixed.
  if (laterPaid > 0) {
    return (
      <Text fontSize="sm">
        <strong>{draft.party?.name ?? draft.walkInName}</strong> (cannot be changed after a later
        payment)
      </Text>
    )
  }

  return (
    <Stack gap="3">
      <Segments
        fill
        label={`${kind.partyLabel} type`}
        value={draft.isWalkIn ? 'walkin' : 'saved'}
        options={PARTY_MODES}
        onChange={(value) => change({ isWalkIn: value === 'walkin' })}
      />
      {draft.isWalkIn ? (
        <TextField
          label="Name"
          placeholder={kind.walkInName}
          value={draft.walkInName}
          onChange={(walkInName) => change({ walkInName })}
        />
      ) : (
        <HStack gap="2">
          <PartyPicker
            type={kind.party}
            selectedLabel={draft.party?.name ?? ''}
            onSelect={({ id, name }) => change({ party: { id, name } })}
            onClear={() => change({ party: null })}
          />
          <IconButton
            aria-label={`Add ${kind.party}`}
            variant="outline"
            boxSize="44px"
            onClick={() => setAdding(true)}
          >
            <UserPlus size={17} />
          </IconButton>
        </HStack>
      )}
      {isAdding && (
        <NewPartyForm
          onClose={() => setAdding(false)}
          onSaved={({ _id, name }) => change({ party: { id: _id, name } })}
        />
      )}
    </Stack>
  )
}

export const BillInfoPart = ({ state: { draft, change } }: PartProps) => {
  const kind = BILL_KINDS[draft.kind]
  const { data: next } = useApiQuery<{ nextNumber: string }>(
    API_ENDPOINTS.SALE.NEXT_INVOICE,
    {},
    { enabled: draft.kind === 'sale' && !draft.invoiceNumber },
  )
  return (
    <SimpleGrid columns={2} gap="3">
      <TextField
        label={kind.invoiceLabel}
        placeholder={(draft.kind === 'sale' && next?.nextNumber) || 'Automatic'}
        value={draft.invoiceNumber}
        onChange={(invoiceNumber) => change({ invoiceNumber })}
      />
      <TextField
        label="Date"
        type="date"
        max={toDay()}
        value={draft.date}
        onChange={(date) => change({ date })}
      />
    </SimpleGrid>
  )
}

const ChargesPart = ({ state: { draft, change } }: PartProps) => (
  <Stack gap="2">
    {draft.charges.map((charge, index) => {
      const update = (changes: Partial<typeof charge>) =>
        change({
          charges: draft.charges.map((row, i) => (i === index ? { ...row, ...changes } : row)),
        })
      return (
        <HStack key={index} gap="2" align="flex-end">
          <Box flex="1.4">
            <TextField
              label="Charge"
              placeholder="Delivery"
              value={charge.label}
              onChange={(label) => update({ label })}
            />
          </Box>
          <Box flex="1">
            <NumberInput
              aria-label="Charge amount"
              prefix="₹"
              value={charge.amount}
              onChange={(amount) => update({ amount })}
            />
          </Box>
          <IconButton
            aria-label="Remove charge"
            variant="ghost"
            boxSize="44px"
            onClick={() => change({ charges: draft.charges.filter((_, i) => i !== index) })}
          >
            <Trash2 size={16} />
          </IconButton>
        </HStack>
      )
    })}
    <Button
      alignSelf="flex-start"
      variant="ghost"
      h="40px"
      onClick={() => change({ charges: [...draft.charges, { label: '', amount: '' }] })}
    >
      <Plus size={15} aria-hidden /> Delivery or other charge
    </Button>
  </Stack>
)

const StaffPart = ({ state: { draft, change } }: PartProps) => {
  const { data } = useApiQuery<{ staff: Staff[] }>(API_ENDPOINTS.STAFF.BASE, {
    page: 1,
    limit: 100,
  })
  const team = (data?.staff ?? []).filter(
    (person) => person.isActive || person._id === draft.staffId,
  )
  if (team.length === 0) return null

  return (
    <SimpleGrid columns={draft.staffId ? 2 : 1} gap="3">
      <SelectField
        label="Sold by"
        placeholder="Nobody"
        value={draft.staffId}
        options={team.map(({ _id, name }) => ({ value: _id, label: name }))}
        onChange={(staffId) => change({ staffId })}
      />
      {draft.staffId && (
        <NumberField
          label="Incentive"
          prefix="₹"
          value={draft.staffIncentive}
          onChange={(staffIncentive) => change({ staffIncentive })}
        />
      )}
    </SimpleGrid>
  )
}

/** Things most bills do not need. */
export const ExtrasPart = ({ state }: PartProps) => (
  <Stack gap="3">
    {state.draft.kind === 'sale' && (
      <>
        <ChargesPart state={state} />
        <StaffPart state={state} />
      </>
    )}
    <NoteField value={state.draft.note} onChange={(note) => state.change({ note })} />
  </Stack>
)

export const PaymentPart = ({ state: { draft, change, totals, laterPaid } }: PartProps) => (
  <FieldShell
    label={BILL_KINDS[draft.kind].paidLabel}
    hint={laterPaid > 0 ? `${formatMoney(laterPaid)} more was paid later` : undefined}
  >
    <Box w="full">
      <PaymentInput
        splits={draft.splits}
        onChange={(splits) => change({ splits })}
        fullAmount={totals.total - laterPaid}
      />
    </Box>
  </FieldShell>
)

const TotalLine = ({ label, value }: { label: string; value: string }) => (
  <HStack justify="space-between" fontSize="sm" color="ink.soft">
    <Text>{label}</Text>
    <Text fontVariantNumeric="tabular-nums">{value}</Text>
  </HStack>
)

export const TotalsPart = ({ state: { draft, totals, paid, left } }: PartProps) => (
  <Stack gap="1.5">
    <TotalLine label="Items" value={formatMoney(totals.subtotal)} />
    {totals.discount > 0 && (
      <TotalLine label="Discount" value={`- ${formatMoney(totals.discount)}`} />
    )}
    {totals.gst > 0 && <TotalLine label="GST" value={formatMoney(totals.gst)} />}
    {totals.extra > 0 && <TotalLine label="Other charges" value={formatMoney(totals.extra)} />}
    <HStack justify="space-between" pt="2" mt="1" borderTopWidth="1px" borderColor="line">
      <Text fontWeight="600">Total</Text>
      <Text
        fontSize={{ base: 'xl', md: '2xl' }}
        fontWeight="800"
        letterSpacing="-0.03em"
        fontVariantNumeric="tabular-nums"
      >
        {formatMoney(totals.total)}
      </Text>
    </HStack>
    {paid > 0 && (
      <HStack
        justify="space-between"
        fontSize="sm"
        fontWeight="600"
        color={left > 0 ? 'bad' : 'good'}
      >
        <Text>{left >= 0 ? BILL_KINDS[draft.kind].dueLabel : 'Goes to advance'}</Text>
        <Text fontVariantNumeric="tabular-nums">{formatMoney(Math.abs(left))}</Text>
      </HStack>
    )}
  </Stack>
)
