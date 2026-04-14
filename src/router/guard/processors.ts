import usePermission from '@/hooks/permission'
import { useAppStore, useUserStore } from '@/store'
import NProgress from 'nprogress'
import type { NavigationGuardNext, RouteLocationNormalized } from 'vue-router'
import { WHITE_LIST } from '../constants'
import { GuardError, handleGuardError } from './errors'
import { createMenuStrategyContext } from './strategies'
import type { PermissionContext, RouteProcessor, RouteValidationResult } from './types'
import { GuardErrorType } from './types'

// 创建权限上下文
export function createPermissionContext(to: RouteLocationNormalized, from: RouteLocationNormalized): PermissionContext {
  const userStore = useUserStore()
  const permission = usePermission()

  return {
    to,
    from,
    userRole: userStore.role,
    permissionsAllow: permission.accessRouter(to),
  }
}

// 检查是否在白名单
export function isInWhiteList(routeName: string | symbol | null): boolean {
  if (!routeName) return false
  return WHITE_LIST.some((el) => el.name === routeName)
}

// 路由权限验证处理器
export const validateRoutePermission: RouteProcessor = async (ctx: PermissionContext): Promise<RouteValidationResult> => {
  const appStore = useAppStore()

  // 如果在白名单中，直接允许
  if (isInWhiteList(ctx.to.name)) {
    return { valid: true }
  }

  // 根据菜单来源选择策略
  const strategyContext = createMenuStrategyContext(appStore.menuFromServer)
  return strategyContext.execute(ctx)
}

// 用户信息加载处理器
export const loadUserInfo: RouteProcessor = async (ctx: PermissionContext): Promise<RouteValidationResult> => {
  const userStore = useUserStore()

  // 如果已有角色信息，跳过
  if (userStore.role) {
    return { valid: true }
  }

  try {
    await userStore.info()
    return { valid: true }
  } catch (error) {
    throw new GuardError('Failed to load user information', GuardErrorType.AUTHENTICATION, { originalError: error })
  }
}

// 执行权限守卫管道
export async function executePermissionPipeline(
  to: RouteLocationNormalized,
  from: RouteLocationNormalized,
  processors: RouteProcessor[]
): Promise<RouteValidationResult> {
  const ctx = createPermissionContext(to, from)

  try {
    const results = await Promise.all(processors.map((processor) => processor(ctx)))

    // eslint-disable-next-line no-restricted-syntax
    for (const result of results) {
      if (!result.valid) {
        return result
      }
    }

    return { valid: true }
  } catch (error) {
    const errorType = error instanceof GuardError ? error.type : GuardErrorType.UNKNOWN
    const errorResult = handleGuardError(error instanceof Error ? error : new Error(String(error)), ctx, errorType)

    if (errorResult.shouldContinue) {
      return { valid: true }
    }

    return { valid: false, redirect: errorResult.redirect }
  }
}

// 处理导航结果
export function handleNavigationResult(result: RouteValidationResult, next: NavigationGuardNext): void {
  NProgress.done()

  if (result.valid) {
    next()
  } else if (result.redirect) {
    next(result.redirect)
  } else {
    next(false)
  }
}
