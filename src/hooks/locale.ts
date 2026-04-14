import { Message } from '@arco-design/web-vue'
import { ComputedRef, computed } from 'vue'
import { useI18n } from 'vue-i18n'

export type LocaleType = 'zh-CN' | 'en-US'

export interface UseLocaleReturn {
  currentLocale: ComputedRef<string>
  changeLocale: (value: string) => void
}

export default function useLocale(): UseLocaleReturn {
  const i18 = useI18n()
  const currentLocale = computed<string>(() => {
    return i18.locale.value
  })
  const changeLocale = (value: string): void => {
    if (i18.locale.value === value) {
      return
    }
    i18.locale.value = value
    localStorage.setItem('arco-locale', value)
    Message.success(i18.t('navbar.action.locale'))
  }
  return {
    currentLocale,
    changeLocale,
  }
}
