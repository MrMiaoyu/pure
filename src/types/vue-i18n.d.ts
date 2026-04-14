import type { Composer } from 'vue-i18n'

type I18nGlobalTranslation = Composer['t']

declare module '@vue/runtime-core' {
  interface ComponentCustomProperties {
    $t: I18nGlobalTranslation
  }
}

export {}