import { useNavigate } from 'react-router-dom'
import type { OpenedBill } from '@/components/bill/openedBill'
import type { DashboardStats } from '@/hooks/useDashboardStats'
import type { RecentBill } from './RecentBills'

/** What both layouts show, plus where each part leads. */
export const useDashboardView = (data: DashboardStats) => {
  const navigate = useNavigate()

  const recentSales: RecentBill[] = data.recent.sales.map((sale) => ({
    id: sale._id,
    title: sale.invoiceNumber,
    name: sale.customerName,
    date: sale.saleDate,
    amount: sale.totalAmount,
    settlement: sale.settlement,
  }))
  const recentPurchases: RecentBill[] = data.recent.purchases.map((purchase) => ({
    id: purchase._id,
    title: purchase.invoiceNumber,
    name: purchase.supplierName,
    date: purchase.purchaseDate,
    amount: purchase.totalAmount,
    settlement: purchase.settlement,
  }))

  return {
    data,
    recentSales,
    recentPurchases,
    stockAlerts: data.stock.outOfStock.count + data.stock.lowStock.count,
    go: (path: string) => () => navigate(path),
    openSale: (bill: OpenedBill) => navigate('/sales', { state: bill }),
    openPurchase: (bill: OpenedBill) => navigate('/purchase', { state: bill }),
  }
}

export type DashboardView = ReturnType<typeof useDashboardView>
