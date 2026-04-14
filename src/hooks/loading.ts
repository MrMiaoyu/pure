import { Ref, ref } from 'vue'

export interface UseLoadingReturn {
  loading: Ref<boolean>
  setLoading: (value: boolean) => void
  toggle: () => void
}

export default function useLoading(initValue = false): UseLoadingReturn {
  const loading = ref<boolean>(initValue)
  const setLoading = (value: boolean): void => {
    loading.value = value
  }
  const toggle = (): void => {
    loading.value = !loading.value
  }
  return {
    loading,
    setLoading,
    toggle,
  }
}
