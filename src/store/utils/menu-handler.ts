import { getMenuList } from '@/api/user'
import type { RouteRecordNormalized } from 'vue-router'
import { storeErrorHandler, type ErrorHandlerOptions } from './error-handler'

export interface MenuFetchOptions extends ErrorHandlerOptions {
  onSuccess?: (menus: RouteRecordNormalized[]) => void
  onError?: (error: Error) => void
}

export interface MenuFetchResult {
  menus: RouteRecordNormalized[]
  success: boolean
  error?: Error
}

class MenuHandler {
  private cache: Map<string, { data: RouteRecordNormalized[]; timestamp: number }> = new Map()

  private readonly CACHE_DURATION = 5 * 60 * 1000

  async fetchServerMenu(options: MenuFetchOptions = {}): Promise<MenuFetchResult> {
    const {
      onSuccess,
      onError,
      showNotification = true,
      notificationId = 'menuNotice',
      successMessage = 'success',
      errorMessage = 'error',
      loadingMessage = 'loading',
    } = options

    const result = await storeErrorHandler.handleAsyncAction(
      async () => {
        const { data } = await getMenuList()
        return data as RouteRecordNormalized[]
      },
      {
        showNotification,
        notificationId,
        successMessage,
        errorMessage,
        loadingMessage,
      }
    )

    if (result.success && result.data) {
      this.cache.set('serverMenu', {
        data: result.data,
        timestamp: Date.now(),
      })

      onSuccess?.(result.data)

      return {
        menus: result.data,
        success: true,
      }
    }

    const error = result.error || new Error('Failed to fetch menu')
    onError?.(error)

    return {
      menus: [],
      success: false,
      error,
    }
  }

  getCachedMenu(): RouteRecordNormalized[] | null {
    const cached = this.cache.get('serverMenu')
    if (cached && Date.now() - cached.timestamp < this.CACHE_DURATION) {
      return cached.data
    }
    return null
  }

  clearCache(): void {
    this.cache.clear()
  }

  isCacheValid(): boolean {
    const cached = this.cache.get('serverMenu')
    return cached !== undefined && Date.now() - cached.timestamp < this.CACHE_DURATION
  }
}

export const menuHandler = new MenuHandler()
export { MenuHandler }
