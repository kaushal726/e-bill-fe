import { useMediaQuery } from '@chakra-ui/react'

/** True below 768px, where phones get their own layout. */
export const useIsPhone = () => {
  const [isPhone] = useMediaQuery(['(max-width: 767px)'], { ssr: false })
  return isPhone
}
