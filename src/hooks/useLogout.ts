import { useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { useConfirm } from '@/hooks/useConfirm'
import { logoutService } from '@/utils/utils'

export const useLogout = () => {
  const navigate = useNavigate()
  const confirm = useConfirm()
  const queryClient = useQueryClient()

  return async () => {
    const isConfirmed = await confirm({
      title: 'Log out?',
      text: 'You will need your password to open the shop again.',
      confirmLabel: 'Log out',
    })
    if (!isConfirmed) return
    await logoutService()
    navigate('/login', { replace: true })
    // The next person to log in must not see this shop's saved data.
    queryClient.clear()
  }
}
