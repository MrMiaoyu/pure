import { Notification } from '@arco-design/web-vue'
import type { NotificationReturn } from '@arco-design/web-vue/es/notification/interface'

export type NotificationType = 'info' | 'success' | 'warning' | 'error' | 'loading'

export function useNotification() {
  let notifyInstance: NotificationReturn | null = null

  function showNotification(
    type: Exclude<NotificationType, 'loading'>,
    content: string,
    id?: string
  ) {
    notifyInstance = Notification[type]({
      id,
      content,
      closable: true,
    })
    return notifyInstance
  }

  function showLoading(content: string, id?: string) {
    notifyInstance = Notification.info({
      id,
      content,
      closable: true,
    })
    return notifyInstance
  }

  function showSuccess(content: string, id?: string) {
    return showNotification('success', content, id)
  }

  function showError(content: string, id?: string) {
    return showNotification('error', content, id)
  }

  function showInfo(content: string, id?: string) {
    return showNotification('info', content, id)
  }

  function showWarning(content: string, id?: string) {
    return showNotification('warning', content, id)
  }

  function clearNotification() {
    if (notifyInstance) {
      notifyInstance.close()
      notifyInstance = null
    }
  }

  return {
    showLoading,
    showSuccess,
    showError,
    showInfo,
    showWarning,
    clearNotification,
    notifyInstance,
  }
}
