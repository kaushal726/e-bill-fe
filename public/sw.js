/* Lets the installed app open without internet. Pages come from the network first, so a new
 * version is never missed; built files have a new name in every version and are kept.
 * The shop's own data is never saved here: bills, stock and dues are always read live. */
const CACHE = 'ebillx-shell-v1'
const SHELL = '/'
const MAX_FILES = 200
const BUILT_FILE = /^\/(assets|icons)\//

const isPage = (response) =>
  response.ok && (response.headers.get('content-type') || '').includes('text/html')

/** The host answers a missing file with the app's page, which must never be kept as that file. */
const isFile = (response) => response.ok && !isPage(response)

const dropOldest = async (cache) => {
  const saved = await cache.keys()
  const files = saved.filter((request) => new URL(request.url).pathname !== SHELL)
  const extra = files.slice(0, Math.max(0, files.length - MAX_FILES))
  await Promise.all(extra.map((request) => cache.delete(request)))
}

const saveShell = async (response) => {
  const cache = await caches.open(CACHE)
  await cache.put(SHELL, response.clone())
  // The files the page starts with, so that it also opens after a single visit.
  const paths = [...new Set((await response.text()).match(/\/assets\/[^"']+/g) || [])]
  await Promise.all(
    paths.map(async (path) => {
      if (await cache.match(path)) return
      const file = await fetch(path)
      if (isFile(file)) await cache.put(path, file)
    }),
  )
}

const openPage = async (event) => {
  try {
    const response = await fetch(event.request)
    if (isPage(response)) event.waitUntil(saveShell(response.clone()).catch(() => undefined))
    return response
  } catch (error) {
    const saved = await caches.match(SHELL)
    if (saved) return saved
    throw error
  }
}

const openFile = async (event) => {
  const cache = await caches.open(CACHE)
  const saved = await cache.match(event.request)
  if (saved) return saved
  const response = await fetch(event.request)
  if (isFile(response)) {
    const copy = response.clone()
    event.waitUntil(cache.put(event.request, copy).then(() => dropOldest(cache)))
  }
  return response
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    fetch(SHELL, { cache: 'no-cache' })
      .then((response) => (isPage(response) ? saveShell(response) : undefined))
      .then(() => self.skipWaiting()),
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((names) =>
        Promise.all(names.filter((name) => name !== CACHE).map((name) => caches.delete(name))),
      )
      .then(() => self.clients.claim()),
  )
})

self.addEventListener('fetch', (event) => {
  const { request } = event
  const url = new URL(request.url)
  if (request.method !== 'GET' || url.origin !== self.location.origin) return
  if (request.mode === 'navigate') event.respondWith(openPage(event))
  else if (BUILT_FILE.test(url.pathname)) event.respondWith(openFile(event))
})
