import axios, { AxiosResponse } from 'axios'
import { HttpResponse } from './interceptor'

export interface MyProjectRecord {
  id: number
  name: string
  description: string
  peopleNumber: number
  contributors: {
    name: string
    email: string
    avatar: string
  }[]
}

export type MyProjectListRes = MyProjectRecord[]

export function queryMyProjectList(): Promise<AxiosResponse<HttpResponse<MyProjectListRes>>> {
  return axios.post<HttpResponse<MyProjectListRes>>('/api/user/my-project/list')
}

export interface MyTeamRecord {
  id: number
  avatar: string
  name: string
  peopleNumber: number
}

export type MyTeamListRes = MyTeamRecord[]

export function queryMyTeamList(): Promise<AxiosResponse<HttpResponse<MyTeamListRes>>> {
  return axios.post<HttpResponse<MyTeamListRes>>('/api/user/my-team/list')
}

export interface LatestActivity {
  id: number
  title: string
  description: string
  avatar: string
}
export function queryLatestActivity(): Promise<AxiosResponse<HttpResponse<LatestActivity[]>>> {
  return axios.post<HttpResponse<LatestActivity[]>>('/api/user/latest-activity')
}

export interface SaveUserInfoRes {
  success: boolean
  message?: string
}

export function saveUserInfo(): Promise<AxiosResponse<HttpResponse<SaveUserInfoRes>>> {
  return axios.post<HttpResponse<SaveUserInfoRes>>('/api/user/save-info')
}

export interface BasicInfoModel {
  email: string
  nickname: string
  countryRegion: string
  area: string
  address: string
  profile: string
}

export interface EnterpriseCertificationModel {
  accountType: number
  status: number
  time: string
  legalPerson: string
  certificateType: string
  authenticationNumber: string
  enterpriseName: string
  enterpriseCertificateType: string
  organizationCode: string
}

export type CertificationRecord = Array<{
  certificationType: number
  certificationContent: string
  status: number
  time: string
}>

export interface UnitCertification {
  enterpriseInfo: EnterpriseCertificationModel
  record: CertificationRecord
}

export function queryCertification(): Promise<AxiosResponse<HttpResponse<UnitCertification>>> {
  return axios.post<HttpResponse<UnitCertification>>('/api/user/certification')
}

import { AxiosProgressEvent } from 'axios'

export interface UserUploadRes {
  url: string
  name?: string
  size?: number
}

export function userUploadApi(
  data: FormData,
  config: {
    controller: AbortController
    onUploadProgress?: (progressEvent: AxiosProgressEvent) => void
  }
): Promise<AxiosResponse<HttpResponse<UserUploadRes>>> {
  return axios.post<HttpResponse<UserUploadRes>>('/api/user/upload', data, config)
}
