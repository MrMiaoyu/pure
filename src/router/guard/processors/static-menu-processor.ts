import { NOT_FOUND } from '@/router/constants'
import { RouteProcessor, RouteProcessorContext, RouteProcessorResult } from '../types'

const staticMenuProcessor: RouteProcessor = {
  name: 'StaticMenuProcessor',

  canHandle(context: RouteProcessorContext): boolean {
    return !context.appStore.menuFromServer
  },

  async process(context: RouteProcessorContext): Promise<RouteProcessorResult> {
    const { to, permission, userStore } = context
    const permissionsAllow = permission.accessRouter(to)

    if (permissionsAllow) {
      return { canProceed: true }
    }

    const destination = permission.findFirstPermissionRoute([], userStore.role)
    return {
      canProceed: false,
      redirectTarget: destination || NOT_FOUND,
    }
  },
}

export default staticMenuProcessor
