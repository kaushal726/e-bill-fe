import { useState, useSyncExternalStore } from 'react'
import { askToInstall, installState, isInstallDismissed, onInstallChange } from '@/utils/install'

/** Installing the app, for a button: the browser's own question, or the steps on an iPhone. */
export const useInstall = () => {
  const state = useSyncExternalStore(onInstallChange, installState)
  const isDismissed = useSyncExternalStore(onInstallChange, isInstallDismissed)
  const [isShowingSteps, setShowingSteps] = useState(false)

  return {
    canInstall: state !== 'none',
    isDismissed,
    isShowingSteps,
    closeSteps: () => setShowingSteps(false),
    install: () => {
      if (state === 'iphone') setShowingSteps(true)
      else void askToInstall()
    },
  }
}
