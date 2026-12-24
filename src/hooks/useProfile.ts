import { useQuery } from '@tanstack/react-query'
import { API } from '@/api/api'
import API_ENDPOINTS from '@/api/apiEndpoints'
import type { Profile } from '@/types/models'

export const getProfile = async (): Promise<Profile | null> => {
  const res = await API.get(API_ENDPOINTS.MERCHANT.PROFILE)
  return res?.data?.data || null
}

export const useProfile = () => {
  return useQuery({
    queryKey: ['getProfile'],
    queryFn: getProfile,
    retry: false,

    refetchOnMount: false,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  })
}
