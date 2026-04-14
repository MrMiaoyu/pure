import { Pagination } from '@/types/global'
import type { TableColumnData } from '@arco-design/web-vue/es/table/interface'
import cloneDeep from 'lodash/cloneDeep'
import Sortable from 'sortablejs'
import { computed, nextTick, reactive, ref, watch } from 'vue'

type SizeProps = 'mini' | 'small' | 'medium' | 'large'
type Column = TableColumnData & { checked?: boolean }

interface UseTableOptions<T> {
  getColumns: () => TableColumnData[]
  fetchData: (params: any) => Promise<{ list: T[]; total: number }>
  basePagination?: Pagination
}

export function useTable<T>(options: UseTableOptions<T>) {
  const { getColumns, fetchData: fetchApiData, basePagination = { current: 1, pageSize: 20 } } = options

  const renderData = ref<T[]>([])
  const cloneColumns = ref<Column[]>([])
  const showColumns = ref<Column[]>([])
  const size = ref<SizeProps>('medium')
  const pagination = reactive({ ...basePagination })

  const columns = computed(() => getColumns())

  const densityList = [
    { name: 'mini', value: 'mini' },
    { name: 'small', value: 'small' },
    { name: 'medium', value: 'medium' },
    { name: 'large', value: 'large' },
  ]

  const fetchData = async (params: any = { current: 1, pageSize: 20 }) => {
    try {
      const { data } = await fetchApiData(params)
      renderData.value = data.list
      pagination.current = params.current
      pagination.total = data.total
    } catch (err) {
      console.error(err)
    }
  }

  const onPageChange = (current: number) => {
    fetchData({ ...basePagination, current })
  }

  const handleSelectDensity = (val: string | number | Record<string, any> | undefined) => {
    size.value = val as SizeProps
  }

  const handleChange = (checked: boolean | (string | boolean | number)[], column: Column, index: number) => {
    if (!checked) {
      cloneColumns.value = showColumns.value.filter((item) => item.dataIndex !== column.dataIndex)
    } else {
      cloneColumns.value.splice(index, 0, column)
    }
  }

  const exchangeArray = <T extends Array<any>>(array: T, beforeIdx: number, newIdx: number, isDeep = false): T => {
    const newArray = isDeep ? cloneDeep(array) : array
    if (beforeIdx > -1 && newIdx > -1) {
      newArray.splice(beforeIdx, 1, newArray.splice(newIdx, 1, newArray[beforeIdx]).pop())
    }
    return newArray
  }

  const popupVisibleChange = (val: boolean) => {
    if (val) {
      nextTick(() => {
        const el = document.getElementById('tableSetting') as HTMLElement
        if (el) {
          new Sortable(el, {
            onEnd(e: any) {
              const { oldIndex, newIndex } = e
              exchangeArray(cloneColumns.value, oldIndex, newIndex)
              exchangeArray(showColumns.value, oldIndex, newIndex)
            },
          })
        }
      })
    }
  }

  watch(
    () => columns.value,
    (val) => {
      cloneColumns.value = cloneDeep(val)
      cloneColumns.value.forEach((item) => {
        item.checked = true
      })
      showColumns.value = cloneDeep(cloneColumns.value)
    },
    { deep: true, immediate: true }
  )

  return {
    renderData,
    cloneColumns,
    showColumns,
    size,
    pagination,
    densityList,
    columns,
    fetchData,
    onPageChange,
    handleSelectDensity,
    handleChange,
    popupVisibleChange,
  }
}
