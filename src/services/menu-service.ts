import { getMenuList } from '@/api/user'
import { handleStoreError } from '@/utils/error-handler'
import { notificationService } from '@/utils/notification'
import type { RouteRecordNormalized } from 'vue-router'

export interface MenuFetchResult {
  success: boolean
  data?: RouteRecordNormalized[]
  error?: Error
}

export interface MenuFetchOptions {
  showNotification?: boolean
  notificationId?: string
}

const DEFAULT_NOTIFICATION_ID = 'menuNotice'

export async function fetchMenus(options: MenuFetchOptions = {}): Promise<MenuFetchResult> {
  try {
    const { data } = await getMenuList()
    return { success: true, data }
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error : new Error(String(error)),
    }
  }
}

export async function fetchMenusWithNotification(options: MenuFetchOptions = {}): Promise<MenuFetchResult> {
  const { notificationId = DEFAULT_NOTIFICATION_ID } = options

  notificationService.info({
    id: notificationId,
    content: 'loading',
    closable: true,
  })

  const result = await fetchMenus({ ...options, showNotification: false })

  if (result.success) {
    notificationService.success({
      id: notificationId,
      content: 'success',
      closable: true,
    })
  } else if (result.error) {
    handleStoreError(result.error, {
      notificationId,
      showMessage: true,
    })
  }

  return result
}

export const menuService = {
  fetchMenus,
  fetchMenusWithNotification,
}
