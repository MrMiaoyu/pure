import { defineStore } from 'pinia'
import type { RouteRecordNormalized } from 'vue-router'
import defaultSettings from '@/config/settings.json'
import { menuService } from '@/services/menu-service'
import { handleStoreError } from '@/utils/error-handler'
import { AppState } from './types'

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
    updateSettings(partial: Partial<AppState>) {
      this.$patch(partial as unknown as Partial<AppState>)
    },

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

    async fetchServerMenuConfig(options?: { showNotification?: boolean }) {
      const { showNotification = true } = options || {}

      try {
        const result = showNotification
          ? await menuService.fetchMenusWithNotification()
          : await menuService.fetchMenus()

        if (result.success && result.data) {
          this.serverMenu = result.data
        } else if (result.error) {
          handleStoreError(result.error, { showMessage: !showNotification })
        }
      } catch (error) {
        handleStoreError(error, { showMessage: true })
      }
    },

    clearServerMenu() {
      this.serverMenu = []
    },
  },
})

export default useAppStore
