import { ApiResponse, HttpResponse } from '@/api/interceptor'
import { AxiosResponse } from 'axios'
import { Ref, ref, UnwrapRef } from 'vue'
import useLoading from './loading'

export interface UseRequestReturn<T> {
  loading: Ref<boolean>
  response: Ref<UnwrapRef<T>>
}

export default function useRequest<T>(
  api: () => Promise<AxiosResponse<HttpResponse<T>>>,
  defaultValue: T,
  isLoading = true
): UseRequestReturn<T> {
  const { loading, setLoading } = useLoading(isLoading)
  const response = ref<T>(defaultValue) as Ref<UnwrapRef<T>>
  api()
    .then((res: ApiResponse<T>) => {
      response.value = res.data.data as UnwrapRef<T>
    })
    .finally(() => {
      setLoading(false)
    })
  return { loading, response }
}
