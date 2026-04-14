import { createPinia } from 'pinia'
import useAppStore from './modules/app'
import useTabBarStore from './modules/tab-bar'
import useUserStore from './modules/user'
import { piniaErrorHandlerPlugin } from './plugins/errorHandler'

const pinia = createPinia()

pinia.use(piniaErrorHandlerPlugin)

export { useAppStore, useTabBarStore, useUserStore }
export default pinia
