import type { DescData } from '@arco-design/web-vue/es/descriptions/interface'
import axios, { AxiosResponse } from 'axios'
import qs from 'query-string'
import { HttpResponse } from './interceptor'

export interface PolicyRecord {
  id: string
  number: number
  name: string
  contentType: 'img' | 'horizontalVideo' | 'verticalVideo'
  filterType: 'artificial' | 'rules'
  count: number
  status: 'online' | 'offline'
  createdTime: string
}

export interface PolicyParams extends Partial<PolicyRecord> {
  current: number
  pageSize: number
}

export interface PolicyListRes {
  list: PolicyRecord[]
  total: number
}

export function queryPolicyList(params: PolicyParams): Promise<AxiosResponse<HttpResponse<PolicyListRes>>> {
  return axios.get<HttpResponse<PolicyListRes>>('/api/list/policy', {
    params,
    paramsSerializer: (obj) => {
      return qs.stringify(obj)
    },
  })
}

export interface ServiceRecord {
  id: number
  title: string
  description: string
  name?: string
  actionType?: string
  icon?: string
  data?: DescData[]
  enable?: boolean
  expires?: boolean
}

export type InspectionListRes = ServiceRecord[]
export type TheServiceListRes = ServiceRecord[]
export type RulesPresetListRes = ServiceRecord[]

export function queryInspectionList(): Promise<AxiosResponse<HttpResponse<InspectionListRes>>> {
  return axios.get<HttpResponse<InspectionListRes>>('/api/list/quality-inspection')
}

export function queryTheServiceList(): Promise<AxiosResponse<HttpResponse<TheServiceListRes>>> {
  return axios.get<HttpResponse<TheServiceListRes>>('/api/list/the-service')
}

export function queryRulesPresetList(): Promise<AxiosResponse<HttpResponse<RulesPresetListRes>>> {
  return axios.get<HttpResponse<RulesPresetListRes>>('/api/list/rules-preset')
}
