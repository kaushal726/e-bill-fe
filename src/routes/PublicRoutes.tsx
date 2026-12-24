import { Center, Spinner } from '@chakra-ui/react'
import { Suspense } from 'react'
import { Navigate, Outlet } from 'react-router-dom'
import { isAuthenticated } from '@/utils/authSession'

/** Landing and login pages. Someone already logged in goes straight to the shop. */
export const PublicRoutes = () => {
  if (isAuthenticated()) return <Navigate to="/dashboard" replace />
  return (
    <Suspense
      fallback={
        <Center h="100dvh">
          <Spinner color="accent" aria-label="Loading page" />
        </Center>
      }
    >
      <Outlet />
    </Suspense>
  )
}
