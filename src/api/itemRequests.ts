import { apiClient } from '@/api/client'
import type { ItemRequestPage, ItemRequestSearch } from '@/types/donation'

export const getItemRequests = async (search: ItemRequestSearch, signal: AbortSignal) => {
  const { data } = await apiClient.get<{ success: boolean; data: ItemRequestPage }>('/api/item-requests', {
    params: { ...search, size: 20 },
    signal,
  })
  return data.data
}
