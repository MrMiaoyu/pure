<template>
  <a-menu mode="horizontal" :selected-keys="selectedKey" @menu-item-click="handleMenuClick">
    <template v-for="item in menuTree" :key="item.name">
      <MenuItem :item="item" @menu-click="handleMenuClick" />
    </template>
  </a-menu>
</template>

<script lang="tsx">
import { defineComponent, h, compile, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import type { RouteMeta } from 'vue-router'
import { RouteRecordRaw, useRoute, useRouter } from 'vue-router'
import { openWindow, regexUrl } from '@/utils'
import { listenerRouteChange } from '@/utils/route-listener'
import useMenuTree from '../menu/use-menu-tree'

// 递归渲染菜单项组件
const MenuItem = defineComponent({
  name: 'MenuItem',
  props: {
    item: {
      type: Object as () => RouteRecordRaw,
      required: true,
    },
  },
  emits: ['menu-click'],
  setup(props, { emit }) {
    const { t } = useI18n()

    const getIcon = (item: RouteRecordRaw) => {
      if (item?.meta?.icon) {
        return () => h(compile(`<${item.meta.icon}/>`))
      }
      return null
    }

    const hasVisibleChildren = (item: RouteRecordRaw): boolean => {
      if (!item.children || item.children.length === 0) return false
      return item.children.some((child) => !child.meta?.hideInMenu)
    }

    const renderSubMenu = (item: RouteRecordRaw) => {
      const icon = getIcon(item)
      const title = () => h('span', {}, t(item.meta?.locale || ''))

      return (
        <a-sub-menu key={item.name} v-slots={{ icon, title }} trigger='hover'>
          {item.children
            ?.filter((child) => !child.meta?.hideInMenu)
            .map((child) => (
              <MenuItem item={child} onMenu-click={(key: string) => emit('menu-click', key)} />
            ))}
        </a-sub-menu>
      )
    }

    const renderMenuItem = (item: RouteRecordRaw) => {
      const icon = getIcon(item)
      return (
        <a-menu-item key={item.name} v-slots={{ icon }}>
          {t(item.meta?.locale || '')}
        </a-menu-item>
      )
    }

    return () => {
      const { item } = props
      if (hasVisibleChildren(item)) {
        return renderSubMenu(item)
      }
      return renderMenuItem(item)
    }
  },
})

export default defineComponent({
  name: 'TopMenu',
  components: { MenuItem },
  setup() {
    const { t } = useI18n()
    const router = useRouter()
    const route = useRoute()
    const { menuTree } = useMenuTree()

    const selectedKey = ref<string[]>([])

    const goto = (item: RouteRecordRaw) => {
      if (regexUrl.test(item.path)) {
        openWindow(item.path)
        selectedKey.value = [item.name as string]
        return
      }
      const { hideInMenu, activeMenu } = item.meta as RouteMeta
      if (route.name === item.name && !hideInMenu && !activeMenu) {
        selectedKey.value = [item.name as string]
        return
      }
      router.push({
        name: item.name,
      })
    }

    const findItem = (items: RouteRecordRaw[], targetKey: string): RouteRecordRaw | null => {
      let result: RouteRecordRaw | null = null
      items.some((item) => {
        if (item.name === targetKey) {
          result = item
          return true
        }
        if (item.children) {
          const found = findItem(item.children, targetKey)
          if (found) {
            result = found
            return true
          }
        }
        return false
      })
      return result
    }

    const handleMenuClick = (key: string) => {
      const item = findItem(menuTree.value as RouteRecordRaw[], key)
      if (item) {
        goto(item)
      }
    }

    const findMenuOpenKeys = (target: string) => {
      const result: string[] = []
      let isFind = false
      const backtrack = (item: RouteRecordRaw, keys: string[]) => {
        if (item.name === target) {
          isFind = true
          result.push(...keys)
          return
        }
        if (item.children?.length) {
          item.children.forEach((el) => {
            backtrack(el, [...keys, el.name as string])
          })
        }
      }
      menuTree.value.forEach((el: RouteRecordRaw) => {
        if (isFind) return
        backtrack(el, [el.name as string])
      })
      return result
    }

    listenerRouteChange((newRoute) => {
      const { requiresAuth, activeMenu, hideInMenu } = newRoute.meta
      if (requiresAuth && (!hideInMenu || activeMenu)) {
        const menuOpenKeys = findMenuOpenKeys((activeMenu || newRoute.name) as string)
        selectedKey.value = [activeMenu || menuOpenKeys[menuOpenKeys.length - 1]]
      }
    }, true)

    return {
      menuTree,
      selectedKey,
      handleMenuClick,
      t,
    }
  },
})
</script>

<style scoped lang="less">
:deep(.arco-menu-horizontal) {
  background: transparent;

  .arco-menu-item,
  .arco-menu-inline-header {
    color: var(--color-text-1);

    &:hover {
      color: rgb(var(--primary-6));
      background: transparent;
    }
  }

  .arco-menu-selected {
    color: rgb(var(--primary-6));
    background: transparent;
    font-weight: 500;
  }

  .arco-menu-icon {
    margin-right: 4px;
  }
}

:deep(.arco-menu-pop) {
  .arco-menu-item {
    color: var(--color-text-1);

    &:hover {
      color: rgb(var(--primary-6));
      background: var(--color-fill-2);
    }
  }

  .arco-menu-selected {
    color: rgb(var(--primary-6));
    background: transparent;
  }
}
</style>
