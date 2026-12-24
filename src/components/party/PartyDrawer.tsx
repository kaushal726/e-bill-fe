import { Button, Text } from '@chakra-ui/react'
import { Plus } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { API_ENDPOINTS } from '@/api/apiEndpoints'
import { ErrorState } from '@/components/data/States'
import { SettlementBadge } from '@/components/data/StatusBadge'
import {
  BigFigure,
  DetailSection,
  DetailsLoading,
  LineList,
  LineRow,
} from '@/components/details/DetailParts'
import { DetailsDrawer } from '@/components/details/DetailsDrawer'
import { PaymentModal } from '@/components/payments/PaymentModal'
import { useApiQuery } from '@/hooks/useApi'
import type { Ledger, LedgerEntry, PartyType } from '@/types/models'
import { formatDate } from '@/utils/dates'
import { formatMoney, pluralize, titleCase } from '@/utils/format'

export type PartySummary = {
  type: PartyType
  id?: string | null
  name: string
  mobileNumber?: string
}

type PartyDrawerProps = {
  party: PartySummary | null
  onClose: () => void
  /** Contact and bank facts, shown between the balance and the statement. */
  facts?: ReactNode
  /** Edit and delete buttons, for pages that manage the party itself. */
  manageActions?: ReactNode
}

const FIRST_ENTRIES = 8

const describeBalance = (type: PartyType, balance: number, openBills: number) => {
  const isCustomer = type === 'customer'
  if (balance > 0) {
    return {
      label: isCustomer ? 'They owe you' : 'You owe them',
      tone: 'bad' as const,
      hint: openBills ? `${pluralize(openBills, 'open bill')}, oldest is cleared first` : undefined,
    }
  }
  if (balance < 0) {
    return {
      label: isCustomer ? 'Advance from them' : 'Advance paid to them',
      tone: 'good' as const,
    }
  }
  return { label: 'Balance', hint: 'All settled' }
}

const EntryRow = ({ entry }: { entry: LedgerEntry }) => {
  const isBill = entry.kind === 'bill'
  const paidNow = isBill && entry.paid > 0 ? `, ${formatMoney(entry.paid)} paid then` : ''
  return (
    <LineRow
      title={isBill ? `Bill ${entry.reference}` : `Payment (${titleCase(entry.reference)})`}
      text={`${formatDate(entry.date)}${paidNow}${entry.note ? `, ${entry.note}` : ''}`}
      value={
        <Text as="span" color={isBill ? 'ink' : 'good'}>
          {isBill ? formatMoney(entry.billed) : `- ${formatMoney(entry.paid)}`}
        </Text>
      }
      valueText={`Balance ${formatMoney(entry.balance)}`}
    />
  )
}

const Statement = ({ ledger }: { ledger: Ledger }) => {
  const [showAll, setShowAll] = useState(false)
  // Saved oldest first for the running balance, read newest first.
  const newestFirst = [...ledger.entries].reverse()
  const shown = showAll ? newestFirst : newestFirst.slice(0, FIRST_ENTRIES)
  const hidden = newestFirst.length - shown.length

  return (
    <DetailSection title="Statement">
      {newestFirst.length === 0 ? (
        <Text fontSize="sm" color="ink.muted">
          No bills or payments yet.
        </Text>
      ) : (
        <LineList>
          {shown.map((entry) => (
            <EntryRow key={`${entry.kind}-${entry.id}`} entry={entry} />
          ))}
          {hidden === 0 && ledger.openingBalance !== 0 && (
            <LineRow title="Opening balance" value={formatMoney(ledger.openingBalance)} />
          )}
        </LineList>
      )}
      {hidden > 0 && (
        <Button variant="ghost" w="full" h="44px" mt="1" onClick={() => setShowAll(true)}>
          Show {hidden} more
        </Button>
      )}
    </DetailSection>
  )
}

const OpenBills = ({ ledger }: { ledger: Ledger }) => {
  if (ledger.openBills.length === 0) return null
  return (
    <DetailSection title="Open bills">
      <LineList>
        {ledger.openBills.map((bill) => (
          <LineRow
            key={bill._id}
            title={bill.invoiceNumber}
            text={`${formatDate(bill.date)}, bill of ${formatMoney(bill.totalAmount)}`}
            value={formatMoney(bill.outstanding)}
            valueText={<SettlementBadge value={bill.settlement} />}
          />
        ))}
        {ledger.otherDue > 0 && (
          <LineRow title="Older balance" value={formatMoney(ledger.otherDue)} />
        )}
      </LineList>
    </DetailSection>
  )
}

const PartyDetails = ({
  party,
  onClose,
  facts,
  manageActions,
}: PartyDrawerProps & { party: PartySummary }) => {
  const [isPaying, setPaying] = useState(false)
  const { type, id, name } = party
  const query = useApiQuery<Ledger>(API_ENDPOINTS.PAYMENT.LEDGER, {
    type,
    partyId: id,
    name: id ? '' : name,
  })
  const ledger = query.data
  const balance = ledger?.closingBalance ?? 0
  const isCustomer = type === 'customer'
  // A walk-in without dues has nothing to pay against.
  const canPay = !!ledger && (!!id || balance > 0)
  const newBillPath = isCustomer ? '/sales/new' : '/purchase/new'

  return (
    <>
      <DetailsDrawer
        open
        onClose={onClose}
        title={name}
        subtitle={party.mobileNumber || (id ? undefined : 'Walk-in, no saved account')}
        actions={
          <>
            {manageActions}
            {id && (
              <Button asChild variant="outline" px="3">
                <Link to={`${newBillPath}?party=${id}`}>
                  <Plus size={15} aria-hidden /> Bill
                </Link>
              </Button>
            )}
            {canPay && (
              <Button onClick={() => setPaying(true)}>
                {isCustomer ? 'Receive money' : 'Pay now'}
              </Button>
            )}
          </>
        }
      >
        {query.isError && <ErrorState onRetry={query.refetch} />}
        {query.isLoading && <DetailsLoading />}
        {ledger && (
          <>
            <BigFigure
              value={formatMoney(Math.abs(balance))}
              {...describeBalance(type, balance, ledger.openBills.length)}
            />
            <OpenBills ledger={ledger} />
            {facts}
            <Statement ledger={ledger} />
          </>
        )}
      </DetailsDrawer>
      <PaymentModal
        open={isPaying}
        onClose={() => setPaying(false)}
        target={{ type, partyId: id, name, due: balance }}
      />
    </>
  )
}

export const PartyDrawer = (props: PartyDrawerProps) =>
  props.party ? <PartyDetails {...props} party={props.party} /> : null
