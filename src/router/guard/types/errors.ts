export enum GuardErrorType {
  UNAUTHORIZED = 'UNAUTHORIZED',
  TOKEN_EXPIRED = 'TOKEN_EXPIRED',
  NETWORK_ERROR = 'NETWORK_ERROR',
  MENU_FETCH_FAILED = 'MENU_FETCH_FAILED',
  ROUTE_NOT_FOUND = 'ROUTE_NOT_FOUND',
  PERMISSION_DENIED = 'PERMISSION_DENIED',
  USER_INFO_FETCH_FAILED = 'USER_INFO_FETCH_FAILED',
  UNKNOWN = 'UNKNOWN',
}

export class GuardError extends Error {
  type: GuardErrorType

  originalError?: Error

  constructor(type: GuardErrorType, message: string, originalError?: Error) {
    super(message)
    this.type = type
    this.originalError = originalError
    this.name = 'GuardError'
  }
}

export interface ErrorHandlerResult {
  shouldRedirect: boolean
  redirectTarget?: {
    name: string
    query?: Record<string, any>
  }
  shouldProceed: boolean
}

export type ErrorHandler = (error: GuardError, to: any) => ErrorHandlerResult
