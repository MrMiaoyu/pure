import usePermission from '@/hooks/permission'
import appClientMenus from '@/router/app-menus'
import { useAppStore } from '@/store'
import { cloneDeep } from 'lodash'
import { computed } from 'vue'
import { RouteRecordNormalized, RouteRecordRaw } from 'vue-router'

export default function useMenuTree() {
  const permission = usePermission()
  const appStore = useAppStore()
  const appRoute = computed(() => {
    if (appStore.menuFromServer) {
      return appStore.appAsyncMenus
    }
    return appClientMenus
  })
  const menuTree = computed(() => {
    const copyRouter = cloneDeep(appRoute.value) as RouteRecordNormalized[]
    copyRouter.sort((a: RouteRecordNormalized, b: RouteRecordNormalized) => {
      return (a.meta.order || 0) - (b.meta.order || 0)
    })
    function travel(_routes: RouteRecordRaw[], layer: number): RouteRecordRaw[] {
      if (!_routes) return []

      const collector: (RouteRecordRaw | null)[] = _routes.map((element) => {
        if (!permission.accessRouter(element)) {
          return null
        }

        if (element.meta?.hideChildrenInMenu || !element.children) {
          element.children = []
          return element
        }

        element.children = element.children.filter((x) => x.meta?.hideInMenu !== true)

        const subItem = travel(element.children, layer + 1)

        if (subItem.length) {
          element.children = subItem
          return element
        }

        if (layer > 1) {
          element.children = subItem
          return element
        }

        if (element.meta?.hideInMenu === false) {
          return element
        }

        return null
      })
      return collector.filter(Boolean) as RouteRecordRaw[]
    }
    return travel(copyRouter, 0)
  })

  return {
    menuTree,
  }
}
