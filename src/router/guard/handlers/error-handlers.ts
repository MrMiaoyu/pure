import { NOT_FOUND } from '@/router/constants'
import { ErrorHandler, ErrorHandlerResult, GuardError, GuardErrorType } from '../types'

const createRedirectResult = (name: string, query?: Record<string, any>): ErrorHandlerResult => ({
  shouldRedirect: true,
  redirectTarget: { name, query },
  shouldProceed: false,
})

const createProceedResult = (): ErrorHandlerResult => ({
  shouldRedirect: false,
  shouldProceed: true,
})

const createDenyResult = (): ErrorHandlerResult => ({
  shouldRedirect: false,
  shouldProceed: false,
})

export const unauthorizedHandler: ErrorHandler = (error, to) => {
  return createRedirectResult('login', {
    redirect: to.name as string,
    ...to.query,
  })
}

export const tokenExpiredHandler: ErrorHandler = (error, to) => {
  return createRedirectResult('login', {
    redirect: to.name as string,
    ...to.query,
  })
}

export const networkErrorHandler: ErrorHandler = (error, to) => {
  console.error('Network error in route guard:', error.message)
  return createRedirectResult('login', {
    redirect: to.name as string,
    ...to.query,
  })
}

export const menuFetchFailedHandler: ErrorHandler = (error, to) => {
  console.error('Failed to fetch menu:', error.message)
  return createRedirectResult(NOT_FOUND.name as string)
}

export const routeNotFoundHandler: ErrorHandler = (error, to) => {
  return createRedirectResult(NOT_FOUND.name as string)
}

export const permissionDeniedHandler: ErrorHandler = (error, to) => {
  return createRedirectResult(NOT_FOUND.name as string)
}

export const userInfoFetchFailedHandler: ErrorHandler = (error, to) => {
  return createRedirectResult('login', {
    redirect: to.name as string,
    ...to.query,
  })
}

export const unknownErrorHandler: ErrorHandler = (error, to) => {
  console.error('Unknown error in route guard:', error)
  return createRedirectResult(NOT_FOUND.name as string)
}

const errorHandlerMap = new Map<GuardErrorType, ErrorHandler>([
  [GuardErrorType.UNAUTHORIZED, unauthorizedHandler],
  [GuardErrorType.TOKEN_EXPIRED, tokenExpiredHandler],
  [GuardErrorType.NETWORK_ERROR, networkErrorHandler],
  [GuardErrorType.MENU_FETCH_FAILED, menuFetchFailedHandler],
  [GuardErrorType.ROUTE_NOT_FOUND, routeNotFoundHandler],
  [GuardErrorType.PERMISSION_DENIED, permissionDeniedHandler],
  [GuardErrorType.USER_INFO_FETCH_FAILED, userInfoFetchFailedHandler],
  [GuardErrorType.UNKNOWN, unknownErrorHandler],
])

export function handleGuardError(error: GuardError, to: any): ErrorHandlerResult {
  const handler = errorHandlerMap.get(error.type) || unknownErrorHandler
  return handler(error, to)
}

export function registerErrorHandler(type: GuardErrorType, handler: ErrorHandler): void {
  errorHandlerMap.set(type, handler)
}
