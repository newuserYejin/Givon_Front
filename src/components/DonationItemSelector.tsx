import { GiftOutlined } from '@ant-design/icons'
import { Checkbox, InputNumber, Tag } from 'antd'
import type { DonationItem, DonationSelection } from '@/types/donation'

type DonationItemSelectorProps = {
  items: DonationItem[]
  selectedItems: DonationSelection[]
  onChange: (items: DonationSelection[]) => void
}

const urgencyLabels = { high: '우선 필요', medium: '필요', low: '상시 필요' } as const

export const DonationItemSelector = ({ items, selectedItems, onChange }: DonationItemSelectorProps) => {
  const selectedMap = new Map(selectedItems.map((item) => [item.itemId, item.quantity]))

  return (
    <ul className="divide-y divide-[var(--givon-line)]">
      {items.map((item) => {
        const quantity = selectedMap.get(item.id) ?? 0
        const update = (next: number) => {
          if (next < 1) {
            onChange(selectedItems.filter(({ itemId }) => itemId !== item.id))
          } else if (quantity === 0) {
            onChange([...selectedItems, { itemId: item.id, quantity: next }])
          } else {
            onChange(selectedItems.map((selected) => selected.itemId === item.id ? { ...selected, quantity: next } : selected))
          }
        }
        return (
          <li key={item.id} className="flex flex-wrap items-center gap-3 py-4 first:pt-0">
            {/이불|수건|담요/.test(item.name) ? (
              <div className="givon-photo givon-photo--item h-16 w-16 shrink-0 rounded-lg sm:h-20 sm:w-20" aria-hidden="true" />
            ) : (
              <span className="inline-flex h-16 w-16 shrink-0 items-center justify-center rounded-lg bg-[var(--givon-mint)] text-xl text-[var(--givon-green)] sm:h-20 sm:w-20" aria-hidden="true">
                <GiftOutlined />
              </span>
            )}
            <div className="min-w-0 flex-1 basis-28">
              <Checkbox checked={quantity > 0} onChange={(event) => update(event.target.checked ? (item.suggestedQuantity ?? 1) : 0)}>
                <span className="font-semibold">{item.name}</span>
              </Checkbox>
              <p className="mt-1 break-words text-sm leading-relaxed text-[var(--givon-muted)]">{item.description}</p>
              <Tag className="mt-1" bordered={false}>{urgencyLabels[item.urgency]}</Tag>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              <div className="inline-flex items-center rounded-lg border border-[var(--givon-line)]">
                <button type="button" className="h-11 w-11 rounded-l-lg disabled:opacity-40" disabled={!quantity} aria-label={`${item.name} 수량 줄이기`} onClick={() => update(quantity - 1)}>−</button>
                <InputNumber variant="borderless" className="!w-12" min={0} precision={0} controls={false} value={quantity} aria-label={`${item.name} 수량`} onChange={(next) => { if (next !== null) update(next) }} />
                <button type="button" className="h-11 w-11 rounded-r-lg" aria-label={`${item.name} 수량 늘리기`} onClick={() => update(quantity + 1)}>+</button>
              </div>
              <span className="text-xs text-[var(--givon-muted)]">{item.unit}</span>
            </div>
          </li>
        )
      })}
    </ul>
  )
}
