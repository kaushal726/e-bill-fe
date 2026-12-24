import { Toaster, toaster } from '@/components/ui/toaster.tsx'

type ToastType = 'success' | 'error' | 'warning' | 'info'

const ToasterUtil = () => {
  const toastFunc = (msg: string, type: ToastType = 'info', id?: string) => {
    // A message with an id is never shown twice at once.
    if (id && toaster.isVisible(id)) return
    toaster.create({
      id,
      title: msg,
      type: type,
      duration: 3000,
    })
  }

  return toastFunc
}

export { ToasterUtil, Toaster }
