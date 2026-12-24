import { API } from '@/api/api'
import { notify } from '@/components/common/notify'

const fetchBill = async (url: string, invoiceNumber: string) => {
  const res = await API.get<Blob>(url, { responseType: 'blob' })
  const filename = `Bill-${invoiceNumber.replace(/[^\w-]+/g, '-')}.pdf`
  return new File([res.data], filename, { type: 'application/pdf' })
}

const download = (file: File) => {
  const link = document.createElement('a')
  link.href = URL.createObjectURL(file)
  link.download = file.name
  link.click()
  URL.revokeObjectURL(link.href)
}

/** Opens the phone's share sheet (WhatsApp and others). Downloads where that is missing. */
export const shareBill = async (url: string, invoiceNumber: string) => {
  try {
    const file = await fetchBill(url, invoiceNumber)
    if (navigator.canShare?.({ files: [file] })) await navigator.share({ files: [file] })
    else download(file)
  } catch (error) {
    // Closing the share sheet is not a failure.
    if (error instanceof DOMException && error.name === 'AbortError') return
    notify('The bill could not be opened. Please try again.', 'error')
  }
}

export const downloadBill = async (url: string, invoiceNumber: string) => {
  try {
    download(await fetchBill(url, invoiceNumber))
  } catch {
    notify('The bill could not be downloaded. Please try again.', 'error')
  }
}
