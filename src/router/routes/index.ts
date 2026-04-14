import type { RouteRecordNormalized, RouteRecordRaw } from 'vue-router'

interface RouteModule {
  default: RouteRecordRaw | RouteRecordRaw[]
}

const modules = import.meta.glob<RouteModule>('./modules/*.ts', { eager: true })
const externalModules = import.meta.glob<RouteModule>('./externalModules/*.ts', {
  eager: true,
})

function formatModules(
  _modules: Record<string, RouteModule>,
  result: RouteRecordNormalized[]
): RouteRecordNormalized[] {
  Object.keys(_modules).forEach((key) => {
    const defaultModule = _modules[key].default
    if (!defaultModule) return
    const moduleList = Array.isArray(defaultModule)
      ? [...(defaultModule as RouteRecordRaw[])]
      : [defaultModule as RouteRecordRaw]
    result.push(...(moduleList as unknown as RouteRecordNormalized[]))
  })
  return result
}

export const appRoutes: RouteRecordNormalized[] = formatModules(modules, [])

export const appExternalRoutes: RouteRecordNormalized[] = formatModules(externalModules, [])
