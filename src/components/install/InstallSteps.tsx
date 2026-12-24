import { Button, Center, HStack, Stack, Text } from '@chakra-ui/react'
import { Check, Share, SquarePlus, type LucideIcon } from 'lucide-react'
import { ResponsiveModal } from '@/components/form/ResponsiveModal'

const STEPS: { icon: LucideIcon; text: string }[] = [
  { icon: Share, text: 'Tap Share in your browser' },
  { icon: SquarePlus, text: 'Choose Add to Home Screen' },
  { icon: Check, text: 'Tap Add' },
]

/** iPhone and iPad have no install button, so the steps are shown instead. */
export const InstallSteps = ({ open, onClose }: { open: boolean; onClose: () => void }) => (
  <ResponsiveModal
    open={open}
    onClose={onClose}
    title="Install e-BillX"
    width="400px"
    footer={<Button onClick={onClose}>Got it</Button>}
  >
    <Stack gap="3" py="2">
      {STEPS.map(({ icon: Icon, text }) => (
        <HStack key={text} gap="3">
          <Center
            boxSize="44px"
            borderRadius="14px"
            bg="accent.soft"
            color="accent.text"
            flexShrink={0}
          >
            <Icon size={20} aria-hidden />
          </Center>
          <Text fontWeight="500">{text}</Text>
        </HStack>
      ))}
    </Stack>
  </ResponsiveModal>
)
