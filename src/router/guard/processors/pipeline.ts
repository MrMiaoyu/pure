import usePermission from '@/hooks/permission'
import { useAppStore, useUserStore } from '@/store'
import type { RouteLocationNormalized } from 'vue-router'
import { GuardErrorType, RouteProcessor, RouteProcessorContext, RouteProcessorResult } from '../types'

async function findMatchingProcessor(processors: RouteProcessor[], context: RouteProcessorContext): Promise<RouteProcessorResult> {
  const matchingProcessor = processors.find((processor) => processor.canHandle(context))

  if (!matchingProcessor) {
    return { canProceed: true }
  }

  try {
    return await matchingProcessor.process(context)
  } catch (error) {
    if (error instanceof GuardError) {
      throw error
    }
    throw new GuardError(GuardErrorType.UNKNOWN, `Processor ${matchingProcessor.name} failed`, error instanceof Error ? error : undefined)
  }
}

function createRouteContext(to: RouteLocationNormalized, from: RouteLocationNormalized): RouteProcessorContext {
  return {
    to,
    from,
    userStore: useUserStore(),
    appStore: useAppStore(),
    permission: usePermission(),
  }
}

class RouteProcessorPipeline {
  private processors: RouteProcessor[] = []

  register(processor: RouteProcessor): this {
    this.processors.push(processor)
    return this
  }

  registerAll(processors: RouteProcessor[]): this {
    processors.forEach((p) => this.register(p))
    return this
  }

  async process(to: RouteLocationNormalized, from: RouteLocationNormalized): Promise<RouteProcessorResult> {
    const context = createRouteContext(to, from)
    return findMatchingProcessor(this.processors, context)
  }
}

export default RouteProcessorPipeline
