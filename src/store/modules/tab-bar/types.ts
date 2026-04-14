export interface TagProps {
  title: string
  name: string
  fullPath: string
  query?: Record<string, string | (string | null)[] | null | undefined>
  ignoreCache?: boolean
}

export interface TabBarState {
  tagList: TagProps[]
  cacheTabList: Set<string>
}
