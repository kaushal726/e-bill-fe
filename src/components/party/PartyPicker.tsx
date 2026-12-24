import { API_ENDPOINTS } from '@/api/apiEndpoints'
import { SearchPicker } from '@/components/form/SearchPicker'
import type { Customer, PartyType, Supplier } from '@/types/models'
import { formatMoney } from '@/utils/format'

export type PickedParty = { id: string; name: string; mobileNumber: string; due: number }

type PartyPickerProps = {
  type: PartyType
  selectedLabel: string
  onSelect: (party: PickedParty) => void
  onClear?: () => void
  invalid?: boolean
  disabled?: boolean
}

type PartyReply = { customers?: Customer[]; suppliers?: Supplier[] }

const readParties = ({ customers, suppliers }: PartyReply): PickedParty[] => [
  ...(customers ?? []).map((row) => ({ ...row, id: row._id, due: row.balance })),
  ...(suppliers ?? []).map((row) => ({ ...row, id: row._id, due: row.pendingAmount })),
]

export const PartyPicker = ({ type, ...picker }: PartyPickerProps) => (
  <SearchPicker<PartyReply, PickedParty>
    {...picker}
    url={type === 'customer' ? API_ENDPOINTS.CUSTOMERS.SEARCH : API_ENDPOINTS.SUPPLIERS.BASE}
    readRows={readParties}
    toOption={(party) => ({
      value: party.id,
      label: party.name,
      hint: party.due > 0 ? `${formatMoney(party.due)} due` : party.mobileNumber,
    })}
    placeholder={type === 'customer' ? 'Search customers' : 'Search suppliers'}
  />
)
