export type PaymentMode = 'cash' | 'upi' | 'card' | 'cheque'
export type RecordedMode = PaymentMode | 'bank' | 'other'
export type DiscountType = 'percentage' | 'absolute'
export type Settlement = 'unpaid' | 'partial' | 'paid' | 'advance'
export type PartyType = 'customer' | 'supplier'
export type SortOrder = 'asc' | 'desc'

export type PaymentSplit = { mode: PaymentMode; amount: number }
export type NamedRef = { _id: string; name: string }
export type PartyRef = NamedRef & {
  mobileNumber: string
  /** What a customer owes in total. */
  balance?: number
  /** What is owed to a supplier in total. */
  pendingAmount?: number
}

export type Pagination = {
  currentPage: number
  totalPages: number
  totalCount: number
  limit: number
  hasNextPage: boolean
  hasPreviousPage: boolean
}

export type Product = {
  _id: string
  name: string
  brandId?: NamedRef | null
  categoryId?: NamedRef | null
  supplierId?: PartyRef | null
  purchasePrice: number
  sellingPrice: number
  stock: number
  minimumStock: number
  unit: string
  gstPercentage: number
  gstInclusive: boolean
  discountType: DiscountType
  discountValue: number
  size?: string
  color?: string
  material?: string
}

export type ProductGroup = { _id: string; name: string; productCount: number; createdAt: string }

export type Customer = {
  _id: string
  name: string
  mobileNumber: string
  email?: string
  address?: string
  balance: number
  totalPurchases: number
  createdAt?: string
}

export type Supplier = {
  _id: string
  supplierId?: string
  name: string
  mobileNumber: string
  address?: string
  gstNumber?: string
  bankName?: string
  accountHolderName?: string
  bankAccountNumber?: string
  ifscCode?: string
  pendingAmount: number
  totalPurchaseAmount: number
  lastTransactionDate?: string | null
}

export type SundayPolicy = 'regular' | 'paid_off' | 'halfday_paid_full'

export type Staff = {
  _id: string
  name: string
  mobileNumber: string
  role: string
  baseSalary: number
  salaryPerWeek: number
  sundayPolicy: SundayPolicy
  joinDate: string
  isActive: boolean
}

type BilledProduct = { _id: string; name: string; unit?: string } | null

type BillMoney = {
  totalAmount: number
  paidAmount: number
  laterPaidAmount?: number
  dueAmount: number
  paymentSplits: PaymentSplit[]
  outstanding: number
  settlement: Settlement
}

export type SaleItem = {
  productId: BilledProduct
  quantity: number
  price: number
  discountType: DiscountType
  discountValue: number
  gst: number
  gstPercentage: number
  gstInclusive: boolean
  lineDiscountAmount: number
  lineTotalAmount: number
}

export type ExtraCharge = { label: string; amount: number }

export type Sale = BillMoney & {
  _id: string
  invoiceNumber: string
  saleDate: string
  customerId?: PartyRef | null
  customerName: string
  items: SaleItem[]
  subtotalAmount: number
  totalDiscountAmount: number
  totalGstAmount: number
  extraCharges: ExtraCharge[]
  note?: string
  staffId?: NamedRef | null
  staffIncentive?: number
}

export type PurchaseItem = {
  productId: BilledProduct
  quantity: number
  invoicePrice: number
  discount: number
  gst: number
  /** Whole-line amounts. Missing on purchases saved before these were kept. */
  lineBaseAmount?: number
  lineDiscountAmount?: number
  lineGstAmount?: number
  totalPrice: number
}

export type Purchase = BillMoney & {
  _id: string
  invoiceNumber: string
  purchaseDate: string
  supplierId?: PartyRef | null
  supplierName: string
  items: PurchaseItem[]
  note?: string
}

export type Payment = {
  _id: string
  paidToType: PartyType
  amount: number
  paymentMode: RecordedMode
  paymentSplits: PaymentSplit[]
  note?: string
  paymentDate: string
  createdAt: string
  canDelete: boolean
  partyName: string
  party: {
    type: PartyType
    partyId: string | null
    name: string
    mobileNumber: string
    isWalkIn: boolean
  }
}

export type Ageing = {
  upTo30: number
  upTo60: number
  upTo90: number
  over90: number
  undated: number
}

export type PartyDue = {
  paidToType: PartyType
  partyType: 'registered' | 'anonymous'
  partyId: string | null
  partyName: string
  mobileNumber?: string
  totalDue: number
  totalAmount: number
  totalPaid: number
  transactionCount: number
  lastTransactionDate?: string | null
  openBills: number
  oldestDueDays: number
  ageing: Ageing
}

export type DuesSummary = {
  customer: {
    receivableAmount: number
    advanceAmount: number
    dueCount: number
    advanceCount: number
    ageing: Ageing
  }
  supplier: {
    payableAmount: number
    advancePaidAmount: number
    dueCount: number
    advanceCount: number
    ageing: Ageing
  }
  netOutstanding: number
}

export type Dues = { customers: PartyDue[]; suppliers: PartyDue[]; summary: DuesSummary }

type MoneySide = { total: number; atBilling: number; later: number; laterCount: number }

export type CashflowPoint = {
  date: string
  moneyIn: number
  moneyOut: number
  salesBilled: number
  purchasesBilled: number
}

export type PaymentAnalytics = {
  summary: DuesSummary
  topReceivables: PartyDue[]
  topPayables: PartyDue[]
  period: {
    moneyIn: MoneySide
    moneyOut: MoneySide
    net: number
    salesBilled: number
    salesCount: number
    purchasesBilled: number
    purchasesCount: number
    byMode: { mode: RecordedMode; moneyIn: number; moneyOut: number }[]
    trend: CashflowPoint[]
    trendUnit: 'day' | 'month'
  }
}

export type LedgerEntry = {
  kind: 'bill' | 'payment'
  id: string
  date: string
  reference: string
  note?: string
  billed: number
  paid: number
  balance: number
}

export type Ledger = {
  party: { partyId: string | null; name: string; mobileNumber: string }
  openingBalance: number
  closingBalance: number
  otherDue: number
  entries: LedgerEntry[]
  openBills: {
    _id: string
    invoiceNumber: string
    date: string
    totalAmount: number
    outstanding: number
    settlement: Settlement
  }[]
}

export type StockMove = {
  _id: string
  productId: { _id: string; name: string; unit?: string } | null
  quantity: number
  type: 'IN' | 'OUT'
  source: 'purchase' | 'sale' | 'adjustment' | 'damage'
  note?: string
  createdAt: string
}

export type AttendanceStatus = 'present' | 'halfday' | 'absent' | 'leave'

export type AttendanceRecord = {
  _id: string
  date: string
  status: AttendanceStatus
  staffId: Pick<Staff, '_id' | 'name' | 'role' | 'mobileNumber'>
}

export type SalaryRow = {
  staffId: string
  name: string
  role: string
  mobileNumber: string
  sundayPolicy: SundayPolicy
  weeklyRate: number
  monthlyRate: number
  perDayRate: number
  attendance: Record<AttendanceStatus, number>
  paidSundayDays: number
  payableDays: number
  payableAmount: number
}

export type SalarySummary = {
  totals: { staffCount: number; totalPayable: number }
  summary: SalaryRow[]
}

export type ProductStat = {
  _id: string
  name: string
  brandName: string
  categoryName: string
  unit: string
  currentStock: number
  minimumStock: number
  purchasePrice: number
  sellingPrice: number
  totalSold: number
  stockValue: number
  revenue: number
  profit: number
  isLowStock: boolean
  isDeleted: boolean
}

export type BankAccount = {
  bankName: string
  accountHolderName: string
  accountNumber: string
  ifscCode: string
  upiId?: string
}

export type Profile = {
  _id: string
  firstName: string
  lastName: string
  emailId: string
  mobileNumber: string
  shopName: string
  gstin?: string
  address?: string
  pincode?: string
  bankAccounts?: BankAccount[]
  subscription?: { isActive: boolean; expiresAt: string } | null
}
