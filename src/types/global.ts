export type AnyObject<T = unknown> = Record<string, T>

export interface Options<T = unknown> {
  value: T
  label: string
}

export interface NodeOptions<T = unknown> extends Options<T> {
  children?: NodeOptions<T>[]
}

export interface GetParams {
  body: null
  type: string
  url: string
}

export interface PostData {
  body: string
  type: string
  url: string
}

export interface Pagination {
  current: number
  pageSize: number
  total?: number
}

export type TimeRanger = [string, string]

export interface ChartDataItem {
  name: string
  value: number[]
}

export interface GeneralChart {
  xAxis: string[]
  data: ChartDataItem[]
}

export type Nullable<T> = T | null

export type Optional<T> = T | undefined

export type DeepPartial<T> = {
  [P in keyof T]?: T[P] extends object ? DeepPartial<T[P]> : T[P]
}

export type Prettify<T> = {
  [K in keyof T]: T[K]
} & {}

export type ValueOf<T> = T[keyof T]

export type ArrayElement<T extends readonly unknown[]> = T extends readonly (infer Element)[] ? Element : never
