/* eslint-disable max-classes-per-file */
import usePermission from '@/hooks/permission'
import { useAppStore, useUserStore } from '@/store'
import type { RouteRecordNormalized } from 'vue-router'
import { NOT_FOUND, WHITE_LIST } from '../constants'
import { appRoutes } from '../routes'
import { GuardError } from './errors'
import type { MenuStrategy, PermissionContext, RouteValidationResult } from './types'
import { GuardErrorType } from './types'

// 白名单路由检查策略
export class WhiteListStrategy implements MenuStrategy {
  // eslint-disable-next-line class-methods-use-this
  async process(ctx: PermissionContext): Promise<RouteValidationResult> {
    const isWhiteListed = WHITE_LIST.some((el) => el.name === ctx.to.name)
    if (isWhiteListed) {
      return { valid: true }
    }
    return { valid: false }
  }
}

// 服务端菜单处理策略
export class ServerMenuStrategy implements MenuStrategy {
  private appStore = useAppStore()

  // eslint-disable-next-line class-methods-use-this
  async process(ctx: PermissionContext): Promise<RouteValidationResult> {
    try {
      // 如果服务端菜单为空且不在白名单，先获取菜单
      if (!this.appStore.appAsyncMenus.length) {
        await this.appStore.fetchServerMenuConfig()
      }

      const serverMenuConfig = [...this.appStore.appAsyncMenus, ...WHITE_LIST]
      const exists = this.checkRouteExists(serverMenuConfig, ctx.to.name as string)

      if (exists && ctx.permissionsAllow) {
        return { valid: true }
      }

      return { valid: false, redirect: NOT_FOUND }
    } catch (error) {
      throw new GuardError('Failed to load server menu configuration', GuardErrorType.SERVER_MENU_LOAD, { originalError: error })
    }
  }

  // eslint-disable-next-line class-methods-use-this
  private checkRouteExists(menuConfig: RouteRecordNormalized[], targetName: string): boolean {
    const queue = [...menuConfig]

    // eslint-disable-next-line no-restricted-syntax
    while (queue.length) {
      const element = queue.shift()
      if (element?.name === targetName) {
        return true
      }
      if (element?.children) {
        queue.push(...(element.children as unknown as RouteRecordNormalized[]))
      }
    }

    return false
  }
}

// 客户端静态菜单处理策略
export class ClientMenuStrategy implements MenuStrategy {
  private permission = usePermission()

  private userStore = useUserStore()

  // eslint-disable-next-line class-methods-use-this
  async process(ctx: PermissionContext): Promise<RouteValidationResult> {
    if (ctx.permissionsAllow) {
      return { valid: true }
    }

    // 权限不足，查找第一个有权限的路由
    const destination = this.permission.findFirstPermissionRoute(appRoutes, this.userStore.role)

    if (destination) {
      return { valid: false, redirect: destination }
    }

    return { valid: false, redirect: NOT_FOUND }
  }
}

// 策略上下文
export class MenuStrategyContext {
  private strategies: MenuStrategy[] = []

  addStrategy(strategy: MenuStrategy): this {
    this.strategies.push(strategy)
    return this
  }

  async execute(ctx: PermissionContext): Promise<RouteValidationResult> {
    const results = await Promise.all(this.strategies.map((strategy) => strategy.process(ctx)))

    // eslint-disable-next-line no-restricted-syntax
    for (const result of results) {
      if (result.valid || result.redirect) {
        return result
      }
    }

    return { valid: false, redirect: NOT_FOUND }
  }
}

// 策略工厂
export function createMenuStrategyContext(menuFromServer: boolean): MenuStrategyContext {
  const context = new MenuStrategyContext()

  // 首先检查白名单
  context.addStrategy(new WhiteListStrategy())

  if (menuFromServer) {
    context.addStrategy(new ServerMenuStrategy())
  } else {
    context.addStrategy(new ClientMenuStrategy())
  }

  return context
}
