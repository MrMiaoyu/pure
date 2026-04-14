/* eslint-disable no-use-before-define */
import type { RouteLocationNormalized } from 'vue-router'

export enum ErrorType {
  NOT_AUTHENTICATED = 'NOT_AUTHENTICATED',
  NOT_AUTHORIZED = 'NOT_AUTHORIZED',
  ROUTE_NOT_FOUND = 'ROUTE_NOT_FOUND',
  MENU_FETCH_FAILED = 'MENU_FETCH_FAILED',
  USER_INFO_FAILED = 'USER_INFO_FAILED',
  UNKNOWN_ERROR = 'UNKNOWN_ERROR',
}

export interface GuardContext {
  to: RouteLocationNormalized
  from: RouteLocationNormalized
  userStore: any
  appStore: any
  permission: any
}

export interface GuardResult {
  shouldProceed: boolean
  redirectTo?: string | object
}

export interface GuardError {
  type: ErrorType
  message: string
  originalError?: unknown
}

export interface ErrorHandlerStrategy {
  handle(error: GuardError, context: GuardContext): Promise<GuardResult>
}

export interface MenuProcessingStrategy {
  checkRouteExists(routeName: string | symbol | undefined, context: GuardContext): Promise<boolean>
  process(context: GuardContext): Promise<GuardResult>
}

export interface RouteProcessor {
  addStrategy(strategy: MenuProcessingStrategy): void
  process(context: GuardContext, useServerMenu: boolean): Promise<GuardResult>
}
