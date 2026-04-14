import { WHITE_LIST } from '@/router/constants'
import { RouteProcessor, RouteProcessorContext, RouteProcessorResult } from '../types'

const whiteListProcessor: RouteProcessor = {
  name: 'WhiteListProcessor',

  canHandle(context: RouteProcessorContext): boolean {
    return WHITE_LIST.some((el) => el.name === context.to.name)
  },

  async process(): Promise<RouteProcessorResult> {
    return { canProceed: true }
  },
}

export default whiteListProcessor
