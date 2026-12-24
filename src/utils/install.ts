interface InstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

/** ready: the browser can install it now. iphone: only its Share menu can. none: nothing to offer. */
export type InstallState = 'ready' | 'iphone' | 'none'

const DISMISS_KEY = 'eb_install_dismissed'

let savedPrompt: InstallPromptEvent | null = null
let isInstalled = false
const listeners = new Set<() => void>()
const tellListeners = () => listeners.forEach((listener) => listener())

export const onInstallChange = (listener: () => void) => {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

const isOpenAsApp = () =>
  window.matchMedia('(display-mode: standalone)').matches ||
  (navigator as Navigator & { standalone?: boolean }).standalone === true

// An iPad calls itself a Mac, but no Mac has a touch screen.
const isIphoneOrIpad = () =>
  /iphone|ipad|ipod/i.test(navigator.userAgent) ||
  (/macintosh/i.test(navigator.userAgent) && navigator.maxTouchPoints > 1)

export const installState = (): InstallState => {
  if (isInstalled || isOpenAsApp()) return 'none'
  if (savedPrompt) return 'ready'
  return isIphoneOrIpad() ? 'iphone' : 'none'
}

/** Opens the browser's own install question. It can be asked only once per prompt. */
export const askToInstall = async () => {
  const prompt = savedPrompt
  if (!prompt) return
  savedPrompt = null
  await prompt.prompt()
  await prompt.userChoice
  tellListeners()
}

export const isInstallDismissed = () => localStorage.getItem(DISMISS_KEY) === 'true'

export const dismissInstall = () => {
  localStorage.setItem(DISMISS_KEY, 'true')
  tellListeners()
}

/** Call before the first render: the browser offers its prompt early and only once. */
export const setUpInstall = () => {
  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault()
    savedPrompt = event as InstallPromptEvent
    tellListeners()
  })
  window.addEventListener('appinstalled', () => {
    isInstalled = true
    savedPrompt = null
    tellListeners()
  })
  if (import.meta.env.PROD && 'serviceWorker' in navigator) {
    // Without it (a private window, for example) the app still works online.
    navigator.serviceWorker.register('/sw.js').catch(() => undefined)
  }
}
