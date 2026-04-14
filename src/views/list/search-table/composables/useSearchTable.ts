import { PolicyParams, PolicyRecord, queryPolicyList } from '@/api/list'
import useLoading from '@/hooks/loading'
import { Pagination } from '@/types/global'
import type { SelectOptionData } from '@arco-design/web-vue/es/select/interface'
import type { TableColumnData } from '@arco-design/web-vue/es/table/interface'
import cloneDeep from 'lodash/cloneDeep'
import Sortable, { SortableEvent } from 'sortablejs'
import { computed, nextTick, reactive, ref } from 'vue'
import { useI18n } from 'vue-i18n'

export type SizeProps = 'mini' | 'small' | 'medium' | 'large'
export type Column = TableColumnData & { checked?: true }

export interface FormModel {
  number: string
  name: string
  contentType: string
  filterType: string
  createdTime: string[]
  status: string
}

export function useSearchTable() {
  const { loading, setLoading } = useLoading(true)
  const { t } = useI18n()

  const renderData = ref<PolicyRecord[]>([])
  const cloneColumns = ref<Column[]>([])
  const showColumns = ref<Column[]>([])
  const size = ref<SizeProps>('medium')

  const basePagination: Pagination = {
    current: 1,
    pageSize: 20,
  }

  const pagination = reactive({
    ...basePagination,
    total: 0,
  })

  const generateFormModel = (): FormModel => ({
    number: '',
    name: '',
    contentType: '',
    filterType: '',
    createdTime: [],
    status: '',
  })

  const formModel = ref<FormModel>(generateFormModel())

  const densityList = computed(() => [
    { name: t('searchTable.size.mini'), value: 'mini' },
    { name: t('searchTable.size.small'), value: 'small' },
    { name: t('searchTable.size.medium'), value: 'medium' },
    { name: t('searchTable.size.large'), value: 'large' },
  ])

  const contentTypeOptions = computed<SelectOptionData[]>(() => [
    { label: t('searchTable.form.contentType.img'), value: 'img' },
    { label: t('searchTable.form.contentType.horizontalVideo'), value: 'horizontalVideo' },
    { label: t('searchTable.form.contentType.verticalVideo'), value: 'verticalVideo' },
  ])

  const filterTypeOptions = computed<SelectOptionData[]>(() => [
    { label: t('searchTable.form.filterType.artificial'), value: 'artificial' },
    { label: t('searchTable.form.filterType.rules'), value: 'rules' },
  ])

  const statusOptions = computed<SelectOptionData[]>(() => [
    { label: t('searchTable.form.status.online'), value: 'online' },
    { label: t('searchTable.form.status.offline'), value: 'offline' },
  ])

  const fetchData = async (params: PolicyParams = { current: 1, pageSize: 20 }) => {
    setLoading(true)
    try {
      const { data } = await queryPolicyList(params)
      renderData.value = data.data.list
      pagination.current = params.current
      pagination.total = data.data.total
    } catch (err) {
      // you can report use errorHandler or other
    } finally {
      setLoading(false)
    }
  }

  const search = () => {
    fetchData({
      ...basePagination,
      ...formModel.value,
    } as unknown as PolicyParams)
  }

  const onPageChange = (current: number) => {
    fetchData({ ...basePagination, current })
  }

  const reset = () => {
    formModel.value = generateFormModel()
  }

  const handleSelectDensity = (val: string | number | Record<string, unknown> | undefined) => {
    size.value = val as SizeProps
  }

  const handleChange = (checked: boolean | (string | boolean | number)[], column: Column, index: number) => {
    if (!checked) {
      cloneColumns.value = showColumns.value.filter((item) => item.dataIndex !== column.dataIndex)
    } else {
      cloneColumns.value.splice(index, 0, column)
    }
  }

  const exchangeArray = <T extends unknown[]>(array: T, beforeIdx: number, newIdx: number, isDeep = false): T => {
    const newArray = isDeep ? cloneDeep(array) : array
    if (beforeIdx > -1 && newIdx > -1) {
      newArray.splice(beforeIdx, 1, newArray.splice(newIdx, 1, newArray[beforeIdx]).pop() as T[number])
    }
    return newArray
  }

  const popupVisibleChange = (val: boolean) => {
    if (val) {
      nextTick(() => {
        const el = document.getElementById('tableSetting') as HTMLElement
        const sortable = new Sortable(el, {
          onEnd(e: SortableEvent) {
            const { oldIndex, newIndex } = e
            if (oldIndex !== undefined && newIndex !== undefined) {
              exchangeArray(cloneColumns.value, oldIndex, newIndex)
              exchangeArray(showColumns.value, oldIndex, newIndex)
            }
          },
        })
      })
    }
  }

  const getColumns = (): Column[] => [
    {
      title: t('searchTable.columns.index'),
      dataIndex: 'index',
      slotName: 'index',
    },
    {
      title: t('searchTable.columns.number'),
      dataIndex: 'number',
    },
    {
      title: t('searchTable.columns.name'),
      dataIndex: 'name',
    },
    {
      title: t('searchTable.columns.contentType'),
      dataIndex: 'contentType',
      slotName: 'contentType',
    },
    {
      title: t('searchTable.columns.filterType'),
      dataIndex: 'filterType',
    },
    {
      title: t('searchTable.columns.count'),
      dataIndex: 'count',
    },
    {
      title: t('searchTable.columns.createdTime'),
      dataIndex: 'createdTime',
    },
    {
      title: t('searchTable.columns.status'),
      dataIndex: 'status',
      slotName: 'status',
    },
    {
      title: t('searchTable.columns.operations'),
      dataIndex: 'operations',
      slotName: 'operations',
    },
  ]

  const initColumns = () => {
    const cols = getColumns()
    cloneColumns.value = cloneDeep(cols)
    cloneColumns.value.forEach((item) => {
      item.checked = true
    })
    showColumns.value = cloneDeep(cloneColumns.value)
  }

  return {
    loading,
    renderData,
    formModel,
    cloneColumns,
    showColumns,
    size,
    pagination,
    densityList,
    contentTypeOptions,
    filterTypeOptions,
    statusOptions,
    fetchData,
    search,
    onPageChange,
    reset,
    handleSelectDensity,
    handleChange,
    exchangeArray,
    popupVisibleChange,
    initColumns,
  }
}
