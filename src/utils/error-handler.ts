import { notificationService } from './notification'

export interface AppError {
  code?: string | number
  message: string
  details?: unknown
}

export interface ErrorHandlerOptions {
  showMessage?: boolean
  notificationId?: string
  logToConsole?: boolean
}

function isAppError(error: unknown): error is AppError {
  return typeof error === 'object' && error !== null && 'message' in error && typeof (error as AppError).message === 'string'
}

function normalizeError(error: unknown): AppError {
  if (isAppError(error)) {
    return error
  }

  if (error instanceof Error) {
    return {
      message: error.message,
      details: error,
    }
  }

  if (typeof error === 'string') {
    return { message: error }
  }

  if (typeof error === 'object' && error !== null) {
    const errorObj = error as Record<string, unknown>
    return {
      code: errorObj.code as string | number | undefined,
      message: String(errorObj.message || 'Unknown error'),
      details: error,
    }
  }

  return { message: 'Unknown error occurred' }
}

export function handleStoreError(error: unknown, options?: ErrorHandlerOptions): AppError {
  const { showMessage = true, notificationId, logToConsole = true } = options || {}

  const appError = normalizeError(error)

  if (logToConsole) {
    // eslint-disable-next-line no-console
    console.error('[App Error]', appError)
  }

  if (showMessage) {
    notificationService.error({
      id: notificationId,
      content: appError.message,
    })
  }

  return appError
}
