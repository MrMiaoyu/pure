<template>
  <VCharts v-if="renderChart" :option="options" :autoresize="autoResize" :style="{ width, height }" />
</template>

<script lang="ts" setup>
import { EChartsOption } from 'echarts'
import { nextTick, ref, unref } from 'vue'
import VCharts from 'vue-echarts'
import type { ComputedRef } from 'vue'
// import { useAppStore } from '@/store';

interface ChartProps {
  options: EChartsOption | ComputedRef<EChartsOption>
  autoResize?: boolean
  width?: string
  height?: string
}

const props = withDefaults(defineProps<ChartProps>(), {
  autoResize: true,
  width: '100%',
  height: '100%',
})

// const appStore = useAppStore();
// const theme = computed(() => {
//   if (appStore.theme === 'dark') return 'dark';
//   return '';
// });
const renderChart = ref<boolean>(false)
// wait container expand
nextTick(() => {
  renderChart.value = true
})
</script>

<style scoped lang="less"></style>
