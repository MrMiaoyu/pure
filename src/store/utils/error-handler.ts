import { Notification } from '@arco-design/web-vue'
import type { NotificationReturn } from '@arco-design/web-vue/es/notification/interface'

export interface ErrorHandlerOptions {
  showNotification?: boolean
  notificationId?: string
  successMessage?: string
  errorMessage?: string
  loadingMessage?: string
}

export interface AsyncActionContext<T = unknown> {
  data?: T
  error?: Error
  success: boolean
}

class StoreErrorHandler {
  // eslint-disable-next-line class-methods-use-this
  async handleAsyncAction<T>(
    action: () => Promise<T>,
    options: ErrorHandlerOptions = {}
  ): Promise<AsyncActionContext<T>> {
    const {
      showNotification = true,
      notificationId = 'globalNotice',
      successMessage = 'success',
      errorMessage = 'error',
      loadingMessage = 'loading',
    } = options

    let notifyInstance: NotificationReturn | null = null

    try {
      if (showNotification) {
        notifyInstance = Notification.info({
          id: notificationId,
          content: loadingMessage,
          closable: true,
        })
      }

      const data = await action()

      if (showNotification) {
        notifyInstance = Notification.success({
          id: notificationId,
          content: successMessage,
          closable: true,
        })
      }

      return { data, success: true }
    } catch (error) {
      if (showNotification) {
        notifyInstance = Notification.error({
          id: notificationId,
          content: errorMessage,
          closable: true,
        })
      }

      return {
        error: error instanceof Error ? error : new Error(String(error)),
        success: false,
      }
    }
  }

  // eslint-disable-next-line class-methods-use-this
  handleError(error: unknown, customMessage?: string): Error {
    const normalizedError = error instanceof Error ? error : new Error(String(error))

    Notification.error({
      content: customMessage || normalizedError.message || '操作失败',
      closable: true,
    })

    return normalizedError
  }
}

export const storeErrorHandler = new StoreErrorHandler()
export { StoreErrorHandler }
