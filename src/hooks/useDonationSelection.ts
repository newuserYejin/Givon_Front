import { useState } from 'react'
import { useAuth } from '@/hooks/useAuth'
import type { ItemRequestSummary } from '@/types/donation'

type SelectedItem = {
  request: ItemRequestSummary
  quantity: number
}

const restoreSelection = (key: string): SelectedItem[] => {
  try {
    const stored: unknown = JSON.parse(sessionStorage.getItem(key) ?? '[]')
    return Array.isArray(stored) ? stored.filter((item): item is SelectedItem =>
      typeof item?.request?.requestId === 'string' &&
      Number.isInteger(item.quantity) && item.quantity > 0,
    ) : []
  } catch {
    return []
  }
}

export const useDonationSelection = () => {
  const { isAuthenticated, user } = useAuth()
  const accountId = user && 'id' in user && typeof user.id === 'number' && Number.isSafeInteger(user.id)
    ? String(user.id)
    : user?.email.trim().toLowerCase()
  const key = isAuthenticated && user?.role === 'DONOR' && accountId ? `givon-d02-selection:${accountId}` : null
  const [snapshot, setSnapshot] = useState<{ key: string; items: SelectedItem[] }>()
  const items = key ? (snapshot?.key === key ? snapshot.items : restoreSelection(key)) : []

  const save = (next: SelectedItem[]) => {
    if (!key) return
    setSnapshot({ key, items: next })
    try {
      sessionStorage.setItem(key, JSON.stringify(next))
    } catch {
      // 브라우저 저장소가 제한되면 현재 화면 세션에서 선택을 유지한다.
    }
  }

  const update = (request: ItemRequestSummary, quantity: number) => {
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > request.availableQuantity) return
    const item = { request, quantity }
    save(items.some((selected) => selected.request.requestId === request.requestId)
      ? items.map((selected) => selected.request.requestId === request.requestId ? item : selected)
      : [...items, item])
  }

  const remove = (requestId: string) => save(items.filter((item) => item.request.requestId !== requestId))

  return { canSelect: key !== null, accountKey: key, items, update, remove }
}
