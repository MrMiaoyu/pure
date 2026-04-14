/* eslint-disable consistent-return */
import NProgress from 'nprogress'
import type { LocationQueryRaw, RouteLocationNormalized, Router } from 'vue-router'

import { useUserStore } from '@/store'
import { isLogin } from '@/utils/auth'
import { ErrorHandlerPipeline, createGuardError } from './error-handler'
import type { GuardContext } from './types'
import { ErrorType } from './types'

const errorHandler = new ErrorHandlerPipeline()

function createLoginGuardContext(
  to: RouteLocationNormalized,
  from: RouteLocationNormalized
): Omit<GuardContext, 'appStore' | 'permission'> {
  return {
    to,
    from,
    userStore: useUserStore(),
  }
}

function buildLoginRedirect(to: RouteLocationNormalized): LocationQueryRaw {
  return {
    name: 'login',
    query: {
      redirect: to.name,
      ...to.query,
    } as LocationQueryRaw,
  }
}

async function handleUserInfo(
  context: Omit<GuardContext, 'appStore' | 'permission'>
): Promise<{ shouldProceed: boolean; redirectTo?: any }> {
  const { userStore } = context

  if (userStore.role) {
    return { shouldProceed: true }
  }

  try {
    await userStore.info()
    return { shouldProceed: true }
  } catch (error) {
    const guardError = createGuardError(ErrorType.USER_INFO_FAILED, 'Failed to fetch user information', error)
    const fullContext: GuardContext = {
      ...context,
      appStore: null as any,
      permission: null as any,
    }
    return errorHandler.handleError(guardError, fullContext)
  }
}

function handleUnauthenticated(to: RouteLocationNormalized): { shouldProceed: boolean; redirectTo?: any } {
  if (to.name === 'login') {
    return { shouldProceed: true }
  }

  return {
    shouldProceed: false,
    redirectTo: buildLoginRedirect(to),
  }
}

export default function setupUserLoginInfoGuard(router: Router) {
  router.beforeEach(async (to, from) => {
    NProgress.start()
    const context = createLoginGuardContext(to, from)

    if (isLogin()) {
      const result = await handleUserInfo(context)
      if (!result.shouldProceed && result.redirectTo) {
        return result.redirectTo
      }
    } else {
      const result = handleUnauthenticated(to)
      if (!result.shouldProceed && result.redirectTo) {
        return result.redirectTo
      }
    }
  })
}
