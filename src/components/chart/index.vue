<template>
  <VCharts v-if="renderChart" :option="options" :autoresize="autoResize" :style="{ width, height }" />
</template>

<script lang="ts" setup>
import { nextTick, ref } from 'vue'
import VCharts from 'vue-echarts'
import type { EChartsOption } from 'echarts'
// import { useAppStore } from '@/store';

interface Props {
  options?: EChartsOption
  autoResize?: boolean
  width?: string
  height?: string
}

withDefaults(defineProps<Props>(), {
  options: () => ({}),
  autoResize: true,
  width: '100%',
  height: '100%',
})
// const appStore = useAppStore();
// const theme = computed(() => {
//   if (appStore.theme === 'dark') return 'dark';
//   return '';
// });
const renderChart = ref(false)
// wait container expand
nextTick(() => {
  renderChart.value = true
})
</script>

<style scoped lang="less"></style>
