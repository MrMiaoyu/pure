/* eslint-disable max-classes-per-file, class-methods-use-this, no-console */
import NProgress from 'nprogress'
import type { LocationQueryRaw } from 'vue-router'
import type { ErrorHandlerStrategy, GuardContext, GuardError, GuardResult } from './types'
import { ErrorType } from './types'

class NotAuthenticatedHandler implements ErrorHandlerStrategy {
  async handle(error: GuardError, context: GuardContext): Promise<GuardResult> {
    const { to } = context
    return {
      shouldProceed: false,
      redirectTo: {
        name: 'login',
        query: {
          redirect: to.name,
          ...to.query,
        } as LocationQueryRaw,
      },
    }
  }
}

class NotAuthorizedHandler implements ErrorHandlerStrategy {
  async handle(error: GuardError, context: GuardContext): Promise<GuardResult> {
    console.warn('Authorization failed:', error.message)
    return {
      shouldProceed: false,
      redirectTo: { name: 'error_403' },
    }
  }
}

class RouteNotFoundHandler implements ErrorHandlerStrategy {
  async handle(error: GuardError, context: GuardContext): Promise<GuardResult> {
    console.warn('Route not found:', error.message)
    return {
      shouldProceed: false,
      redirectTo: { name: 'notFound' },
    }
  }
}

class MenuFetchFailedHandler implements ErrorHandlerStrategy {
  async handle(error: GuardError, context: GuardContext): Promise<GuardResult> {
    const { appStore } = context
    console.error('Failed to fetch menu configuration:', error.message, error.originalError)

    appStore.clearServerMenu()

    return {
      shouldProceed: false,
      redirectTo: {
        name: 'error_500',
        query: {
          message: 'Failed to load menu configuration. Please try again later.',
        },
      },
    }
  }
}

class UserInfoFailedHandler implements ErrorHandlerStrategy {
  async handle(error: GuardError, context: GuardContext): Promise<GuardResult> {
    const { userStore, to } = context
    console.error('Failed to fetch user info:', error.message, error.originalError)

    await userStore.logout()

    return {
      shouldProceed: false,
      redirectTo: {
        name: 'login',
        query: {
          redirect: to.name,
          ...to.query,
        } as LocationQueryRaw,
      },
    }
  }
}

class UnknownErrorHandler implements ErrorHandlerStrategy {
  async handle(error: GuardError, context: GuardContext): Promise<GuardResult> {
    console.error('Unknown guard error:', error.message, error.originalError)
    return {
      shouldProceed: false,
      redirectTo: { name: 'error_500' },
    }
  }
}

export class ErrorHandlerPipeline {
  private handlers: Map<ErrorType, ErrorHandlerStrategy> = new Map()

  constructor() {
    this.registerDefaultHandlers()
  }

  private registerDefaultHandlers(): void {
    this.handlers.set(ErrorType.NOT_AUTHENTICATED, new NotAuthenticatedHandler())
    this.handlers.set(ErrorType.NOT_AUTHORIZED, new NotAuthorizedHandler())
    this.handlers.set(ErrorType.ROUTE_NOT_FOUND, new RouteNotFoundHandler())
    this.handlers.set(ErrorType.MENU_FETCH_FAILED, new MenuFetchFailedHandler())
    this.handlers.set(ErrorType.USER_INFO_FAILED, new UserInfoFailedHandler())
    this.handlers.set(ErrorType.UNKNOWN_ERROR, new UnknownErrorHandler())
  }

  registerHandler(type: ErrorType, handler: ErrorHandlerStrategy): void {
    this.handlers.set(type, handler)
  }

  async handleError(error: GuardError, context: GuardContext): Promise<GuardResult> {
    NProgress.done()

    const handler = this.handlers.get(error.type) || this.handlers.get(ErrorType.UNKNOWN_ERROR)

    if (!handler) {
      console.error('No handler found for error type:', error.type)
      return {
        shouldProceed: false,
        redirectTo: { name: 'error_500' },
      }
    }

    return handler.handle(error, context)
  }
}

export function createGuardError(type: ErrorType, message: string, originalError?: unknown): GuardError {
  return {
    type,
    message,
    originalError,
  }
}
