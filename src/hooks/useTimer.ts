import { useState, useEffect, useCallback, useRef } from 'react'

interface UseTimerOptions {
  initialSeconds?: number
  countDown?: boolean
  onComplete?: () => void
  onTick?: (seconds: number) => void
}

export function useTimer({
  initialSeconds = 0,
  countDown = false,
  onComplete,
  onTick,
}: UseTimerOptions = {}) {
  const [seconds, setSeconds] = useState(initialSeconds)
  const [isRunning, setIsRunning] = useState(false)
  const intervalRef = useRef<number | null>(null)
  const onCompleteRef = useRef(onComplete)
  const onTickRef = useRef(onTick)

  useEffect(() => {
    onCompleteRef.current = onComplete
    onTickRef.current = onTick
  }, [onComplete, onTick])

  const start = useCallback(() => {
    setIsRunning(true)
  }, [])

  const pause = useCallback(() => {
    setIsRunning(false)
  }, [])

  const resume = useCallback(() => {
    setIsRunning(true)
  }, [])

  const reset = useCallback((newSeconds?: number) => {
    setSeconds(newSeconds ?? initialSeconds)
    setIsRunning(false)
  }, [initialSeconds])

  const toggle = useCallback(() => {
    setIsRunning(prev => !prev)
  }, [])

  useEffect(() => {
    if (isRunning) {
      intervalRef.current = window.setInterval(() => {
        setSeconds(prev => {
          const newValue = countDown ? prev - 1 : prev + 1
          
          if (onTickRef.current) {
            onTickRef.current(countDown ? prev - 1 : prev + 1)
          }

          if (countDown && newValue <= 0) {
            setIsRunning(false)
            if (onCompleteRef.current) {
              onCompleteRef.current()
            }
            return 0
          }

          return newValue
        })
      }, 1000)
    } else if (intervalRef.current) {
      clearInterval(intervalRef.current)
      intervalRef.current = null
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
      }
    }
  }, [isRunning, countDown])

  return {
    seconds,
    isRunning,
    start,
    pause,
    resume,
    reset,
    toggle,
  }
}
