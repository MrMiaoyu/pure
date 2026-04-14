/// <reference types="vite/client" />

declare module '*.vue' {
  import type { DefineComponent } from 'vue'

  const component: DefineComponent<object, object, unknown>
  export default component
}

declare module '*.png' {
  const value: string
  export default value
}

declare module '*.jpg' {
  const value: string
  export default value
}

declare module '*.jpeg' {
  const value: string
  export default value
}

declare module '*.gif' {
  const value: string
  export default value
}

declare module '*.svg' {
  const value: string
  export default value
}

declare module '*.less' {
  const value: void
  export default value
}

declare module '*.css' {
  const value: void
  export default value
}

declare module '@arco-design/web-vue/es/form' {
  export * from '@arco-design/web-vue'
}

declare module '@arco-design/web-vue/es/table/interface' {
  export * from '@arco-design/web-vue'
}

declare module '@arco-design/web-vue/es/select/interface' {
  export * from '@arco-design/web-vue'
}
