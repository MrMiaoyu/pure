import { Ref, ref } from 'vue'

export interface UseVisibleReturn {
  visible: Ref<boolean>
  setVisible: (value: boolean) => void
  toggle: () => void
}

export default function useVisible(initValue = false): UseVisibleReturn {
  const visible = ref<boolean>(initValue)
  const setVisible = (value: boolean): void => {
    visible.value = value
  }
  const toggle = (): void => {
    visible.value = !visible.value
  }
  return {
    visible,
    setVisible,
    toggle,
  }
}
