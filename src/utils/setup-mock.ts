import debug from './env'

export interface MockResponse<T = unknown> {
  data: T
  status: string
  msg: string
  code: number
}

export default ({ mock, setup }: { mock?: boolean; setup: () => void }) => {
  if (mock !== false && debug) setup()
}

export const successResponseWrap = <T>(data: T): MockResponse<T> => {
  return {
    data,
    status: 'ok',
    msg: '请求成功',
    code: 20000,
  }
}

export const failResponseWrap = <T>(data: T, msg: string, code = 50000): MockResponse<T> => {
  return {
    data,
    status: 'fail',
    msg,
    code,
  }
}
