<template>
  <VCharts v-if="renderChart" :option="options" :autoresize="autoResize" :style="{ width, height }" />
</template>

<script lang="ts" setup>
import { EChartsOption } from 'echarts'
import { nextTick, ref } from 'vue'
import VCharts from 'vue-echarts'
import type { ComputedRef } from 'vue'

interface ChartProps {
  options: EChartsOption | ComputedRef<EChartsOption>
  autoResize?: boolean
  width?: string
  height?: string
}

withDefaults(defineProps<ChartProps>(), {
  autoResize: true,
  width: '100%',
  height: '100%',
})

const renderChart = ref<boolean>(false)
nextTick(() => {
  renderChart.value = true
})
</script>

<style scoped lang="less"></style>
