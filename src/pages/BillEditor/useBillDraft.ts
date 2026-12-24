import { useEffect, useMemo, useRef, useState } from 'react'
import { request } from '@/api/request'
import { API_ENDPOINTS } from '@/api/apiEndpoints'
import { notify } from '@/components/common/notify'
import { useApiMutation } from '@/hooks/useApi'
import { useConfirm } from '@/hooks/useConfirm'
import type { Product, Sale } from '@/types/models'
import { billTotals, type BillLine } from '@/utils/billMath'
import { toDay } from '@/utils/dates'
import { formatQty, round2, roundQty, toNumber } from '@/utils/format'
import { EMPTY_SPLITS, splitsFromBill, splitTotal, toSplitPayload } from '@/utils/paymentSplits'
import { createSaveKey } from '@/utils/saveKey'
import { BILL_KINDS, type BillKind } from './billKinds'

export type DraftParty = { id: string; name: string } | null
export type ChargeDraft = { label: string; amount: string }

let lineCount = 0
const nextKey = () => {
  lineCount += 1
  return `line-${lineCount}`
}

const lineFromProduct = (product: Product, kind: BillKind): BillLine => {
  const isSale = kind === 'sale'
  return {
    key: nextKey(),
    productId: product._id,
    name: product.name,
    unit: product.unit,
    available: isSale ? product.stock : undefined,
    quantity: '1',
    price: String(isSale ? product.sellingPrice : product.purchasePrice),
    discountType: isSale ? product.discountType : 'percentage',
    discountValue: isSale ? String(product.discountValue) : '0',
    // The stored cost already has GST in it, so purchases start without adding it again.
    gstPercentage: isSale ? String(product.gstPercentage) : '0',
    gstInclusive: isSale ? product.gstInclusive : false,
  }
}

const linesFromSale = (sale: Sale): BillLine[] =>
  sale.items.map((item) => ({
    key: nextKey(),
    productId: item.productId?._id ?? '',
    name: item.productId?.name ?? 'Deleted product',
    unit: item.productId?.unit ?? '',
    quantity: String(item.quantity),
    price: String(item.price),
    discountType: item.discountType,
    discountValue: String(item.discountValue),
    gstPercentage: String(item.gstPercentage),
    gstInclusive: item.gstInclusive,
  }))

const initialDraft = (kind: BillKind, sale?: Sale, party: DraftParty = null) => ({
  isWalkIn: sale ? !sale.customerId : false,
  party: sale?.customerId ? { id: sale.customerId._id, name: sale.customerId.name } : party,
  walkInName: sale && !sale.customerId ? sale.customerName : '',
  invoiceNumber: sale?.invoiceNumber ?? '',
  date: sale ? toDay(sale.saleDate) : toDay(),
  lines: sale ? linesFromSale(sale) : [],
  charges: (sale?.extraCharges ?? []).map(({ label, amount }) => ({
    label,
    amount: String(amount),
  })),
  splits: sale ? splitsFromBill(sale) : EMPTY_SPLITS,
  staffId: sale?.staffId?._id ?? '',
  staffIncentive: sale?.staffIncentive ? String(sale.staffIncentive) : '',
  note: sale?.note ?? '',
  kind,
})

export type BillDraft = ReturnType<typeof initialDraft>

const findProblem = ({ party, isWalkIn, lines, kind }: BillDraft) => {
  if (!isWalkIn && !party) return `Choose a ${BILL_KINDS[kind].party}, or switch to walk-in`
  if (lines.length === 0) return 'Add at least one item'
  if (lines.some((line) => toNumber(line.quantity) <= 0)) return 'Every item needs a quantity'
  const short = lines.find(
    (line) => line.available !== undefined && toNumber(line.quantity) > line.available,
  )
  return short && `Only ${formatQty(short.available)} ${short.unit} in stock for one of the items`
}

const toPayload = (draft: BillDraft) => {
  const kind = BILL_KINDS[draft.kind]
  const party = draft.isWalkIn
    ? { [`${kind.party}Name`]: draft.walkInName.trim() || kind.walkInName }
    : { [`${kind.party}Id`]: draft.party?.id }

  return {
    ...party,
    invoiceNumber: draft.invoiceNumber.trim() || undefined,
    [kind.dateKey]: draft.date,
    note: draft.note.trim(),
    paymentSplits: toSplitPayload(draft.splits),
    items: draft.lines.map((line) => ({
      productId: line.productId,
      quantity: toNumber(line.quantity),
      price: toNumber(line.price),
      discountType: line.discountType,
      discountValue: toNumber(line.discountValue),
      gstPercentage: toNumber(line.gstPercentage),
      gstInclusive: line.gstInclusive,
    })),
    ...(draft.kind === 'sale' && {
      extraCharges: draft.charges
        .map(({ label, amount }) => ({ label: label.trim(), amount: toNumber(amount) }))
        .filter(({ amount }) => amount > 0),
      staffId: draft.staffId || null,
      staffIncentive: draft.staffId ? toNumber(draft.staffIncentive) : 0,
    }),
  }
}

type SavedBill = { _id: string; invoiceNumber: string }
type BillDraftOptions = {
  kind: BillKind
  sale?: Sale
  party?: DraftParty
  onSaved: (bill: SavedBill) => void
}

export const useBillDraft = ({ kind, sale, party, onSaved }: BillDraftOptions) => {
  const confirm = useConfirm()
  const [startDraft] = useState(() => initialDraft(kind, sale, party))
  const [saveKey] = useState(createSaveKey)
  const [draft, setDraft] = useState(startDraft)
  const hasUnsavedWork = useRef(false)

  useEffect(() => {
    hasUnsavedWork.current = draft !== startDraft
  }, [draft, startDraft])

  const change = (changes: Partial<BillDraft>) => setDraft((now) => ({ ...now, ...changes }))

  const totals = useMemo(
    () =>
      billTotals(
        draft.lines,
        draft.charges.map(({ amount }) => toNumber(amount)),
      ),
    [draft.lines, draft.charges],
  )
  const paid = round2(splitTotal(draft.splits) + (sale?.laterPaidAmount ?? 0))

  const changeLine = (key: string, changes: Partial<BillLine>) =>
    setDraft((now) => ({
      ...now,
      lines: now.lines.map((line) => (line.key === key ? { ...line, ...changes } : line)),
    }))

  const addProduct = (product: Product) =>
    setDraft((now) => {
      const existing = now.lines.find((line) => line.productId === product._id)
      if (!existing) return { ...now, lines: [...now.lines, lineFromProduct(product, kind)] }
      const quantity = String(roundQty(toNumber(existing.quantity) + 1))
      return {
        ...now,
        lines: now.lines.map((line) => (line === existing ? { ...line, quantity } : line)),
      }
    })

  const mutation = useApiMutation(
    (body: object) =>
      sale
        ? request<SavedBill>('put', `${API_ENDPOINTS.SALE.UPDATE}/${sale._id}`, { body })
        : request<SavedBill>('post', BILL_KINDS[kind].createUrl, { body, saveKey }),
    kind === 'sale' ? 'Bill saved' : 'Purchase saved',
  )

  const save = async () => {
    const problem = findProblem(draft)
    if (problem) return notify(problem, 'error')
    if (sale) {
      const isConfirmed = await confirm({
        title: 'Save changes to this bill?',
        text: 'Stock and the amount due change to match it.',
        confirmLabel: 'Save changes',
      })
      if (!isConfirmed) return
    }
    mutation.mutate(toPayload(draft), {
      onSuccess: (bill) => {
        hasUnsavedWork.current = false
        onSaved(bill)
      },
    })
  }

  return {
    draft,
    hasUnsavedWork,
    totals,
    paid,
    left: round2(totals.total - paid),
    laterPaid: sale?.laterPaidAmount ?? 0,
    isSaving: mutation.isPending,
    change,
    changeLine,
    removeLine: (key: string) =>
      setDraft((now) => ({ ...now, lines: now.lines.filter((line) => line.key !== key) })),
    addProduct,
    save,
  }
}

export type BillEditorState = ReturnType<typeof useBillDraft>
