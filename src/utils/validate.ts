export const isMobile = (value: string) => /^\d{10}$/.test(value.trim())
export const isEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())
export const isGstin = (value: string) => /^[0-9A-Z]{15}$/i.test(value.trim())

export type Errors<K extends string> = Partial<Record<K, string>>

/** Keeps only the failed rules: { name: !form.name && 'Name is required' }. */
export const collectErrors = <K extends string>(rules: Partial<Record<K, string | false>>) =>
  Object.fromEntries(Object.entries(rules).filter(([, message]) => message)) as Errors<K>

export const hasErrors = (errors: object) => Object.keys(errors).length > 0
