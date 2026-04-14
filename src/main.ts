import '@/api/interceptor'
import '@/assets/style/global.less'
import globalComponents from '@/components'
import ArcoVue, { Message } from '@arco-design/web-vue'
import ArcoVueIcon from '@arco-design/web-vue/es/icon'
import { createApp } from 'vue'
import App from './App.vue'
import directive from './directive'
import i18n from './locale'
import './mock'
import router from './router'
import store from './store'
import { addErrorHandler, type StoreError } from './store/plugins/errorHandler'

const app = createApp(App)

app.use(ArcoVue, {})
app.use(ArcoVueIcon)

app.use(router)
app.use(store)

addErrorHandler(({ storeId, action, error }: StoreError) => {
  // eslint-disable-next-line no-console
  console.error(`[Store Error] ${storeId}/${action}:`, error)
  Message.error(`操作失败: ${error instanceof Error ? error.message : '未知错误'}`)
})

app.use(i18n)
app.use(globalComponents)
app.use(directive)

app.mount('#app')
