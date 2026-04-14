import { CallbackDataParams } from 'echarts/types/dist/shared'

export interface ToolTipFormatterParams extends CallbackDataParams {
  axisDim: string
  axisIndex: number
  axisType: string
  axisId: string
  axisValue: string
  axisValueLabel: string
}

export interface ChartDataItem {
  value: number
  itemStyle?: {
    color?: string
    borderRadius?: number
  }
}

export interface EChartsData<T = ChartDataItem> {
  xAxis: string[]
  yAxis?: number[]
  data: T[]
  name?: string
}
