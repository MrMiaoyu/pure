import NProgress from 'nprogress'
import type { Router } from 'vue-router'

import usePermission from '@/hooks/permission'
import { useAppStore } from '@/store'
import { NOT_FOUND } from '../constants'
import { GuardError, handleGuardError } from './errors'
import { createPermissionContext, isInWhiteList } from './processors'
import { createMenuStrategyContext } from './strategies'
import type { RouteValidationResult } from './types'
import { GuardErrorType } from './types'

/**
 * 权限守卫配置选项
 */
interface PermissionGuardOptions {
  /** 是否在权限验证前显示进度条 */
  showProgress?: boolean
  /** 未授权时的默认跳转路由 */
  fallbackRoute?: { name: string }
}

const defaultOptions: PermissionGuardOptions = {
  showProgress: true,
  fallbackRoute: NOT_FOUND,
}

/**
 * 检查路由是否在白名单中
 */
function checkWhiteList(routeName: string | symbol | null | undefined): boolean {
  if (!routeName) return false
  return isInWhiteList(routeName)
}

/**
 * 验证路由权限（服务端菜单模式）
 */
async function validateServerMenuRoute(permissionAllow: boolean, toName: string): Promise<RouteValidationResult> {
  const appStore = useAppStore()
  const strategyContext = createMenuStrategyContext(true)
  const ctx = createPermissionContext({ name: toName } as any, { name: '' } as any)

  // 如果服务端菜单为空，先加载
  if (!appStore.appAsyncMenus.length && !checkWhiteList(toName)) {
    try {
      await appStore.fetchServerMenuConfig()
    } catch (error) {
      throw new GuardError('Failed to fetch server menu configuration', GuardErrorType.SERVER_MENU_LOAD, { originalError: error })
    }
  }

  return strategyContext.execute({
    ...ctx,
    permissionsAllow: permissionAllow,
  })
}

/**
 * 验证路由权限（客户端菜单模式）
 */
async function validateClientMenuRoute(permissionAllow: boolean, userRole: string): Promise<RouteValidationResult> {
  const strategyContext = createMenuStrategyContext(false)
  const ctx = createPermissionContext({ name: '' } as any, { name: '' } as any)

  return strategyContext.execute({
    ...ctx,
    userRole,
    permissionsAllow: permissionAllow,
  })
}

/**
 * 处理权限验证错误
 */
function handlePermissionError(
  error: unknown,
  ctx: ReturnType<typeof createPermissionContext>,
  options: PermissionGuardOptions
): RouteValidationResult {
  const errorType = error instanceof GuardError ? error.type : GuardErrorType.UNKNOWN

  const errorResult = handleGuardError(error instanceof Error ? error : new Error(String(error)), ctx, errorType)

  if (errorResult.shouldContinue) {
    return { valid: true }
  }

  return {
    valid: false,
    redirect: errorResult.redirect || options.fallbackRoute,
  }
}

/**
 * 执行权限验证
 */
async function executePermissionCheck(
  to: Parameters<Parameters<Router['beforeEach']>[0]>[0],
  options: PermissionGuardOptions
): Promise<RouteValidationResult> {
  const appStore = useAppStore()
  const permission = usePermission()
  const ctx = createPermissionContext(to, { name: '' } as any)

  try {
    // 白名单路由直接放行
    if (checkWhiteList(to.name)) {
      return { valid: true }
    }

    const permissionsAllow = permission.accessRouter(to)

    // 根据菜单来源选择验证策略
    if (appStore.menuFromServer) {
      return await validateServerMenuRoute(permissionsAllow, to.name as string)
    }

    return await validateClientMenuRoute(permissionsAllow, ctx.userRole)
  } catch (error) {
    return handlePermissionError(error, ctx, options)
  }
}

/**
 * 设置权限守卫
 * @param router - Vue Router 实例
 * @param options - 守卫配置选项
 */
export default function setupPermissionGuard(router: Router, options: PermissionGuardOptions = {}): void {
  const mergedOptions = { ...defaultOptions, ...options }

  router.beforeEach(async (to, from) => {
    if (mergedOptions.showProgress) {
      NProgress.start()
    }

    const result = await executePermissionCheck(to, mergedOptions)

    NProgress.done()

    if (result.valid) {
      return true
    }
    if (result.redirect) {
      return result.redirect
    }
    return false
  })
}

// 导出工具函数供测试使用
export { checkWhiteList, executePermissionCheck, handlePermissionError, validateClientMenuRoute, validateServerMenuRoute }
