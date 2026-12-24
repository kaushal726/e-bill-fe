import { useCallback, useState, type ReactNode } from 'react'
import { ConfirmContext, type ConfirmRequest } from '@/hooks/useConfirm'
import { ConfirmModal } from './ConfirmModal'

type OpenRequest = ConfirmRequest & { answer: (isConfirmed: boolean) => void }

/** Holds the one confirm pop-up that any screen can ask for with `useConfirm`. */
export const ConfirmProvider = ({ children }: { children: ReactNode }) => {
  const [request, setRequest] = useState<OpenRequest>()

  const confirm = useCallback(
    (options: ConfirmRequest) =>
      new Promise<boolean>((resolve) => setRequest({ ...options, answer: resolve })),
    [],
  )
  const reply = (isConfirmed: boolean) => {
    request?.answer(isConfirmed)
    setRequest(undefined)
  }

  return (
    <ConfirmContext.Provider value={confirm}>
      {children}
      {request && (
        <ConfirmModal
          open
          title={request.title}
          text={request.text}
          confirmLabel={request.confirmLabel}
          tone={request.tone ?? 'normal'}
          onClose={() => reply(false)}
          onConfirm={() => reply(true)}
        />
      )}
    </ConfirmContext.Provider>
  )
}
