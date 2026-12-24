const rupees = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
})
const rupeesAndPaise = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' })
const shortRupees = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  notation: 'compact',
  maximumFractionDigits: 1,
})
const quantity = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 3 })

const SAFE_DIGITS = 14

/** Same rounding as the server: an exact half always goes up, even where 10.075 is stored as 10.07499. */
const roundTo = (value: number, places: number) => {
  const factor = 10 ** places
  const scaled = Number((Math.abs(Number(value)) * factor).toPrecision(SAFE_DIGITS))
  return (Math.sign(value) * Math.round(scaled)) / factor || 0
}

export const roundQty = (value: number) => roundTo(value, 3)
export const round2 = (value: number) => roundTo(value, 2)

/** Reads a typed amount. Empty or invalid text counts as zero. */
export const toNumber = (value: string | number | null | undefined) => {
  const number = Number(value)
  return Number.isFinite(number) ? number : 0
}

/** "₹4,715" or "₹4,714.90": paise only when there are any. */
export const formatMoney = (value?: number | null) => {
  const amount = round2(value ?? 0)
  return (Number.isInteger(amount) ? rupees : rupeesAndPaise).format(amount)
}
export const formatMoneyShort = (value?: number | null) => shortRupees.format(value ?? 0)
export const formatQty = (value?: number | null) => quantity.format(value ?? 0)

export const pluralize = (count: number, one: string, many = `${one}s`) =>
  `${formatQty(count)} ${count === 1 ? one : many}`

/** "cement & putty" -> "Cement & Putty". Group names are stored in lower case. */
export const titleCase = (value?: string | null) =>
  (value ?? '').replace(
    /(^|[\s&/-])(\p{L})/gu,
    (_, before, letter) => before + letter.toUpperCase(),
  )

export const initials = (name?: string | null) =>
  (name ?? '')
    .split(/\s+/)
    .filter((word) => /^[\p{L}\p{N}]/u.test(word))
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join('') || '?'
