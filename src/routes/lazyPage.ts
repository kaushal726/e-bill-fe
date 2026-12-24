import { lazy, type ComponentType } from 'react'

type PageImport<P> = () => Promise<{ default: ComponentType<P> }>

const imports: (() => Promise<unknown>)[] = []

/** A page in its own file, so that the first screen opens without waiting for all of them. */
export const lazyPage = <P extends object>(load: PageImport<P>) => {
  imports.push(load)
  return lazy(load)
}

/** Fetches the other pages in the background, so that opening them later is instant. */
export const preloadPages = () => {
  // A page that fails here is simply fetched again when it is opened.
  for (const load of imports) load().catch(() => undefined)
}
