import { LoginData, getUserInfo, login as userLogin, logout as userLogout } from '@/api/user'
import { executeLogoutCallback, type LogoutContext } from '@/services/logout-service'
import { clearToken, setToken } from '@/utils/auth'
import { handleStoreError } from '@/utils/error-handler'
import { removeRouteListener } from '@/utils/route-listener'
import { defineStore } from 'pinia'
import { UserState } from './types'

const useUserStore = defineStore('user', {
  state: (): UserState => ({
    name: undefined,
    avatar: undefined,
    job: undefined,
    organization: undefined,
    location: undefined,
    email: undefined,
    introduction: undefined,
    personalWebsite: undefined,
    jobName: undefined,
    organizationName: undefined,
    locationName: undefined,
    phone: undefined,
    registrationDate: undefined,
    accountId: undefined,
    certification: undefined,
    role: '',
  }),

  getters: {
    userInfo(state: UserState): UserState {
      return { ...state }
    },
  },

  actions: {
    switchRoles() {
      return new Promise((resolve) => {
        this.role = this.role === 'user' ? 'admin' : 'user'
        resolve(this.role)
      })
    },
    setInfo(partial: Partial<UserState>) {
      this.$patch(partial)
    },

    resetInfo() {
      this.$reset()
    },

    async info() {
      try {
        const res = await getUserInfo()
        this.setInfo(res.data)
      } catch (error) {
        handleStoreError(error, { showMessage: true })
        throw error
      }
    },

    async login(loginForm: LoginData) {
      try {
        const res = await userLogin(loginForm)
        setToken(res.data.token)
      } catch (error) {
        clearToken()
        handleStoreError(error, { showMessage: true })
        throw error
      }
    },

    async logoutCallBack() {
      const { default: useAppStore } = await import('@/store/modules/app')
      const appStore = useAppStore()

      const context: LogoutContext = {
        resetUserInfo: () => this.resetInfo(),
        clearToken: () => clearToken(),
        removeRouteListener: () => removeRouteListener(),
        clearServerMenu: () => appStore.clearServerMenu(),
      }

      await executeLogoutCallback(context)
    },

    async logout() {
      try {
        await userLogout()
      } catch (error) {
        handleStoreError(error, { showMessage: false })
      } finally {
        await this.logoutCallBack()
      }
    },
  },
})

export default useUserStore
