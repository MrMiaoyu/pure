import { UserState } from '@/store/modules/user/types'
import axios, { AxiosResponse } from 'axios'
import type { RouteRecordNormalized } from 'vue-router'
import { HttpResponse } from './interceptor'

export interface LoginData {
  username: string
  password: string
}

export interface LoginRes {
  token: string
}
export function login(data: LoginData): Promise<AxiosResponse<HttpResponse<LoginRes>>> {
  return axios.post<HttpResponse<LoginRes>>('/api/user/login', data)
}

export function logout(): Promise<AxiosResponse<HttpResponse<LoginRes>>> {
  return axios.post<HttpResponse<LoginRes>>('/api/user/logout')
}

export function getUserInfo(): Promise<AxiosResponse<HttpResponse<UserState>>> {
  return axios.post<HttpResponse<UserState>>('/api/user/info')
}

export function getMenuList(): Promise<AxiosResponse<HttpResponse<RouteRecordNormalized[]>>> {
  return axios.post<HttpResponse<RouteRecordNormalized[]>>('/api/user/menu')
}
