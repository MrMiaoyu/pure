import { useAppStore } from '@/store'
import { EChartsOption } from 'echarts'
import { ComputedRef, computed } from 'vue'

// for code hints
// import { SeriesOption } from 'echarts';
// Because there are so many configuration items, this provides a relatively convenient code hint.
// When using vue, pay attention to the reactive issues. It is necessary to ensure that corresponding functions can be triggered, TypeScript does not report errors, and code writing is convenient.
export type ChartOptionFn = (isDark: boolean) => EChartsOption

export interface UseChartOptionReturn {
  chartOption: ComputedRef<EChartsOption>
}

export default function useChartOption(sourceOption: ChartOptionFn): UseChartOptionReturn {
  const appStore = useAppStore()
  const isDark = computed<boolean>(() => {
    return appStore.theme === 'dark'
  })
  // echarts support https://echarts.apache.org/zh/theme-builder.html
  // It's not used here
  // TODO echarts themes
  const chartOption = computed<EChartsOption>(() => {
    return sourceOption(isDark.value)
  })
  return {
    chartOption,
  }
}
