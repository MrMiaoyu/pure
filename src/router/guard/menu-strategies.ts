/* eslint-disable max-classes-per-file, class-methods-use-this */
import { WHITE_LIST } from '../constants'
import { appRoutes } from '../routes'
import { checkRouteExistsInList } from './route-processor'
import type { GuardContext, GuardResult, MenuProcessingStrategy } from './types'
import { ErrorType } from './types'

export class StaticMenuStrategy implements MenuProcessingStrategy {
  async checkRouteExists(routeName: string | symbol | undefined): Promise<boolean> {
    return checkRouteExistsInList(routeName, [...appRoutes, ...WHITE_LIST])
  }

  async process(context: GuardContext): Promise<GuardResult> {
    const { to, permission, userStore } = context
    const permissionsAllow = permission.accessRouter(to)

    if (permissionsAllow) {
      return { shouldProceed: true }
    }

    const firstPermittedRoute = permission.findFirstPermissionRoute(appRoutes, userStore.role)

    if (firstPermittedRoute) {
      return {
        shouldProceed: false,
        redirectTo: { name: firstPermittedRoute.name },
      }
    }

    return {
      shouldProceed: false,
      redirectTo: {
        name: 'error',
        query: {
          type: ErrorType.NOT_AUTHORIZED,
          message: 'No accessible routes found for your role',
        },
      },
    }
  }
}

export class ServerMenuStrategy implements MenuProcessingStrategy {
  async checkRouteExists(routeName: string | symbol | undefined, context: GuardContext): Promise<boolean> {
    const { appStore } = context

    if (!appStore.appAsyncMenus.length) {
      await appStore.fetchServerMenuConfig()
    }

    const serverMenuConfig = [...appStore.appAsyncMenus, ...WHITE_LIST]
    return checkRouteExistsInList(routeName, serverMenuConfig)
  }

  async process(context: GuardContext): Promise<GuardResult> {
    const { to, permission } = context
    const routeExists = await this.checkRouteExists(to.name, context)
    const permissionsAllow = permission.accessRouter(to)

    if (routeExists && permissionsAllow) {
      return { shouldProceed: true }
    }

    if (!routeExists) {
      return {
        shouldProceed: false,
        redirectTo: {
          name: 'notFound',
          query: {
            type: ErrorType.ROUTE_NOT_FOUND,
            message: `Route ${String(to.name)} does not exist`,
          },
        },
      }
    }

    return {
      shouldProceed: false,
      redirectTo: {
        name: 'error_403',
        query: {
          type: ErrorType.NOT_AUTHORIZED,
          message: 'You do not have permission to access this route',
        },
      },
    }
  }
}
