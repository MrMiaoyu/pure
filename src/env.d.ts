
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

interface ImportMetaEnv {
  readonly VITE_API_BASE_URL: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
  glob<T = unknown>(pattern: string, options?: { eager?: boolean }): Record<string, T>
}
