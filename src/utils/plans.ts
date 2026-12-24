import { formatMoney } from './format'

const SUPPORT_WHATSAPP = '919570036624'

export const PLANS = [
  { key: 'weekly', name: 'Weekly', price: 200, per: 'week' },
  { key: 'monthly', name: 'Monthly', price: 900, per: 'month' },
  { key: 'yearly', name: 'Yearly', price: 10000, per: 'year', note: 'Saves ₹800 over monthly' },
] as const

export type Plan = (typeof PLANS)[number]

export const describePlan = ({ name, price, per }: Plan) =>
  `${name}, ${formatMoney(price)} per ${per}`

export const whatsappLink = (message: string) =>
  `https://wa.me/${SUPPORT_WHATSAPP}?text=${encodeURIComponent(message)}`

export const GET_APP_LINK = whatsappLink('Hello, I want e-BillX for my shop.')
