import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { API_ENDPOINTS } from '@/api/apiEndpoints'
import type { OpenedBill } from '@/components/bill/openedBill'
import { Panel } from '@/components/data/Panel'
import { ErrorState } from '@/components/data/States'
import { DetailsLoading } from '@/components/details/DetailParts'
import { LeaveGuard } from '@/components/form/LeaveGuard'
import { Page } from '@/components/shell/Page'
import { useApiQuery } from '@/hooks/useApi'
import { useIsPhone } from '@/hooks/useIsPhone'
import type { Ledger, Sale } from '@/types/models'
import { BILL_KINDS, type BillKind } from './billKinds'
import { DesktopBill } from './DesktopBill'
import { PhoneBill } from './PhoneBill'
import { useBillDraft, type DraftParty } from './useBillDraft'

type EditorProps = { kind: BillKind; sale?: Sale; party?: DraftParty }

const Editor = ({ kind, sale, party }: EditorProps) => {
  const navigate = useNavigate()
  const isPhone = useIsPhone()
  const state = useBillDraft({
    kind,
    sale,
    party,
    onSaved: ({ _id, invoiceNumber }) => {
      const opened: OpenedBill = { id: _id, title: invoiceNumber }
      navigate(BILL_KINDS[kind].listPath, { replace: true, state: opened })
    },
  })
  return (
    <>
      {isPhone ? <PhoneBill state={state} /> : <DesktopBill state={state} />}
      <LeaveGuard hasUnsavedWork={state.hasUnsavedWork} title="Leave this bill?" />
    </>
  )
}

/** Makes a new bill, or edits a saved sale. */
const BillEditor = ({ kind }: { kind: BillKind }) => {
  const { saleId } = useParams()
  const partyId = useSearchParams()[0].get('party')
  const { title, listPath, party: type } = BILL_KINDS[kind]

  const saved = useApiQuery<Sale>(
    `${API_ENDPOINTS.SALE.GET_BY_ID}/${saleId}`,
    {},
    { enabled: !!saleId },
  )
  const ledger = useApiQuery<Ledger>(
    API_ENDPOINTS.PAYMENT.LEDGER,
    { type, partyId },
    { enabled: !!partyId && !saleId },
  )

  const renderEditor = () => {
    if (saved.isError) return <ErrorState onRetry={saved.refetch} />
    if (saved.isLoading || ledger.isLoading) {
      return (
        <Panel p="5">
          <DetailsLoading />
        </Panel>
      )
    }
    const party = ledger.data?.party
    return (
      <Editor
        kind={kind}
        sale={saved.data}
        party={party?.partyId ? { id: party.partyId, name: party.name } : null}
      />
    )
  }

  return (
    <Page title={saleId ? `Edit bill ${saved.data?.invoiceNumber ?? ''}` : title} backTo={listPath}>
      {renderEditor()}
    </Page>
  )
}

export default BillEditor
