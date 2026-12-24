import { Box, Button, CloseButton, HStack, Text } from '@chakra-ui/react'
import { BrandMark } from '@/components/shell/BrandMark'
import { useInstall } from '@/hooks/useInstall'
import { dismissInstall } from '@/utils/install'
import { InstallSteps } from './InstallSteps'

/** Offers the app once on phones. After closing it, Install app stays in the account menu. */
export const InstallCard = () => {
  const { canInstall, isDismissed, install, isShowingSteps, closeSteps } = useInstall()
  if (!canInstall || isDismissed) return null

  return (
    <HStack bg="white" borderRadius="24px" pl="4" pr="1.5" py="2.5" gap="3">
      <BrandMark boxSize="32px" />
      <Box flex="1" minW="0">
        <Text fontSize="sm" fontWeight="700" color="gray.900">
          Get the app
        </Text>
        <Text fontSize="xs" color="gray.500">
          Opens from your home screen
        </Text>
      </Box>
      <Button h="44px" px="4" onClick={install}>
        Install
      </Button>
      <CloseButton boxSize="44px" aria-label="Not now" onClick={dismissInstall} />
      <InstallSteps open={isShowingSteps} onClose={closeSteps} />
    </HStack>
  )
}
