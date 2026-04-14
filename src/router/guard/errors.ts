/* eslint-disable max-classes-per-file */
import type { LocationQueryRaw } from 'vue-router'
import { NOT_FOUND } from '../constants'
import type { ErrorHandlerResult, GuardErrorHandler, PermissionContext } from './types'
import { GuardErrorType } from './types'

// 自定义权限守卫错误
export class GuardError extends Error {
  type: GuardErrorType

  context?: Record<string, unknown>

  constructor(message: string, type: GuardErrorType, context?: Record<string, unknown>) {
    super(message)
    this.name = 'GuardError'
    this.type = type
    this.context = context
  }
}

// 认证错误处理器
export class AuthenticationErrorHandler implements GuardErrorHandler {
  // eslint-disable-next-line class-methods-use-this
  handle(_error: Error, ctx: PermissionContext): ErrorHandlerResult {
    return {
      redirect: {
        name: 'login',
        query: {
          redirect: ctx.to.name,
          ...ctx.to.query,
        } as LocationQueryRaw,
      },
      shouldContinue: false,
    }
  }
}

// 授权错误处理器
export class AuthorizationErrorHandler implements GuardErrorHandler {
  // eslint-disable-next-line class-methods-use-this
  handle(): ErrorHandlerResult {
    return {
      redirect: NOT_FOUND,
      shouldContinue: false,
    }
  }
}

// 网络错误处理器
export class NetworkErrorHandler implements GuardErrorHandler {
  // eslint-disable-next-line class-methods-use-this
  handle(_error: Error, ctx: PermissionContext): ErrorHandlerResult {
    // 网络错误时，如果已登录则允许继续访问缓存页面
    if (ctx.userRole) {
      return { shouldContinue: true }
    }
    // 未登录则重定向到登录页
    return {
      redirect: {
        name: 'login',
        query: {
          redirect: ctx.to.name,
          error: 'network',
          ...ctx.to.query,
        } as LocationQueryRaw,
      },
      shouldContinue: false,
    }
  }
}

// 服务端菜单加载错误处理器
export class ServerMenuLoadErrorHandler implements GuardErrorHandler {
  // eslint-disable-next-line class-methods-use-this
  handle(): ErrorHandlerResult {
    // 服务端菜单加载失败时，降级使用本地菜单
    return {
      shouldContinue: true,
    }
  }
}

// 未知错误处理器
export class UnknownErrorHandler implements GuardErrorHandler {
  // eslint-disable-next-line class-methods-use-this
  handle(error: Error, ctx: PermissionContext): ErrorHandlerResult {
    // eslint-disable-next-line no-console
    console.error('[PermissionGuard] Unknown error:', error)
    return {
      redirect: {
        name: 'login',
        query: {
          redirect: ctx.to.name,
          error: 'unknown',
          ...ctx.to.query,
        } as LocationQueryRaw,
      },
      shouldContinue: false,
    }
  }
}

// 错误处理策略映射
export const errorHandlerMap: Record<GuardErrorType, GuardErrorHandler> = {
  [GuardErrorType.AUTHENTICATION]: new AuthenticationErrorHandler(),
  [GuardErrorType.AUTHORIZATION]: new AuthorizationErrorHandler(),
  [GuardErrorType.NETWORK]: new NetworkErrorHandler(),
  [GuardErrorType.SERVER_MENU_LOAD]: new ServerMenuLoadErrorHandler(),
  [GuardErrorType.UNKNOWN]: new UnknownErrorHandler(),
}

// 错误处理工厂函数
export function handleGuardError(error: Error, ctx: PermissionContext, type: GuardErrorType = GuardErrorType.UNKNOWN): ErrorHandlerResult {
  const handler = errorHandlerMap[type] || errorHandlerMap[GuardErrorType.UNKNOWN]
  return handler.handle(error, ctx, type)
}
