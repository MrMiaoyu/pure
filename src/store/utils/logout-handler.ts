import { clearToken } from '@/utils/auth'
import { removeRouteListener } from '@/utils/route-listener'

export interface LogoutOptions {
  resetUserInfo: () => void
  clearServerMenu?: () => void
}

export interface LogoutContext {
  success: boolean
  timestamp: number
}

class LogoutHandler {
  private listeners: Set<(context: LogoutContext) => void> = new Set()

  addListener(callback: (context: LogoutContext) => void): () => void {
    this.listeners.add(callback)
    return () => {
      this.listeners.delete(callback)
    }
  }

  private notifyListeners(context: LogoutContext): void {
    this.listeners.forEach((listener) => {
      try {
        listener(context)
      } catch (error) {
        console.error('Logout listener error:', error)
      }
    })
  }

  executeLogout(options: LogoutOptions): LogoutContext {
    const { resetUserInfo, clearServerMenu } = options
    const context: LogoutContext = {
      success: true,
      timestamp: Date.now(),
    }

    try {
      resetUserInfo()
      clearToken()
      removeRouteListener()

      if (clearServerMenu) {
        clearServerMenu()
      }

      this.notifyListeners(context)

      return context
    } catch (error) {
      console.error('Logout execution error:', error)
      return {
        success: false,
        timestamp: Date.now(),
      }
    }
  }

  async executeLogoutAsync(options: LogoutOptions): Promise<LogoutContext> {
    return this.executeLogout(options)
  }
}

export const logoutHandler = new LogoutHandler()
export { LogoutHandler }
