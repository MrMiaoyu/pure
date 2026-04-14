import { App, ComponentPublicInstance } from 'vue'
import axios from 'axios'

export interface ErrorReportData {
  err: unknown
  instance: ComponentPublicInstance | null
  info: string
  location?: string
  message?: string
  stack?: string
}

export default function handleError(Vue: App, baseUrl: string) {
  if (!baseUrl) {
    return
  }
  Vue.config.errorHandler = (err: unknown, instance: ComponentPublicInstance | null, info: string) => {
    const errorData: ErrorReportData = {
      err,
      instance,
      info,
      location: window.location.href,
    }
    if (err instanceof Error) {
      errorData.message = err.message
      errorData.stack = err.stack
    }
    // send error info
    axios.post(`${baseUrl}/report-error`, errorData)
  }
}
