import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { cleanParams, errorMessage, request } from '@/api/request'
import { notify } from '@/components/common/notify'

/** Reads from the API. Shows the last result while a new page or filter loads. */
export const useApiQuery = <T>(
  url: string,
  params: Record<string, unknown> = {},
  { enabled = true }: { enabled?: boolean } = {},
) => {
  const cleaned = cleanParams(params)
  return useQuery({
    queryKey: [url, cleaned],
    queryFn: () => request<T>('get', url, { params: cleaned }),
    placeholderData: keepPreviousData,
    enabled,
  })
}

/**
 * Changes something through the API. A bill touches stock, dues, reports and the
 * dashboard together, so everything on screen is refreshed after each change.
 */
export const useApiMutation = <TInput, TResult = unknown>(
  mutationFn: (input: TInput) => Promise<TResult>,
  successMessage?: string,
) => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn,
    onSuccess: () => {
      queryClient.invalidateQueries()
      if (successMessage) notify(successMessage, 'success')
    },
    onError: (error) => notify(errorMessage(error), 'error'),
  })
}
