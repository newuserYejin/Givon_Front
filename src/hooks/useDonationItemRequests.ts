import { useQuery } from '@tanstack/react-query'
import { getItemRequests } from '@/api/itemRequests'
import type { ItemRequestSearch } from '@/types/donation'

export const useDonationItemRequests = (search: ItemRequestSearch) =>
  useQuery({
    queryKey: ['item-requests', search],
    queryFn: ({ signal }) => getItemRequests(search, signal),
  })
