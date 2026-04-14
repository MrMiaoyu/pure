import axios, { AxiosResponse } from 'axios'
import { HttpResponse } from './interceptor'

export interface MessageRecord {
  id: number
  type: string
  title: string
  subTitle: string
  avatar?: string
  content: string
  time: string
  status: 0 | 1
  messageType?: number
}
export type MessageListType = MessageRecord[]

export function queryMessageList(): Promise<AxiosResponse<HttpResponse<MessageListType>>> {
  return axios.post<HttpResponse<MessageListType>>('/api/message/list')
}

interface MessageStatus {
  ids: number[]
}

export function setMessageStatus(data: MessageStatus): Promise<AxiosResponse<HttpResponse<MessageListType>>> {
  return axios.post<HttpResponse<MessageListType>>('/api/message/read', data)
}

export interface ChatRecord {
  id: number
  username: string
  content: string
  time: string
  isCollect: boolean
}

export function queryChatList(): Promise<AxiosResponse<HttpResponse<ChatRecord[]>>> {
  return axios.post<HttpResponse<ChatRecord[]>>('/api/chat/list')
}
