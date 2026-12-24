import { Button, HStack } from '@chakra-ui/react'
import { Download, Share2 } from 'lucide-react'
import { useState } from 'react'
import { downloadBill, shareBill } from './billFile'

type BillButtonsProps = { url: string; invoiceNumber: string }

export const BillButtons = ({ url, invoiceNumber }: BillButtonsProps) => {
  const [working, setWorking] = useState<'share' | 'download' | null>(null)
  const run = async (name: 'share' | 'download', action: typeof shareBill) => {
    setWorking(name)
    await action(url, invoiceNumber)
    setWorking(null)
  }
  return (
    <HStack gap="2">
      <Button
        flex="1"
        h="44px"
        variant="outline"
        loading={working === 'download'}
        onClick={() => run('download', downloadBill)}
      >
        <Download size={16} aria-hidden /> Download bill
      </Button>
      <Button
        flex="1"
        h="44px"
        variant="outline"
        hideFrom="md"
        loading={working === 'share'}
        onClick={() => run('share', shareBill)}
      >
        <Share2 size={16} aria-hidden /> Share
      </Button>
    </HStack>
  )
}
