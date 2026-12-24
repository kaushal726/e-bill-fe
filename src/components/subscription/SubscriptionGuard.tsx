import { Center, Spinner } from '@chakra-ui/react'
import { useEffect } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useProfile } from '@/hooks/useProfile'
import {
  clearSubscriptionInactive,
  isPlanEnded,
  SUBSCRIPTION_ROUTE,
} from '@/utils/subscriptionAccess'

const SubscriptionGuard = () => {
  const isOnPlanPage = useLocation().pathname === SUBSCRIPTION_ROUTE
  const { data: profile, isLoading, isFetched } = useProfile()
  const isEnded = isPlanEnded(profile)

  useEffect(() => {
    if (profile && !isEnded) clearSubscriptionInactive()
  }, [profile, isEnded])

  // Only the first time: a page that is open must stay open while the shop is asked for again.
  if (isLoading && !isFetched) {
    return (
      <Center h="100dvh" bg="canvas">
        <Spinner color="accent" size="lg" aria-label="Loading" />
      </Center>
    )
  }
  if (isEnded && !isOnPlanPage) return <Navigate to={SUBSCRIPTION_ROUTE} replace />
  if (!isEnded && isOnPlanPage) return <Navigate to="/dashboard" replace />
  return <Outlet />
}

export default SubscriptionGuard
