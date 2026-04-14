import { Notification } from '@arco-design/web-vue'
import type { NotificationReturn } from '@arco-design/web-vue/es/notification/interface'

export type NotificationType = 'info' | 'success' | 'warning' | 'error'

export interface NotificationOptions {
  id?: string
  content: string
  closable?: boolean
  duration?: number
}

const instances: Map<string, NotificationReturn> = new Map()

function show(type: NotificationType, options: NotificationOptions): NotificationReturn {
  const instance = Notification[type]({
    id: options.id,
    content: options.content,
    closable: options.closable ?? true,
    duration: options.duration ?? 3000,
  })

  if (options.id) {
    instances.set(options.id, instance)
  }

  return instance
}

function info(options: NotificationOptions): NotificationReturn {
  return show('info', options)
}

function success(options: NotificationOptions): NotificationReturn {
  return show('success', options)
}

function warning(options: NotificationOptions): NotificationReturn {
  return show('warning', options)
}

function error(options: NotificationOptions): NotificationReturn {
  return show('error', options)
}

function update(id: string, type: NotificationType, content: string): NotificationReturn {
  return show(type, { id, content })
}

function close(id: string): void {
  const instance = instances.get(id)
  if (instance) {
    instance.close()
    instances.delete(id)
  }
}

function closeAll(): void {
  Notification.clear()
  instances.clear()
}

export const notificationService = {
  show,
  info,
  success,
  warning,
  error,
  update,
  close,
  closeAll,
}
