import type { RouteRecordNormalized } from 'vue-router'

export type ThemeType = 'dark' | 'light'
export type DeviceType = 'mobile' | 'desktop'

export interface AppState {
  theme: ThemeType
  colorWeak: boolean
  navbar: boolean
  menu: boolean
  topMenu: boolean
  hideMenu: boolean
  menuCollapse: boolean
  footer: boolean
  themeColor: string
  menuWidth: number
  globalSettings: boolean
  device: DeviceType
  tabBar: boolean
  menuFromServer: boolean
  serverMenu: RouteRecordNormalized[]
  [key: string]: unknown
}
