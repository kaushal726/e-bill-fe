import type { DiscountType, PurchaseItem } from '@/types/models'
import { round2, roundQty, toNumber } from './format'

/** One line of a bill as typed. Text, so half-typed numbers are fine. */
export type BillLine = {
  key: string
  productId: string
  name: string
  unit: string
  /** Stock that can be sold. Not limited on purchases. */
  available?: number
  quantity: string
  price: string
  discountType: DiscountType
  discountValue: string
  gstPercentage: string
  gstInclusive: boolean
}

/** Only what decides the price of a line. */
type LinePricing = Pick<
  BillLine,
  'quantity' | 'price' | 'discountType' | 'discountValue' | 'gstPercentage' | 'gstInclusive'
>

export type LineTotals = { base: number; discount: number; gst: number; total: number }

/** Same steps and rounding as the server, so the form shows the saved total. */
export const lineTotals = (line: LinePricing): LineTotals => {
  const quantity = roundQty(toNumber(line.quantity))
  const price = round2(toNumber(line.price))
  const value = toNumber(line.discountValue)
  const perUnit = Math.min(
    price,
    line.discountType === 'percentage' ? (price * value) / 100 : value,
  )

  const base = round2(price * quantity)
  const discount = round2(perUnit * quantity)
  const taxable = round2(base - discount)
  const gst = line.gstInclusive
    ? 0
    : round2((taxable * Math.min(100, toNumber(line.gstPercentage))) / 100)
  return { base, discount, gst, total: round2(taxable + gst) }
}

/** Same reading as the printed bill, so both show the same discount and GST. */
export const purchaseLineAmounts = (item: PurchaseItem) => {
  const base = item.lineBaseAmount ?? round2(item.invoicePrice * item.quantity)
  const discount = item.lineDiscountAmount ?? round2(item.discount * item.quantity)
  const gst = item.lineGstAmount ?? Math.max(0, round2(item.totalPrice - base + discount))
  return { base, discount, gst }
}

type PricedProduct = {
  sellingPrice: number | string
  purchasePrice: number | string
  discountType: DiscountType
  discountValue: number | string
  gstPercentage: number | string
  gstInclusive: boolean
}

/** What one piece earns: its price after the usual discount and without GST, minus its cost. */
export const productMargin = (product: PricedProduct) => {
  const { base, discount } = lineTotals({
    quantity: '1',
    price: String(product.sellingPrice),
    discountType: product.discountType,
    discountValue: String(product.discountValue),
    gstPercentage: String(product.gstPercentage),
    gstInclusive: product.gstInclusive,
  })
  const taxable = round2(base - discount)
  const rate = toNumber(product.gstPercentage)
  const gstInside = product.gstInclusive ? round2((taxable * rate) / (100 + rate)) : 0
  return round2(taxable - gstInside - toNumber(product.purchasePrice))
}

export const billTotals = (lines: BillLine[], extraCharges: number[]) => {
  const totals = lines.map(lineTotals)
  const sum = (key: keyof LineTotals) =>
    round2(totals.reduce((total, line) => total + line[key], 0))
  const extra = round2(extraCharges.reduce((total, amount) => total + amount, 0))
  return {
    subtotal: sum('base'),
    discount: sum('discount'),
    gst: sum('gst'),
    extra,
    total: round2(sum('total') + extra),
  }
}
