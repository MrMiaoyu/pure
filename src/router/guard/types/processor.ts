import type { RouteLocationNormalized, RouteRecordNormalized } from 'vue-router'

export interface RouteProcessorContext {
  to: RouteLocationNormalized
  from: RouteLocationNormalized
  userStore: any
  appStore: any
  permission: {
    accessRouter: (route: RouteLocationNormalized | RouteRecordNormalized) => boolean
    findFirstPermissionRoute: (routes: any[], role: string) => { name: string } | null
  }
}

export interface RouteProcessorResult {
  canProceed: boolean
  redirectTarget?: {
    name: string
    query?: Record<string, any>
  }
  shouldFetchMenu?: boolean
}

export interface RouteProcessor {
  readonly name: string
  canHandle(context: RouteProcessorContext): boolean
  process(context: RouteProcessorContext): Promise<RouteProcessorResult>
}
