// Optimized localStorage hook with reduced polling
import { useEffect, useState } from 'react'

export const useOptimizedStorage = <T>(
  key: string,
  defaultValue: T,
  pollingInterval: number = 2000
): [T, (value: T) => void] => {
  const [value, setValue] = useState<T>(() => {
    if (typeof window === 'undefined') return defaultValue
    try {
      const item = localStorage.getItem(key)
      return item ? JSON.parse(item) : defaultValue
    } catch {
      return defaultValue
    }
  })

  useEffect(() => {
    const handleStorageChange = () => {
      try {
        const item = localStorage.getItem(key)
        if (item) {
          setValue(JSON.parse(item))
        }
      } catch (e) {
        // Failed to load from storage - will retry
      }
    }

    window.addEventListener('storage', handleStorageChange)
    const interval = setInterval(handleStorageChange, pollingInterval)

    return () => {
      window.removeEventListener('storage', handleStorageChange)
      clearInterval(interval)
    }
  }, [key, pollingInterval])

  const setStoredValue = (newValue: T) => {
    try {
      setValue(newValue)
      localStorage.setItem(key, JSON.stringify(newValue))
      window.dispatchEvent(new Event('storage'))
    } catch (e) {
      // Failed to save to storage - will retry
    }
  }

  return [value, setStoredValue]
}
