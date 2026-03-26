/**
 * Centralized logging utility for production-safe logging
 * Removes console statements in production to prevent App Store rejections
 */

const isDevelopment = process.env.NODE_ENV === 'development'

export const logger = {
  log: (...args: any[]) => {
    if (isDevelopment) {
      console.log(...args)
    }
  },
  error: (...args: any[]) => {
    // Always log errors, but in production, send to error tracking service
    if (isDevelopment) {
      console.error(...args)
    } else {
      // In production, send to error tracking service (e.g., Sentry, LogRocket)
      // Example: Sentry.captureException(new Error(args.join(' ')))
    }
  },
  warn: (...args: any[]) => {
    if (isDevelopment) {
      console.warn(...args)
    }
  },
  info: (...args: any[]) => {
    if (isDevelopment) {
      console.info(...args)
    }
  },
  debug: (...args: any[]) => {
    if (isDevelopment) {
      console.debug(...args)
    }
  },
}
