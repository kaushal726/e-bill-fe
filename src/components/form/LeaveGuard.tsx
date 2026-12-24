import { useEffect, type RefObject } from 'react'
import { useBlocker } from 'react-router-dom'
import { ConfirmModal } from './ConfirmModal'

type LeaveGuardProps = {
  /** A ref, so that saving can switch it off right before it opens the next page. */
  hasUnsavedWork: RefObject<boolean>
  title: string
}

/** Asks before unsaved work is lost by going to another page or closing the tab. */
export const LeaveGuard = ({ hasUnsavedWork, title }: LeaveGuardProps) => {
  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      !!hasUnsavedWork.current && currentLocation.pathname !== nextLocation.pathname,
  )

  useEffect(() => {
    const warn = (event: BeforeUnloadEvent) => {
      if (hasUnsavedWork.current) event.preventDefault()
    }
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [hasUnsavedWork])

  return (
    <ConfirmModal
      open={blocker.state === 'blocked'}
      title={title}
      text="It is not saved yet. What you filled in will be lost."
      confirmLabel="Leave"
      cancelLabel="Keep editing"
      onClose={() => blocker.reset?.()}
      onConfirm={() => blocker.proceed?.()}
    />
  )
}
