import { useUserStore } from '@/store'
import { RouteLocationNormalized, RouteRecordRaw, RouteRecordName } from 'vue-router'

export interface PermissionRouteResult {
  name: RouteRecordName | undefined
}

export interface UsePermissionReturn {
  accessRouter: (route: RouteLocationNormalized | RouteRecordRaw) => boolean
  findFirstPermissionRoute: (_routers: RouteRecordRaw[], role?: string) => PermissionRouteResult | null
}

export default function usePermission(): UsePermissionReturn {
  const userStore = useUserStore()
  return {
    accessRouter(route: RouteLocationNormalized | RouteRecordRaw): boolean {
      return (
        !route.meta?.requiresAuth || !route.meta?.roles || route.meta?.roles?.includes('*') || route.meta?.roles?.includes(userStore.role)
      )
    },
    findFirstPermissionRoute(_routers: RouteRecordRaw[], role = 'admin'): PermissionRouteResult | null {
      const cloneRouters = [..._routers]
      while (cloneRouters.length) {
        const firstElement = cloneRouters.shift()
        if (
          firstElement?.meta?.roles?.find((el: string) => {
            return el.includes('*') || el.includes(role)
          })
        )
          return { name: firstElement.name }
        if (firstElement?.children) {
          cloneRouters.push(...firstElement.children)
        }
      }
      return null
    },
    // You can add any rules you want
  }
}
