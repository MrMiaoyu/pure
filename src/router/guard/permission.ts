/* eslint-disable consistent-return */
import NProgress from 'nprogress'
import type { RouteLocationNormalized, Router } from 'vue-router'

import usePermission from '@/hooks/permission'
import { useAppStore, useUserStore } from '@/store'
import { WHITE_LIST } from '../constants'
import { ErrorHandlerPipeline, createGuardError } from './error-handler'
import { ServerMenuStrategy, StaticMenuStrategy } from './menu-strategies'
import { RouteProcessorPipeline } from './route-processor'
import type { GuardContext } from './types'
import { ErrorType } from './types'

const routeProcessor = new RouteProcessorPipeline()
const errorHandler = new ErrorHandlerPipeline()

routeProcessor.addStrategy('static', new StaticMenuStrategy())
routeProcessor.addStrategy('server', new ServerMenuStrategy())

function isWhiteListRoute(routeName: string | symbol | undefined): boolean {
  return WHITE_LIST.some((el) => el.name === routeName)
}

function createGuardContext(to: RouteLocationNormalized, from: RouteLocationNormalized): GuardContext {
  return {
    to,
    from,
    userStore: useUserStore(),
    appStore: useAppStore(),
    permission: usePermission(),
  }
}

async function processRoute(context: GuardContext): Promise<{ shouldProceed: boolean; redirectTo?: any }> {
  const { appStore } = context
  return routeProcessor.process(context, appStore.menuFromServer)
}

async function handlePermissionGuardError(error: unknown, context: GuardContext): Promise<{ shouldProceed: boolean; redirectTo?: any }> {
  const guardError = createGuardError(ErrorType.UNKNOWN_ERROR, 'Permission guard encountered an unexpected error', error)
  return errorHandler.handleError(guardError, context)
}

export default function setupPermissionGuard(router: Router) {
  router.beforeEach(async (to, from) => {
    const context = createGuardContext(to, from)

    if (isWhiteListRoute(to.name)) {
      NProgress.done()
      return
    }

    try {
      const result = await processRoute(context)
      NProgress.done()

      if (!result.shouldProceed && result.redirectTo) {
        return result.redirectTo
      }
    } catch (error) {
      const result = await handlePermissionGuardError(error, context)
      if (!result.shouldProceed && result.redirectTo) {
        return result.redirectTo
      }
    }
  })
}
