import type { GuardContext, GuardResult, MenuProcessingStrategy, RouteProcessor } from './types'

export class RouteProcessorPipeline implements RouteProcessor {
  private strategies: Map<string, MenuProcessingStrategy> = new Map()

  addStrategy(name: string, strategy: MenuProcessingStrategy): void {
    this.strategies.set(name, strategy)
  }

  async process(context: GuardContext, useServerMenu: boolean): Promise<GuardResult> {
    const strategyName = useServerMenu ? 'server' : 'static'
    const strategy = this.strategies.get(strategyName)

    if (!strategy) {
      throw new Error(`Strategy ${strategyName} not found`)
    }

    return strategy.process(context)
  }

  checkRouteExists(routeName: string | symbol | undefined, context: GuardContext, useServerMenu: boolean): Promise<boolean> {
    const strategyName = useServerMenu ? 'server' : 'static'
    const strategy = this.strategies.get(strategyName)

    if (!strategy) {
      return Promise.resolve(false)
    }

    return strategy.checkRouteExists(routeName, context)
  }
}

export function checkRouteExistsInList(routeName: string | symbol | undefined, menuList: any[]): boolean {
  const flattenMenus = [...menuList]

  while (flattenMenus.length) {
    const element = flattenMenus.shift()
    if (element?.name === routeName) {
      return true
    }
    if (element?.children) {
      flattenMenus.push(...element.children)
    }
  }

  return false
}
