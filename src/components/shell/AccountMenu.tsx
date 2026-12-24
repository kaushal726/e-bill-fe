import { Avatar, Box, HStack, Menu, Portal, Text } from '@chakra-ui/react'
import { ChevronsUpDown, Download, LogOut, Store } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { InstallSteps } from '@/components/install/InstallSteps'
import { useInstall } from '@/hooks/useInstall'
import { useLogout } from '@/hooks/useLogout'
import { useProfile } from '@/hooks/useProfile'
import { initials } from '@/utils/format'

export const AccountMenu = ({ compact = false }: { compact?: boolean }) => {
  const navigate = useNavigate()
  const logout = useLogout()
  const { canInstall, install, isShowingSteps, closeSteps } = useInstall()
  const { data: profile } = useProfile()
  const name = [profile?.firstName, profile?.lastName].filter(Boolean).join(' ')

  return (
    <Menu.Root positioning={{ placement: compact ? 'bottom-end' : 'top-start' }}>
      <Menu.Trigger asChild>
        <HStack
          as="button"
          aria-label="Account menu"
          gap="2.5"
          p={compact ? '0' : '2'}
          bg={compact ? undefined : 'navy.soft'}
          w={compact ? 'auto' : 'full'}
          minH="44px"
          borderRadius="14px"
          textAlign="left"
          cursor="pointer"
          _hover={{ bg: compact ? undefined : 'whiteAlpha.200' }}
        >
          <Avatar.Root size="sm" bg="warm" color="white">
            <Avatar.Fallback>{initials(profile?.shopName || name)}</Avatar.Fallback>
          </Avatar.Root>
          {!compact && (
            <>
              <Box flex="1" minW="0">
                <Text fontSize="sm" fontWeight="600" truncate>
                  {profile?.shopName || 'My shop'}
                </Text>
                <Text fontSize="xs" color="whiteAlpha.700" truncate>
                  {name}
                </Text>
              </Box>
              <ChevronsUpDown size={15} aria-hidden />
            </>
          )}
        </HStack>
      </Menu.Trigger>
      <Portal>
        <Menu.Positioner>
          <Menu.Content bg="surface" borderRadius="12px" minW="200px" p="1.5">
            <Menu.Item value="profile" minH="40px" onSelect={() => navigate('/profile')}>
              <Store size={16} aria-hidden /> Shop profile
            </Menu.Item>
            {canInstall && (
              <Menu.Item value="install" minH="40px" onSelect={install}>
                <Download size={16} aria-hidden /> Install app
              </Menu.Item>
            )}
            <Menu.Item value="logout" minH="40px" color="bad" onSelect={logout}>
              <LogOut size={16} aria-hidden /> Log out
            </Menu.Item>
          </Menu.Content>
        </Menu.Positioner>
      </Portal>
      <InstallSteps open={isShowingSteps} onClose={closeSteps} />
    </Menu.Root>
  )
}
