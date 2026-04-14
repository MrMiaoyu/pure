import axios, { AxiosResponse } from 'axios'
import { GeneralChart } from '@/types/global'
import { HttpResponse } from './interceptor'

export interface ChartDataRecord {
  x: string
  y: number
  name: string
}
export interface DataChainGrowth {
  quota: string
}

export interface DataChainGrowthRes {
  count: number
  growth: number
  chartData: {
    xAxis: string[]
    data: { name: string; value: number[] }
  }
}
export function queryDataChainGrowth(data: DataChainGrowth): Promise<AxiosResponse<HttpResponse<DataChainGrowthRes>>> {
  return axios.post<HttpResponse<DataChainGrowthRes>>('/api/data-chain-growth', data)
}

export interface PopularAuthorRes {
  list: {
    ranking: number
    author: string
    contentCount: number
    clickCount: number
  }[]
}

export function queryPopularAuthor(): Promise<AxiosResponse<HttpResponse<PopularAuthorRes>>> {
  return axios.get<HttpResponse<PopularAuthorRes>>('/api/popular-author/list')
}

export interface ContentPublishRecord {
  x: string[]
  y: number[]
  name: string
}

export function queryContentPublish(): Promise<AxiosResponse<HttpResponse<ContentPublishRecord[]>>> {
  return axios.get<HttpResponse<ContentPublishRecord[]>>('/api/content-publish')
}

export function queryContentPeriodAnalysis(): Promise<AxiosResponse<HttpResponse<GeneralChart>>> {
  return axios.post<HttpResponse<GeneralChart>>('/api/content-period-analysis')
}

export interface PublicOpinionAnalysis {
  quota: string
}
export interface PublicOpinionAnalysisRes {
  count: number
  growth: number
  chartData: ChartDataRecord[]
}
export function queryPublicOpinionAnalysis(data: DataChainGrowth): Promise<AxiosResponse<HttpResponse<PublicOpinionAnalysisRes>>> {
  return axios.post<HttpResponse<PublicOpinionAnalysisRes>>('/api/public-opinion-analysis', data)
}
export interface DataOverviewRes {
  xAxis: string[]
  data: Array<{ name: string; value: number[]; count: number }>
}

export function queryDataOverview(): Promise<AxiosResponse<HttpResponse<DataOverviewRes>>> {
  return axios.post<HttpResponse<DataOverviewRes>>('/api/data-overview')
}
