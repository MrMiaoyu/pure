import { defineStore } from 'pinia'
import type { RouteRecordNormalized } from 'vue-router'
import defaultSettings from '@/config/settings.json'
import { AppState } from './types'
import { menuHandler, storeErrorHandler } from '../../utils'

const useAppStore = defineStore('app', {
  state: (): AppState => ({ ...defaultSettings }),

  getters: {
    appCurrentSetting(state: AppState): AppState {
      return { ...state }
    },
    appDevice(state: AppState) {
      return state.device
    },
    appAsyncMenus(state: AppState): RouteRecordNormalized[] {
      return state.serverMenu as unknown as RouteRecordNormalized[]
    },
  },

  actions: {
    // Update app settings
    updateSettings(partial: Partial<AppState>) {
      // @ts-ignore-next-line
      this.$patch(partial)
    },

    // Change theme color
    toggleTheme(dark: boolean) {
      if (dark) {
        this.theme = 'dark'
        document.body.setAttribute('arco-theme', 'dark')
      } else {
        this.theme = 'light'
        document.body.removeAttribute('arco-theme')
      }
    },
    toggleDevice(device: string) {
      this.device = device
    },
    toggleMenu(value: boolean) {
      this.hideMenu = value
    },

    /**
     * 获取服务器菜单配置（纯数据获取，无UI反馈）
     * 数据获取与UI反馈分离
     */
    async fetchServerMenuData(): Promise<{
      menus: RouteRecordNormalized[]
      success: boolean
      error?: Error
    }> {
      const result = await menuHandler.fetchServerMenu({
        showNotification: false,
      })

      if (result.success) {
        this.serverMenu = result.menus
      }

      return result
    },

    /**
     * 获取服务器菜单配置（带UI反馈）
     * 适用于需要显示加载状态的场景
     */
    async fetchServerMenuConfig() {
      const result = await menuHandler.fetchServerMenu({
        showNotification: true,
        notificationId: 'menuNotice',
        successMessage: 'success',
        errorMessage: 'error',
        loadingMessage: 'loading',
      })

      if (result.success) {
        this.serverMenu = result.menus
      }

      return result
    },

    /**
     * 获取服务器菜单配置（带自定义回调）
     * 适用于需要自定义处理成功/失败场景的情况
     */
    async fetchServerMenuWithCallbacks({
      onSuccess,
      onError,
      showNotification = true,
    }: {
      onSuccess?: (menus: RouteRecordNormalized[]) => void
      onError?: (error: Error) => void
      showNotification?: boolean
    } = {}) {
      const result = await menuHandler.fetchServerMenu({
        showNotification,
        notificationId: 'menuNotice',
        successMessage: 'success',
        errorMessage: 'error',
        loadingMessage: 'loading',
        onSuccess,
        onError,
      })

      if (result.success) {
        this.serverMenu = result.menus
      }

      return result
    },

    clearServerMenu() {
      this.serverMenu = []
      menuHandler.clearCache()
    },
  },
})

export default useAppStore
