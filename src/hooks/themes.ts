import { ComputedRef, computed } from 'vue'
import { useAppStore } from '@/store'

export interface UseThemesReturn {
  isDark: ComputedRef<boolean>
}

export default function useThemes(): UseThemesReturn {
  const appStore = useAppStore()
  const isDark = computed<boolean>(() => {
    return appStore.theme === 'dark'
  })
  return {
    isDark,
  }
}
