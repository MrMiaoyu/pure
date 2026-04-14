import { ComponentOptions, defineComponent } from 'vue'
import type { NavigationGuard, RouteMeta, RouteRecordName } from 'vue-router'

export type ComponentType<T = unknown> = 
  | ReturnType<typeof defineComponent> 
  | ComponentOptions 
  | (() => Promise<typeof import('*.vue')>) 
  | (() => Promise<T>)

export interface AppRouteRecordRaw {
  path: string
  name?: RouteRecordName
  meta?: RouteMeta
  redirect?: string
  component: ComponentType | string
  children?: AppRouteRecordRaw[]
  alias?: string | string[]
  props?: Record<string, string | number | boolean>
  beforeEnter?: NavigationGuard | NavigationGuard[]
  fullPath?: string
}
