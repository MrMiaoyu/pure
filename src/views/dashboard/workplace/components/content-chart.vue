<template>
  <a-spin :loading="loading" style="width: 100%">
    <a-card
      class="general-card"
      :header-style="{ paddingBottom: 0 }"
      :body-style="{
        paddingTop: '20px',
      }"
      :title="$t('workplace.contentData')"
    >
      <template #extra>
        <a-link>{{ $t('workplace.viewMore') }}</a-link>
      </template>
      <Chart v-if="chartOption" height="289px" :option="chartOption" />
    </a-card>
  </a-spin>
</template>

<script lang="ts" setup>
import { ref, computed } from 'vue'
import { graphic } from 'echarts'
import useLoading from '@/hooks/loading'
import { queryContentData, ContentDataRecord } from '@/api/dashboard'
import { ToolTipFormatterParams } from '@/types/echarts'

const { loading, setLoading } = useLoading(true)
const xAxis = ref<string[]>([])
const chartsData = ref<number[]>([])

const chartOption = computed(() => {
  if (xAxis.value.length === 0) return null
  return {
    grid: {
      left: '2.6%',
      right: '0',
      top: '10',
      bottom: '30',
    },
    xAxis: {
      type: 'category',
      offset: 2,
      data: xAxis.value,
      boundaryGap: false,
      axisLabel: {
        color: '#4E5969',
        formatter(value: string, idx: number) {
          if (idx === 0) return ''
          if (idx === xAxis.value.length - 1) return ''
          return `${value}`
        },
      },
      axisLine: {
        show: false,
      },
      axisTick: {
        show: false,
      },
      splitLine: {
        show: true,
        interval: (idx: number) => {
          if (idx === 0) return false
          if (idx === xAxis.value.length - 1) return false
          return true
        },
        lineStyle: {
          color: '#E5E8EF',
        },
      },
      axisPointer: {
        show: true,
        lineStyle: {
          color: '#23ADFF',
          width: 2,
        },
      },
    },
    yAxis: {
      type: 'value',
      axisLine: {
        show: false,
      },
      axisLabel: {
        formatter(value: string | number, idx: number) {
          if (idx === 0) return String(value)
          return `${value}k`
        },
      },
      splitLine: {
        show: true,
        lineStyle: {
          type: 'dashed',
          color: '#E5E8EF',
        },
      },
    },
    tooltip: {
      trigger: 'axis',
      formatter(params: ToolTipFormatterParams[]) {
        const [firstElement] = params
        return `<div>
            <p class="tooltip-title">${firstElement.axisValueLabel}</p>
            <div class="content-panel"><span>总内容量</span><span class="tooltip-value">${(
              Number(firstElement.value) * 10000
            ).toLocaleString()}</span></div>
          </div>`
      },
      className: 'echarts-tooltip-diy',
    },
    graphic: {
      elements: [
        {
          type: 'text',
          left: '2.6%',
          bottom: '8',
          style: {
            text: xAxis.value[0] || '',
            textAlign: 'center',
            fill: '#4E5969',
            fontSize: 12,
          },
        },
        {
          type: 'text',
          right: '0',
          bottom: '8',
          style: {
            text: xAxis.value[xAxis.value.length - 1] || '',
            textAlign: 'center',
            fill: '#4E5969',
            fontSize: 12,
          },
        },
      ],
    },
    series: [
      {
        data: chartsData.value,
        type: 'line',
        smooth: true,
        symbolSize: 12,
        emphasis: {
          focus: 'series',
          itemStyle: {
            borderWidth: 2,
          },
        },
        lineStyle: {
          width: 3,
          color: new graphic.LinearGradient(0, 0, 1, 0, [
            {
              offset: 0,
              color: 'rgba(30, 231, 255, 1)',
            },
            {
              offset: 0.5,
              color: 'rgba(36, 154, 255, 1)',
            },
            {
              offset: 1,
              color: 'rgba(111, 66, 251, 1)',
            },
          ]),
        },
        showSymbol: false,
        areaStyle: {
          opacity: 0.8,
          color: new graphic.LinearGradient(0, 0, 0, 1, [
            {
              offset: 0,
              color: 'rgba(17, 126, 255, 0.16)',
            },
            {
              offset: 1,
              color: 'rgba(17, 128, 255, 0)',
            },
          ]),
        },
      },
    ],
  }
})

const fetchData = async () => {
  setLoading(true)
  try {
    const { data: chartData } = await queryContentData()
    const xAxisData: string[] = []
    const yAxisData: number[] = []
    chartData.forEach((el: ContentDataRecord) => {
      xAxisData.push(el.x)
      yAxisData.push(el.y)
    })
    xAxis.value = xAxisData
    chartsData.value = yAxisData
  } catch (err) {
    // you can report use errorHandler or other
  } finally {
    setLoading(false)
  }
}
fetchData()
</script>

<style scoped lang="less"></style>
