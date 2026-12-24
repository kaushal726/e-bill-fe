import { useInView, useReducedMotion } from 'framer-motion'
import { type RefObject, useEffect, useState } from 'react'

const STEP_MS = 3200

type AutoplayOptions = {
  ref: RefObject<HTMLElement | null>
  count: number
  /** Go round once and rest on the first one. */
  isOnce?: boolean
}

/** Steps through a list while it is on screen, until the visitor picks one or pauses it. */
export const useAutoplay = ({ ref, count, isOnce = false }: AutoplayOptions) => {
  const isStill = useReducedMotion()
  const isInView = useInView(ref, { amount: 0.4 })
  const [step, setStep] = useState(0)
  const [isPaused, setIsPaused] = useState(false)
  const isPlaying = !isPaused && !isStill && !(isOnce && step >= count)

  useEffect(() => {
    if (!isPlaying || !isInView) return
    const timer = window.setTimeout(() => setStep((now) => now + 1), STEP_MS)
    return () => window.clearTimeout(timer)
  }, [isPlaying, isInView, step])

  const pick = (index: number) => {
    setStep(index)
    setIsPaused(true)
  }

  return {
    current: step % count,
    isPlaying,
    canPlay: !isStill,
    pick,
    toggle: () => setIsPaused((now) => !now),
  }
}
