import { setRouteEmitter } from '@/utils/route-listener'
import type { Router } from 'vue-router'
import setupPermissionGuard from './permission'

function setupPageGuard(router: Router): void {
  router.beforeEach(async (to) => {
    setRouteEmitter(to)
  })
}

export default function createRouteGuard(router: Router): void {
  setupPageGuard(router)
  setupPermissionGuard(router)
}
