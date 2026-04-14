import type { PiniaPluginContext } from 'pinia'

export interface StoreError {
  storeId: string
  action: string
  error: unknown
  timestamp: Date
}

export type ErrorHandler = (error: StoreError) => void

const errorHandlers: Set<ErrorHandler> = new Set()

export function addErrorHandler(handler: ErrorHandler) {
  errorHandlers.add(handler)
  return () => errorHandlers.delete(handler)
}

function handleError(errorInfo: StoreError) {
  errorHandlers.forEach((handler) => {
    try {
      handler(errorInfo)
    } catch (e) {
      // eslint-disable-next-line no-console
      console.error('Error handler failed:', e)
    }
  })
}

export function piniaErrorHandlerPlugin(context: PiniaPluginContext) {
  const { store } = context

  store.$onAction(({ name, onError }) => {
    onError((error) => {
      const errorInfo: StoreError = {
        storeId: store.$id,
        action: name,
        error,
        timestamp: new Date(),
      }
      handleError(errorInfo)
    })
  })
}

export function withErrorHandling<T extends (...args: any[]) => Promise<any>>(
  action: T,
  customHandler?: (error: unknown) => void
): (...args: Parameters<T>) => Promise<ReturnType<T>> {
  return async (...args: Parameters<T>): Promise<ReturnType<T>> => {
    try {
      return await action(...args)
    } catch (error) {
      if (customHandler) {
        customHandler(error)
      }
      throw error
    }
  }
}
