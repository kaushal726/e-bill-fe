import { toaster } from '@/components/ui/toaster'

export type NotifyType = 'success' | 'error' | 'warning' | 'info'

export const notify = (message: string, type: NotifyType = 'info') =>
  toaster.create({ title: message, type, duration: type === 'error' ? 5000 : 3000 })
