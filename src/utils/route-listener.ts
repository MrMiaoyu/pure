/**
 * Listening to routes alone would waste rendering performance. Use the publish-subscribe model for distribution management
 * 单独监听路由会浪费渲染性能。使用发布订阅模式去进行分发管理。
 */
import mitt from 'mitt'
import type { RouteLocationNormalized } from 'vue-router'

export type RouteChangeHandler = (route: RouteLocationNormalized) => void

const key = Symbol('ROUTE_CHANGE')

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const emitter = mitt<Record<symbol, RouteLocationNormalized>>()

let latestRoute: RouteLocationNormalized | undefined

export function setRouteEmitter(to: RouteLocationNormalized): void {
  emitter.emit(key, to)
  latestRoute = to
}

export function listenerRouteChange(handler: RouteChangeHandler, immediate = true): void {
  emitter.on(key, handler)
  if (immediate && latestRoute) {
    handler(latestRoute)
  }
}

export function removeRouteListener(): void {
  emitter.off(key)
}
