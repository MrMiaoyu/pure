import debug from './env'

export interface MockResponse<T = unknown> {
  data: T
  status: 'ok' | 'fail'
  msg: string
  code: number
}

export interface MockSetupOptions {
  mock?: boolean
  setup: () => void
}

export default ({ mock, setup }: MockSetupOptions) => {
  if (mock !== false && debug) setup()
}

export const successResponseWrap = <T = unknown>(data: T): MockResponse<T> => {
  return {
    data,
    status: 'ok',
    msg: '请求成功',
    code: 20000,
  }
}

export const failResponseWrap = <T = unknown>(data: T, msg: string, code = 50000): MockResponse<T> => {
  return {
    data,
    status: 'fail',
    msg,
    code,
  }
}
