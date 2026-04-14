import type { TableData } from '@arco-design/web-vue/es/table/interface'
import axios, { AxiosResponse } from 'axios'
import { HttpResponse } from './interceptor'

export interface ContentDataRecord {
  x: string
  y: number
}

export function queryContentData(): Promise<AxiosResponse<HttpResponse<ContentDataRecord[]>>> {
  return axios.get<HttpResponse<ContentDataRecord[]>>('/api/content-data')
}

export interface PopularRecord {
  key: number
  clickNumber: string
  title: string
  increases: number
}

export function queryPopularList(params: { type: string }): Promise<AxiosResponse<HttpResponse<TableData[]>>> {
  return axios.get<HttpResponse<TableData[]>>('/api/popular/list', { params })
}
