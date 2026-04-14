<template>
  <a-spin :loading="loading" style="width: 100%">
    <a-card :bordered="false" :style="cardStyle">
      <div class="content-wrap">
        <div class="content">
          <a-statistic :title="title" :value="renderData.count" :value-from="0" animation show-group-separator />
          <div class="desc">
            <a-typography-text type="secondary" class="label">
              {{ $t('dataAnalysis.card.yesterday') }}
            </a-typography-text>
            <a-typography-text type="danger">
              {{ renderData.growth }}
              <icon-arrow-rise />
            </a-typography-text>
          </div>
        </div>
        <div class="chart">
          <Chart v-if="!loading" :option="currentChartOption" />
        </div>
      </div>
    </a-card>
  </a-spin>
</template>

<script lang="ts" setup>
import { PublicOpinionAnalysis, PublicOpinionAnalysisRes, ChartDataRecord, queryPublicOpinionAnalysis } from '@/api/visualization'
import useLoading from '@/hooks/loading'
import { CSSProperties, PropType, ref, computed } from 'vue'
import type { EChartsOption } from 'echarts'

const barData = ref<{ value: number; itemStyle?: { color: string } }[]>([])
const barChartOption = computed<EChartsOption>(() => {
  return {
    grid: {
      left: 0,
      right: 0,
      top: 10,
      bottom: 0,
    },
    xAxis: {
      type: 'category',
      show: false,
    },
    yAxis: {
      show: false,
    },
    tooltip: {
      show: true,
      trigger: 'axis',
    },
    series: {
      name: 'total',
      data: barData.value,
      type: 'bar',
      barWidth: 7,
      itemStyle: {
        borderRadius: 2,
      },
    },
  }
})

const lineData = ref<number[][]>([[], []])
const lineChartOption = computed<EChartsOption>(() => {
  return {
    grid: {
      left: 0,
      right: 0,
      top: 10,
      bottom: 0,
    },
    xAxis: {
      type: 'category',
      show: false,
    },
    yAxis: {
      show: false,
    },
    tooltip: {
      show: true,
      trigger: 'axis',
    },
    series: [
      {
        name: '2001',
        data: lineData.value[0],
        type: 'line',
        showSymbol: false,
        smooth: true,
        lineStyle: {
          color: '#165DFF',
          width: 3,
        },
      },
      {
        name: '2002',
        data: lineData.value[1],
        type: 'line',
        showSymbol: false,
        smooth: true,
        lineStyle: {
          color: '#6AA1FF',
          width: 3,
          type: 'dashed',
        },
      },
    ],
  }
})

const pieData = ref<{ name: string; value: number }[]>([])
const pieChartOption = computed<EChartsOption>(() => {
  return {
    grid: {
      left: 0,
      right: 0,
      top: 0,
      bottom: 0,
    },
    legend: {
      show: true,
      top: 'center',
      right: '0',
      orient: 'vertical',
      icon: 'circle',
      itemWidth: 6,
      itemHeight: 6,
      textStyle: {
        color: '#4E5969',
      },
    },
    tooltip: {
      show: true,
    },
    series: [
      {
        name: '总计',
        type: 'pie',
        radius: ['50%', '70%'],
        label: {
          show: false,
        },
        data: pieData.value,
      },
    ],
  }
})

const props = defineProps({
  title: {
    type: String,
    default: '',
  },
  quota: {
    type: String,
    default: '',
  },
  chartType: {
    type: String,
    default: '',
  },
  cardStyle: {
    type: Object as PropType<CSSProperties>,
    default: () => {
      return {}
    },
  },
})

const { loading, setLoading } = useLoading(true)
const renderData = ref<PublicOpinionAnalysisRes>({
  count: 0,
  growth: 0,
  chartData: [],
})

const currentChartOption = computed<EChartsOption>(() => {
  if (props.chartType === 'bar') {
    return barChartOption.value
  } else if (props.chartType === 'line') {
    return lineChartOption.value
  } else {
    return pieChartOption.value
  }
})

const fetchData = async (params: PublicOpinionAnalysis) => {
  try {
    const { data } = await queryPublicOpinionAnalysis(params)
    renderData.value = data.data
    const { chartData } = data.data
    if (props.chartType === 'bar') {
      chartData.forEach((el: ChartDataRecord, idx: number) => {
        barData.value.push({
          value: el.y,
          itemStyle: {
            color: idx % 2 ? '#2CAB40' : '#86DF6C',
          },
        })
      })
    } else if (props.chartType === 'line') {
      chartData.forEach((el: ChartDataRecord) => {
        if (el.name === '2021') {
          lineData.value[0].push(el.y)
        } else {
          lineData.value[1].push(el.y)
        }
      })
    } else {
      chartData.forEach((el: ChartDataRecord) => {
        pieData.value.push({
          name: el.name,
          value: el.y,
        })
      })
    }
  } catch (err) {
    // you can report use errorHandler or other
  } finally {
    setLoading(false)
  }
}
fetchData({ quota: props.quota })
</script>

<style scoped lang="less">
:deep(.arco-card) {
  border-radius: 4px;
}
:deep(.arco-card-body) {
  width: 100%;
  height: 134px;
  padding: 0;
}
.content-wrap {
  width: 100%;
  padding: 16px;
  white-space: nowrap;
}
:deep(.content) {
  float: left;
  width: 108px;
  height: 102px;
}
:deep(.arco-statistic) {
  .arco-statistic-title {
    font-size: 16px;
    font-weight: bold;
    white-space: nowrap;
  }
  .arco-statistic-content {
    margin-top: 10px;
  }
}

.chart {
  float: right;
  width: calc(100% - 108px);
  height: 90px;
  vertical-align: bottom;
}

.label {
  padding-right: 8px;
  font-size: 12px;
}
</style>
