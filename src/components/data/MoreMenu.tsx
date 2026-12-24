import { IconButton, Menu, Portal } from '@chakra-ui/react'
import { Download, Ellipsis, FileSpreadsheet, Upload } from 'lucide-react'
import { isAxiosError } from 'axios'
import { useRef, type ChangeEvent } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { API } from '@/api/api'
import { downloadFile, errorMessage } from '@/api/request'
import { notify } from '@/components/common/notify'
import { useConfirm } from '@/hooks/useConfirm'

type MoreMenuProps = {
  /** For example "/products". The list must offer export, import and template. */
  baseUrl: string
  filename: string
}

type ImportReply = {
  success?: number
  created?: number
  updated?: number
  failed?: number
  errors?: { reason: string }[]
}

const describeImport = ({
  success = 0,
  created = 0,
  updated = 0,
  failed = 0,
  errors = [],
}: ImportReply) => {
  const saved = `${success + created + updated} saved`
  if (!failed) return saved
  const reason = errors[0]?.reason
  return `${saved}, ${failed} could not be saved${reason ? `. ${reason}` : ''}`
}

/** Excel import and export, kept out of the way behind one button. */
export const MoreMenu = ({ baseUrl, filename }: MoreMenuProps) => {
  const fileInput = useRef<HTMLInputElement>(null)
  const confirm = useConfirm()
  const queryClient = useQueryClient()

  const download = async (path: string, name: string) => {
    try {
      await downloadFile(`${baseUrl}${path}`, `${name}.xlsx`)
    } catch (error) {
      const isEmpty = isAxiosError(error) && error.response?.status === 404
      notify(isEmpty ? 'There is nothing to download yet' : errorMessage(error), 'error')
    }
  }

  const upload = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    const isConfirmed = await confirm({
      title: 'Import this file?',
      text: 'Every row in it is added to your shop. This cannot be undone in one go.',
      confirmLabel: 'Import',
    })
    if (!isConfirmed) return
    const form = new FormData()
    form.append('file', file)
    try {
      const res = await API.post(`${baseUrl}/import`, form, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      const result: ImportReply = res.data?.data ?? {}
      notify(describeImport(result), result.failed ? 'warning' : 'success')
      queryClient.invalidateQueries()
    } catch (error) {
      notify(errorMessage(error), 'error')
    }
  }

  return (
    <>
      <input ref={fileInput} type="file" accept=".xlsx,.xls" hidden onChange={upload} />
      <Menu.Root positioning={{ placement: 'bottom-end' }}>
        <Menu.Trigger asChild>
          <IconButton
            aria-label="Import and export"
            variant="outline"
            boxSize={{ base: '44px', md: '40px' }}
          >
            <Ellipsis size={18} />
          </IconButton>
        </Menu.Trigger>
        <Portal>
          <Menu.Positioner>
            <Menu.Content bg="surface" borderRadius="12px" minW="210px" p="1.5">
              <Menu.Item value="export" minH="40px" onSelect={() => download('/export', filename)}>
                <Download size={16} aria-hidden /> Download as Excel
              </Menu.Item>
              <Menu.Item value="import" minH="40px" onSelect={() => fileInput.current?.click()}>
                <Upload size={16} aria-hidden /> Import from Excel
              </Menu.Item>
              <Menu.Item
                value="template"
                minH="40px"
                onSelect={() => download('/template/sample', `${filename}-sample`)}
              >
                <FileSpreadsheet size={16} aria-hidden /> Get sample file
              </Menu.Item>
            </Menu.Content>
          </Menu.Positioner>
        </Portal>
      </Menu.Root>
    </>
  )
}
