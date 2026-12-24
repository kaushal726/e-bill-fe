import { API_ENDPOINTS } from '@/api/apiEndpoints'
import type { PartyType } from '@/types/models'

export type BillKind = 'sale' | 'purchase'

/** What differs between making a sale bill and a purchase bill. */
export const BILL_KINDS = {
  sale: {
    party: 'customer' as PartyType,
    title: 'New bill',
    listPath: '/sales',
    createUrl: API_ENDPOINTS.SALE.CREATE,
    dateKey: 'saleDate',
    walkInName: 'Walk-in Customer',
    partyLabel: 'Customer',
    paidLabel: 'Received now',
    dueLabel: 'Left to collect',
    invoiceLabel: 'Bill number',
    saveLabel: 'Save bill',
  },
  purchase: {
    party: 'supplier' as PartyType,
    title: 'New purchase',
    listPath: '/purchase',
    createUrl: API_ENDPOINTS.PURCHASE.CREATE,
    dateKey: 'purchaseDate',
    walkInName: 'Walk-in Supplier',
    partyLabel: 'Supplier',
    paidLabel: 'Paid now',
    dueLabel: 'Left to pay',
    invoiceLabel: "Supplier's bill number",
    saveLabel: 'Save purchase',
  },
} as const
