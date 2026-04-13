<template>
  <a-menu mode="horizontal" :selected-keys="selectedKey" @menu-item-click="handleMenuClick">
    <template v-for="item in menuTree" :key="item.name">
      <a-menu-item v-if="!item.children || item.children.length === 0" :key="item.name">
        <template #icon>
          <component :is="getIcon(item)" v-if="item.meta?.icon" />
        </template>
        {{ t(item.meta?.locale || '') }}
      </a-menu-item>
      <a-sub-menu v-else :key="item.name" trigger="hover">
        <template #icon>
          <component :is="getIcon(item)" v-if="item.meta?.icon" />
        </template>
        <template #title>
          {{ t(item.meta?.locale || '') }}
        </template>
        <a-menu-item v-for="child in item.children" :key="child.name">
          <template #icon>
            <component :is="getIcon(child)" v-if="child.meta?.icon" />
          </template>
          {{ t(child.meta?.locale || '') }}
        </a-menu-item>
      </a-sub-menu>
    </template>
  </a-menu>
</template>

<script lang="ts" setup>
import { useAppStore } from '@/store'
import { openWindow, regexUrl } from '@/utils'
import { listenerRouteChange } from '@/utils/route-listener'
import { compile, h, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import type { RouteMeta } from 'vue-router'
import { RouteRecordRaw, useRoute, useRouter } from 'vue-router'
import useMenuTree from '../menu/use-menu-tree'

const { t } = useI18n()
const appStore = useAppStore()
const router = useRouter()
const route = useRoute()
const { menuTree } = useMenuTree()

const selectedKey = ref<string[]>([])

const getIcon = (item: RouteRecordRaw) => {
  if (item?.meta?.icon) {
    return () => h(compile(`<${item.meta.icon}/>`))
  }
  return null
}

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
