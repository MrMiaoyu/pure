import { setRouteEmitter } from '@/utils/route-listener'
import type { Router } from 'vue-router'
import setupPermissionGuard from './permission'
import setupUserLoginInfoGuard from './userLoginInfo'

/**
 * 路由守卫配置选项
 */
export interface RouteGuardOptions {
  /** 权限守卫选项 */
  permission?: Parameters<typeof setupPermissionGuard>[1]
  /** 用户登录信息守卫选项 */
  userLoginInfo?: Parameters<typeof setupUserLoginInfoGuard>[1]
}

/**
 * 页面路由变化监听
 */
function setupPageGuard(router: Router): void {
  router.beforeEach(async (to) => {
    setRouteEmitter(to)
  })
}

/**
 * 创建路由守卫
 * @param router - Vue Router 实例
 * @param options - 守卫配置选项
 */
export default function createRouteGuard(router: Router, options: RouteGuardOptions = {}): void {
  setupPageGuard(router)
  setupUserLoginInfoGuard(router, options.userLoginInfo)
  setupPermissionGuard(router, options.permission)
}

// 导出子守卫供高级用法
export { setupPermissionGuard, setupUserLoginInfoGuard }
