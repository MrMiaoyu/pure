import NProgress from 'nprogress'
import type { LocationQueryRaw, RouteLocationNormalized, Router } from 'vue-router'

import { useUserStore } from '@/store'
import { isLogin } from '@/utils/auth'
import { GuardError } from './errors'
import type { ErrorHandlerResult } from './types'
import { GuardErrorType } from './types'

/**
 * 登录守卫配置选项
 */
interface LoginGuardOptions {
  /** 登录页面路由名称 */
  loginRouteName?: string
  /** 是否在检查前显示进度条 */
  showProgress?: boolean
}

const defaultOptions: LoginGuardOptions = {
  loginRouteName: 'login',
  showProgress: true,
}

/**
 * 构建登录跳转参数
 */
function buildLoginRedirect(to: RouteLocationNormalized): LocationQueryRaw {
  return {
    redirect: to.name as string,
    ...to.query,
  } as LocationQueryRaw
}

/**
 * 处理未认证错误
 */
function handleUnauthenticated(to: RouteLocationNormalized): ErrorHandlerResult {
  return {
    redirect: {
      name: 'login',
      query: buildLoginRedirect(to),
    },
    shouldContinue: false,
  }
}

/**
 * 加载用户信息
 */
async function loadUserInfo(): Promise<void> {
  const userStore = useUserStore()

  if (userStore.role) {
    return
  }

  try {
    await userStore.info()
  } catch (error) {
    throw new GuardError('Failed to load user information', GuardErrorType.AUTHENTICATION, { originalError: error })
  }
}

/**
 * 处理用户信息加载失败
 */
async function handleUserInfoLoadFailure(to: RouteLocationNormalized): Promise<ErrorHandlerResult> {
  const userStore = useUserStore()

  await userStore.logout()
  return handleUnauthenticated(to)
}

/**
 * 检查是否需要登录
 */
function requiresAuthentication(to: RouteLocationNormalized): boolean {
  return to.name !== 'login'
}

/**
 * 执行登录状态检查
 */
async function executeLoginCheck(to: RouteLocationNormalized): Promise<ErrorHandlerResult> {
  // 已登录状态
  if (isLogin()) {
    try {
      await loadUserInfo()
      return { shouldContinue: true }
    } catch (error) {
      return handleUserInfoLoadFailure(to)
    }
  }

  // 未登录状态
  if (!requiresAuthentication(to)) {
    // 访问登录页，允许
    return { shouldContinue: true }
  }

  // 访问其他页面，需要登录
  return handleUnauthenticated(to)
}

/**
 * 处理导航守卫错误
 */
function handleGuardErrorResult(_error: unknown, to: RouteLocationNormalized): ErrorHandlerResult {
  // eslint-disable-next-line no-console
  console.error('[UserLoginInfoGuard] Error:', _error)

  return handleUnauthenticated(to)
}

/**
 * 设置用户登录信息守卫
 * @param router - Vue Router 实例
 * @param options - 守卫配置选项
 */
export default function setupUserLoginInfoGuard(router: Router, options: LoginGuardOptions = {}): void {
  const mergedOptions = { ...defaultOptions, ...options }

  router.beforeEach(async (to, _from) => {
    if (mergedOptions.showProgress) {
      NProgress.start()
    }

    try {
      const result = await executeLoginCheck(to)

      if (!result.shouldContinue && result.redirect) {
        return result.redirect
      }
      return true
    } catch (error) {
      const result = handleGuardErrorResult(error, to)

      if (result.redirect) {
        return result.redirect
      }
      return false
    }
  })
}

// 导出工具函数供测试使用
export { buildLoginRedirect, executeLoginCheck, handleUserInfoLoadFailure, loadUserInfo, requiresAuthentication }
