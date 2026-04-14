import { NOT_FOUND, WHITE_LIST } from '@/router/constants'
import type { RouteRecordNormalized } from 'vue-router'
import { GuardErrorType, RouteProcessor, RouteProcessorContext, RouteProcessorResult } from '../types'

function isRouteInMenu(targetName: string | symbol | undefined, menus: RouteRecordNormalized[]): boolean {
  if (!targetName) return false

  const queue = [...menus]

  while (queue.length) {
    const element = queue.shift()
    if (element?.name === targetName) return true

    if (element?.children?.length) {
      queue.push(...(element.children as unknown as RouteRecordNormalized[]))
    }
  }

  return false
}

function isInWhiteList(targetName: string | symbol | undefined): boolean {
  return WHITE_LIST.some((el) => el.name === targetName)
}

function shouldFetchServerMenu(context: RouteProcessorContext): boolean {
  const { to, appStore } = context
  const hasNoMenus = !appStore.appAsyncMenus.length
  const isNotInWhiteList = !isInWhiteList(to.name)
  return hasNoMenus && isNotInWhiteList
}

async function fetchMenuSafely(appStore: any): Promise<void> {
  try {
    await appStore.fetchServerMenuConfig()
  } catch (error) {
    throw new GuardError(
      GuardErrorType.MENU_FETCH_FAILED,
      'Failed to fetch server menu configuration',
      error instanceof Error ? error : undefined
    )
  }
}

function validateRoute(context: RouteProcessorContext): RouteProcessorResult {
  const { to, appStore, permission } = context
  const permissionsAllow = permission.accessRouter(to)

  if (!permissionsAllow) {
    return {
      canProceed: false,
      redirectTarget: NOT_FOUND,
    }
  }

  const allMenus = [...appStore.appAsyncMenus, ...WHITE_LIST]
  const routeExists = isRouteInMenu(to.name, allMenus) || isInWhiteList(to.name)

  if (!routeExists) {
    return {
      canProceed: false,
      redirectTarget: NOT_FOUND,
    }
  }

  return { canProceed: true }
}

const dynamicMenuProcessor: RouteProcessor = {
  name: 'DynamicMenuProcessor',

  canHandle(context: RouteProcessorContext): boolean {
    return context.appStore.menuFromServer
  },

  async process(context: RouteProcessorContext): Promise<RouteProcessorResult> {
    const needFetchMenu = shouldFetchServerMenu(context)
    if (needFetchMenu) {
      await fetchMenuSafely(context.appStore)
    }

    return validateRoute(context)
  },
}

export default dynamicMenuProcessor
