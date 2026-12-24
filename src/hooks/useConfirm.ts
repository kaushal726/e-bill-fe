import { createContext, useContext } from 'react'

export type ConfirmRequest = {
  title: string
  text: string
  confirmLabel: string
  tone?: 'normal' | 'danger'
}

type Confirm = (request: ConfirmRequest) => Promise<boolean>

export const ConfirmContext = createContext<Confirm | null>(null)

/** `if (await confirm({ ... }))`: shows the pop-up and waits for Confirm or Cancel. */
export const useConfirm = () => {
  const confirm = useContext(ConfirmContext)
  if (!confirm) throw new Error('useConfirm needs a ConfirmProvider above it')
  return confirm
}
