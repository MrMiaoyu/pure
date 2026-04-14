import axios, { AxiosResponse } from 'axios'
import { HttpResponse } from './interceptor'

export interface BaseInfoModel {
  activityName: string
  channelType: string
  promotionTime: string[]
  promoteLink: string
}
export interface ChannelInfoModel {
  advertisingSource: string
  advertisingMedia: string
  keyword: string[]
  pushNotify: boolean
  advertisingContent: string
}

export type UnitChannelModel = BaseInfoModel & ChannelInfoModel

export interface SubmitChannelFormRes {
  success: boolean
  message?: string
  data?: {
    id: string
    status: string
  }
}

export function submitChannelForm(data: UnitChannelModel): Promise<AxiosResponse<HttpResponse<SubmitChannelFormRes>>> {
  return axios.post<HttpResponse<SubmitChannelFormRes>>('/api/channel-form/submit', { data })
}
