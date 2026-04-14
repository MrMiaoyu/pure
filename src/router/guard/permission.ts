import NProgress from 'nprogress'
import type { RouteLocationNormalized, Router } from 'vue-router'
import { handleGuardError } from './handlers'
import { dynamicMenuProcessor, RouteProcessorPipeline, staticMenuProcessor, whiteListProcessor } from './processors'
import { GuardErrorType } from './types'

function createPipeline(): RouteProcessorPipeline {
  const pipeline = new RouteProcessorPipeline()
  pipeline.register(whiteListProcessor)
  pipeline.register(dynamicMenuProcessor)
  pipeline.register(staticMenuProcessor)
  return pipeline
}

const pipeline = createPipeline()

async function checkUserAuthentication(to: RouteLocationNormalized, userStore: any): Promise<void> {
  if (!userStore.role) {
    try {
      await userStore.info()
    } catch (error) {
      await userStore.logout()
      throw new GuardError(GuardErrorType.USER_INFO_FETCH_FAILED, 'Failed to fetch user info', error instanceof Error ? error : undefined)
    }
  }
}

async function handleAuthGuard(
  to: RouteLocationNormalized,
  from: RouteLocationNormalized
): Promise<{ shouldProceed: boolean; redirectTarget?: any }> {
  const userStore = (await import('@/store')).useUserStore()
  const { isLogin } = await import('@/utils/auth')

  if (!isLogin()) {
    if (to.name === 'login') {
      return { shouldProceed: true }
    }
    return {
      shouldProceed: false,
      redirectTarget: {
        name: 'login',
        query: {
          redirect: to.name,
          ...to.query,
        },
      },
    }
  }

  await checkUserAuthentication(to, userStore)

  try {
    const result = await pipeline.process(to, from)

    if (result.canProceed) {
      return { shouldProceed: true }
    }

    return {
      shouldProceed: false,
      redirectTarget: result.redirectTarget,
    }
  } catch (error) {
    if (error instanceof GuardError) {
      const errorResult = handleGuardError(error, to)
      return {
        shouldProceed: errorResult.shouldProceed,
        redirectTarget: errorResult.redirectTarget,
      }
    }

    const guardError = new GuardError(
      GuardErrorType.UNKNOWN,
      'Unexpected error during route processing',
      error instanceof Error ? error : undefined
    )
    const errorResult = handleGuardError(guardError, to)
    return {
      shouldProceed: errorResult.shouldProceed,
      redirectTarget: errorResult.redirectTarget,
    }
  }
}

export default function setupPermissionGuard(router: Router): void {
  router.beforeEach(async (to, from) => {
    NProgress.start()

    try {
      const result = await handleAuthGuard(to, from)

      if (result.shouldProceed) {
        return true
      }

      if (result.redirectTarget) {
        return result.redirectTarget
      }

      return false
    } finally {
      NProgress.done()
    }
  })
}
