import type { RouteLocationNormalized } from 'vue-router'

// 权限守卫上下文
export interface PermissionContext {
  to: RouteLocationNormalized
  from: RouteLocationNormalized
  userRole: string
  permissionsAllow: boolean
}

// 路由验证结果
export interface RouteValidationResult {
  valid: boolean
  redirect?: { name: string }
}

// 菜单处理策略接口
export interface MenuStrategy {
  process(ctx: PermissionContext): Promise<RouteValidationResult>
}

// 错误类型枚举
export enum GuardErrorType {
  AUTHENTICATION = 'AUTHENTICATION',
  AUTHORIZATION = 'AUTHORIZATION',
  NETWORK = 'NETWORK',
  SERVER_MENU_LOAD = 'SERVER_MENU_LOAD',
  UNKNOWN = 'UNKNOWN',
}

// 错误处理结果
export interface ErrorHandlerResult {
  redirect?: { name: string; query?: Record<string, unknown> }
  shouldContinue: boolean
}

// 错误处理器接口
export interface GuardErrorHandler {
  handle(error: Error, ctx: PermissionContext, type: GuardErrorType): ErrorHandlerResult
}

// 路由处理器
export type RouteProcessor = (ctx: PermissionContext) => Promise<RouteValidationResult>
