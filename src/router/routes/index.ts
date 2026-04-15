import type { RouteRecordNormalized } from 'vue-router'

interface RouteModule {
  default: RouteRecordNormalized | RouteRecordNormalized[]
}

const modules: Record<string, RouteModule> = import.meta.glob('./modules/*.ts', { eager: true })
const externalModules: Record<string, RouteModule> = import.meta.glob('./externalModules/*.ts', {
  eager: true,
})

function formatModules(_modules: Record<string, RouteModule>, result: RouteRecordNormalized[]) {
  Object.keys(_modules).forEach((key) => {
    const defaultModule = _modules[key].default
    if (!defaultModule) return
    const moduleList = Array.isArray(defaultModule) ? [...defaultModule] : [defaultModule]
    result.push(...moduleList)
  })
  return result
}

export const appRoutes: RouteRecordNormalized[] = formatModules(modules, [])

export const appExternalRoutes: RouteRecordNormalized[] = formatModules(externalModules, [])
