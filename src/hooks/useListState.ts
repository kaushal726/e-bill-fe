import { useCallback, useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'

const SEARCH_DELAY_MS = 300

/**
 * Page, search and filters of a list. They live in the address bar, so a reload,
 * the back button or a shared link opens the same list.
 */
export const useListState = <K extends string>(filterKeys: readonly K[]) => {
  const [params, setParams] = useSearchParams()
  const search = params.get('search') ?? ''
  const page = Math.max(1, Number(params.get('page')) || 1)
  const [searchText, setSearchText] = useState(search)

  const update = useCallback(
    (changes: Record<string, string>) =>
      setParams(
        (current) => {
          const next = new URLSearchParams(current)
          for (const [key, value] of Object.entries({ page: '', ...changes })) {
            if (value) next.set(key, value)
            else next.delete(key)
          }
          return next
        },
        { replace: true },
      ),
    [setParams],
  )

  useEffect(() => {
    if (searchText.trim() === search) return
    const timer = setTimeout(() => update({ search: searchText.trim() }), SEARCH_DELAY_MS)
    return () => clearTimeout(timer)
  }, [searchText, search, update])

  const keys = filterKeys.join()
  const filters = useMemo(
    () =>
      Object.fromEntries(keys.split(',').map((key) => [key, params.get(key) ?? ''])) as Record<
        K,
        string
      >,
    [keys, params],
  )

  return {
    page,
    search,
    searchText,
    filters,
    setSearchText,
    setPage: (value: number) => update({ page: value > 1 ? String(value) : '' }),
    setFilters: (changes: Partial<Record<K, string>>) => update(changes as Record<string, string>),
    clearAll: () => {
      setSearchText('')
      update({ search: '', ...Object.fromEntries(filterKeys.map((key) => [key, ''])) })
    },
    hasFilters: !!search || Object.values(filters).some(Boolean),
  }
}

export type ListState<K extends string> = ReturnType<typeof useListState<K>>
