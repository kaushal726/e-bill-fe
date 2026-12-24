import { AxiosError } from 'axios'
import { API } from './api'

type Method = 'get' | 'post' | 'put' | 'patch' | 'delete'
type Params = Record<string, unknown>

type RequestOptions = {
  body?: unknown
  params?: Params
  /** From createSaveKey, so that sending the same save again creates nothing new. */
  saveKey?: string
}

const FALLBACK_ERROR = 'Something went wrong. Please try again.'

/** Calls the API and returns the `data` part of its reply. */
export const request = async <T>(
  method: Method,
  url: string,
  { body, params, saveKey }: RequestOptions = {},
): Promise<T> => {
  const res = await API.request({
    method,
    url,
    data: body,
    params,
    headers: saveKey ? { 'Idempotency-Key': saveKey } : undefined,
  })
  return res.data?.data as T
}

export const errorMessage = (error: unknown) => {
  if (!(error instanceof AxiosError)) return FALLBACK_ERROR
  if (!error.response) return 'Could not reach the server. Check your connection.'
  return error.response.data?.message || FALLBACK_ERROR
}

const MAX_RETRIES = 2
const FIRST_SERVER_ERROR = 500

/** Asking again helps after a dropped network, not after the server has said no. */
export const shouldRetry = (failures: number, error: unknown) => {
  const status = error instanceof AxiosError ? error.response?.status : undefined
  return failures < MAX_RETRIES && (!status || status >= FIRST_SERVER_ERROR)
}

/** Drops empty filters so they are not sent at all. */
export const cleanParams = (params: Params) =>
  Object.fromEntries(
    Object.entries(params).filter(
      ([, value]) => value !== '' && value !== null && value !== undefined,
    ),
  )

const saveBlob = (blob: Blob, filename: string) => {
  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.download = filename
  link.click()
  URL.revokeObjectURL(link.href)
}

export const downloadFile = async (url: string, filename: string) => {
  const res = await API.get<Blob>(url, { responseType: 'blob' })
  saveBlob(res.data, filename)
}
