import { useEffect, useMemo, useRef, useState } from 'react'
import { Alert, Button, Card, Drawer, Input, Select, Skeleton, type InputRef } from 'antd'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '@/hooks/useAuth'
import { useDonationItemRequests } from '@/hooks/useDonationItemRequests'
import { useDonationSelection } from '@/hooks/useDonationSelection'
import type { ItemRequestSearchBy, ItemRequestSummary } from '@/types/donation'

const money = new Intl.NumberFormat('ko-KR')
const searchLabel = { itemName: '물품명', organizationName: '기관명' } as const

const MAX_VISIBLE_PRODUCTS = 3

type QuantityControlProps = {
  label: string
  quantity: number
  min: number
  max: number
  unit?: string
  onChange: (quantity: number) => void
}

const QuantityControl = ({ label, quantity, min, max, unit, onChange }: QuantityControlProps) => (
  <div role="group" aria-label={label} className="inline-flex w-fit shrink-0 items-center rounded-[10px] border border-[#75877D]">
    <button type="button" aria-label={`${label} 줄이기`}
      className="h-11 w-11 shrink-0 disabled:bg-[#F3F5F3] disabled:text-[var(--givon-muted)]"
      disabled={quantity <= min} onClick={() => onChange(Math.max(min, Math.min(max, quantity - 1)))}>−</button>
    <output className={`flex min-h-11 items-center justify-center border-x border-[var(--givon-line)] px-1 text-sm ${unit ? 'min-w-14' : 'min-w-11'}`}>
      {quantity}{unit}
    </output>
    <button type="button" aria-label={`${label} 늘리기`}
      className="h-11 w-11 shrink-0 disabled:bg-[#F3F5F3] disabled:text-[var(--givon-muted)]"
      disabled={quantity >= max} onClick={() => onChange(quantity + 1)}>+</button>
  </div>
)

const readBrowsePosition = (key: string): { top: number; expanded: Record<string, boolean> } | undefined => {
  try {
    const raw = sessionStorage.getItem(`givon-d02-scroll:${key}`)
    if (raw) {
      const saved = JSON.parse(raw)
      if (Number.isFinite(saved?.top) && saved?.expanded && typeof saved.expanded === 'object') return saved
    }
  } catch {
    // 저장소를 사용할 수 없으면 브라우저의 기본 위치를 사용한다.
  }
}


const RequestReason = ({ reason }: { reason: string | null }) => {
  const text = reason?.trim()
  if (!text) return null

  return (
    <div className="mt-2 break-keep whitespace-pre-line text-sm leading-relaxed text-[var(--givon-muted)] [overflow-wrap:anywhere]">
      {text.length <= 55 ? <p><strong>요청 이유</strong> {text}</p> : (
        <details className="group">
          <summary className="min-h-11 cursor-pointer">
            <span className="group-open:hidden"><strong>요청 이유</strong> {text.slice(0, 55)}… <span className="font-medium text-[var(--givon-green)] underline">요청 이유 더 보기</span></span>
            <span className="hidden font-medium text-[var(--givon-green)] underline group-open:inline">요청 이유 접기</span>
          </summary>
          <p><strong>요청 이유</strong> {text}</p>
        </details>
      )}
    </div>
  )
}


export const DonationBrowse = () => {
  const [params, setParams] = useSearchParams()
  const location = useLocation()
  const navigate = useNavigate()
  const { isAuthenticated } = useAuth()
  const selection = useDonationSelection()
  const searchBy = params.get('searchBy') === 'organizationName' ? 'organizationName' : 'itemName'
  const q = (params.get('q') ?? '').trim().slice(0, 150)
  const rawPage = Number(params.get('page') ?? 0)
  const page = Number.isInteger(rawPage) && rawPage >= 0 && rawPage <= 2_147_483_647 ? rawPage : 0
  const [criteria, setCriteria] = useState<ItemRequestSearchBy>(searchBy)
  const [input, setInput] = useState(q)
  const [quantities, setQuantities] = useState<Record<string, number>>({})
  const [expandedOrganizations, setExpandedOrganizations] = useState<Record<string, boolean>>(
    () => readBrowsePosition(location.key)?.expanded ?? {},
  )
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [announcement, setAnnouncement] = useState('')
  const [returnMissing, setReturnMissing] = useState(false)
  const processedReturn = useRef<string>()
  const selectionButton = useRef<HTMLButtonElement>(null)
  const searchInput = useRef<InputRef>(null)
  const returnRequestId: unknown = location.state?.requestId
  const query = useDonationItemRequests({ searchBy, q, page })
  const organizations = query.data?.organizations
  const available = useMemo(() => organizations?.flatMap((group) => group.items) ?? [], [organizations])

  useEffect(() => {
    setCriteria(searchBy)
    setInput(q)
  }, [searchBy, q])

  useEffect(() => {
    setDrawerOpen(false)
    setQuantities({})
    setAnnouncement('')
  }, [selection.accountKey])

  useEffect(() => {
    if (!organizations || processedReturn.current === location.key) return
    processedReturn.current = location.key
    if (typeof returnRequestId === 'string') {
      const card = document.getElementById(`request-${returnRequestId}`)
      if (card) {
        card.scrollIntoView({ block: 'center' })
        card.focus({ preventScroll: true })
      } else {
        setReturnMissing(true)
      }
      return
    }

    try {
      const key = `givon-d02-scroll:${location.key}`
      const previous = readBrowsePosition(location.key)
      if (previous) {
        sessionStorage.removeItem(key)
        window.scrollTo({ top: previous.top })
      }
    } catch {
      // 저장소 사용이 제한되면 브라우저의 기본 스크롤 처리를 유지한다.
    }
  }, [organizations, location.key, returnRequestId])

  const showPage = (nextPage: number, nextSearchBy = searchBy, nextQuery = q) => {
    setReturnMissing(false)
    setExpandedOrganizations({})
    setParams({ searchBy: nextSearchBy, q: nextQuery, page: String(nextPage) })
  }

  const goToLogin = (request: ItemRequestSummary) => {
    navigate('/login', { state: {
      donationReturn: { searchBy, q, page, requestId: request.requestId },
    } })
  }

  const rememberScroll = (organizationId: string, expanded: boolean) => {
    try {
      sessionStorage.setItem(`givon-d02-scroll:${location.key}`, JSON.stringify({
        top: window.scrollY,
        expanded: { ...expandedOrganizations, [organizationId]: expanded },
      }))
    } catch {
      // 저장소 사용이 제한되어도 기관 상세로 이동할 수 있다.
    }
  }

  const groupedSelection = new Map<string, typeof selection.items>()
  for (const item of selection.items) {
    const group = groupedSelection.get(item.request.organizationId) ?? []
    groupedSelection.set(item.request.organizationId, [...group, item])
  }

  const clearDraft = (requestId: string) => {
    setQuantities((current) => {
      const next = { ...current }
      delete next[requestId]
      return next
    })
  }

  const renderSelection = (mobile = false) => (
    groupedSelection.size === 0 ? (
      <div className="py-4 text-center">
        <p>아직 담은 물품이 없어요.</p>
        {mobile && <Button className="!mt-3" size="large" onClick={() => setDrawerOpen(false)}>물품 둘러보기</Button>}
      </div>
    ) : (
      <div className="divide-y divide-[var(--givon-line)]">
        {[...groupedSelection.entries()].map(([organizationId, items]) => (
          <section className="py-3" key={organizationId}>
            <h3 className="break-keep text-sm font-semibold text-[var(--givon-muted)] [overflow-wrap:anywhere]">
              {items[0].request.organizationName}
            </h3>
            <ul className="divide-y divide-[var(--givon-line)]">
              {items.map(({ request, quantity }) => {
                const currentRequest = available.find((entry) => entry.requestId === request.requestId) ?? request
                return (
                  <li className="py-2" key={request.requestId}>
                    <div className="flex items-center justify-between gap-2">
                      <p className="break-keep font-semibold [overflow-wrap:anywhere]">{request.itemName}</p>
                      <Button type="text" size="large" className="!h-11 !min-w-11 !px-1 !text-[var(--givon-muted)] underline"
                        aria-label={`${request.itemName} 삭제`}
                        onClick={() => {
                          selection.remove(request.requestId)
                          clearDraft(request.requestId)
                        }}>삭제</Button>
                    </div>
                    <QuantityControl label={`${request.itemName} 담은 수량`} unit={request.unit} quantity={quantity}
                      min={1} max={currentRequest.availableQuantity}
                      onChange={(value) => {
                        selection.update(currentRequest, value)
                        clearDraft(request.requestId)
                      }} />
                    {quantity > currentRequest.availableQuantity && (
                      <p className="mt-1 text-sm">수량 조정 필요 · 현재 {currentRequest.availableQuantity}{request.unit}까지 선택할 수 있어요.</p>
                    )}
                  </li>
                )
              })}
            </ul>
          </section>
        ))}
      </div>
    )
  )

  const renderRequest = (request: ItemRequestSummary) => {
    const saved = selection.items.find((item) => item.request.requestId === request.requestId)
    const quantity = quantities[request.requestId] ?? saved?.quantity ?? 0
    return (
      <li key={request.requestId} id={`request-${request.requestId}`} tabIndex={-1}
        className="scroll-mt-24 scroll-mb-24 py-3 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--givon-green)]">
        <div className="gap-3 min-[1150px]:flex min-[1150px]:items-start min-[1150px]:justify-between">
          <div className="min-w-0 leading-relaxed">
            <div className="flex flex-wrap items-baseline gap-x-2">
              <h3 className="break-keep font-semibold [overflow-wrap:anywhere]">{request.itemName}</h3>
              {saved && <span className="rounded-full bg-[var(--givon-mint)] px-2 py-0.5 text-xs font-semibold text-[var(--givon-green)]">{saved.quantity}{request.unit} 담김</span>}
            </div>
            <p className="flex flex-wrap items-baseline gap-x-2 text-sm text-[var(--givon-muted)]">
              <span>{money.format(request.unitPriceKrw)}원 / {request.unit}</span>
              <span aria-hidden="true">·</span>
              <span>최대 {request.availableQuantity}{request.unit}</span>
            </p>
            <RequestReason reason={request.reason} />
          </div>
          {selection.canSelect ? (
            <div className="mt-2 flex flex-wrap items-center gap-2 min-[1150px]:mt-0 min-[1150px]:shrink-0">
              <QuantityControl label={`${request.itemName} 선택 수량`} quantity={quantity} min={0} max={request.availableQuantity}
                onChange={(value) => setQuantities((current) => ({ ...current, [request.requestId]: value }))} />
              <Button type="primary" size="large" className="!h-11 !w-[104px] !px-0"
                disabled={quantity < 1 || quantity > request.availableQuantity || quantity === saved?.quantity}
                onClick={() => {
                  selection.update(request, quantity)
                  clearDraft(request.requestId)
                  setAnnouncement(`${request.itemName} ${quantity}${request.unit}을 선택 내역에 반영했습니다.`)
                }}>{saved ? '수량 반영' : '담기'}</Button>
            </div>
          ) : !isAuthenticated && (
            <Button className="!mt-2 !h-11 min-[1150px]:!mt-0" size="large" onClick={() => goToLogin(request)}>로그인하고 담기</Button>
          )}
        </div>
      </li>
    )
  }


  return (
    <>
      <header className="mb-4 space-y-2">
        <h1 className="text-[28px] font-bold leading-tight sm:text-[32px]">기부하기</h1>
        <p className="text-[var(--givon-muted)]">기관이 요청한 물품을 골라보세요.</p>
      </header>
      <div className={selection.canSelect ? 'grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,300px)]' : ''}>
        <section aria-label="기부 가능 물품">
          <form className="mb-3 flex flex-wrap items-end gap-2" onSubmit={(event) => {
            event.preventDefault()
            showPage(0, criteria, input.trim())
          }}>
            <div className="grid w-[5.25rem] shrink-0 gap-1">
              <label id="request-search-by-label" className="text-sm" htmlFor="request-search-by">검색 기준</label>
              <Select id="request-search-by" aria-labelledby="request-search-by-label" size="large" className="!h-11" value={criteria} onChange={setCriteria}
                options={Object.entries(searchLabel).map(([value, label]) => ({ value, label }))} />
            </div>
            <div className="grid min-w-[7rem] flex-1 gap-1 text-sm">
              <label htmlFor="request-search-input">검색어</label>
              <Input
                id="request-search-input"
                ref={searchInput}
                className="!h-11"
                placeholder={criteria === 'itemName' ? '예: 휴지' : '예: 복지관'}
                size="large"
                value={input}
                onChange={(event) => setInput(event.target.value)}
                suffix={(
                  <button
                    type="button"
                    aria-label="검색어 지우기"
                    disabled={!input}
                    style={{ visibility: input ? 'visible' : 'hidden' }}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-md text-lg text-[var(--givon-muted)]"
                    onClick={() => {
                      setInput('')
                      showPage(0, criteria, '')
                      searchInput.current?.focus()
                    }}
                  >×</button>
                )}
                maxLength={150}
              />
            </div>
            <Button htmlType="submit" size="large" className="!h-11 !min-w-11 !px-3">검색</Button>
          </form>
          <p className="sr-only" role="status">{announcement}</p>
          {returnMissing && <p role="status" className="mb-3 text-sm">이 요청을 현재 목록에서 찾을 수 없어요.</p>}
          {query.isPending ? (
            <Card className="!border-[var(--givon-line)]"><div role="status" aria-label="물품 목록을 불러오는 중"><Skeleton active /></div></Card>
          ) : query.isError ? (
            <Alert showIcon type="error" message="물품 목록을 불러오지 못했어요."
              action={<Button onClick={() => void query.refetch()}>다시 시도</Button>} />
          ) : !organizations?.length ? (
            <Card className="!border-[var(--givon-line)]">
              <p>{q ? `${searchLabel[searchBy]} ‘${q}’에 해당하는 물품이 없어요.` : '지금 기부할 수 있는 물품이 없어요.'}</p>
              {(q || page > 0) && <Button className="!mt-3" onClick={() => showPage(0, 'itemName', '')}>검색 초기화</Button>}
            </Card>
          ) : (
            <ul className="space-y-4">
              {organizations.map((organization) => {
                const { organizationId, organizationName, items } = organization
                const expanded = expandedOrganizations[organizationId] ??
                  items.slice(MAX_VISIBLE_PRODUCTS).some((item) => item.requestId === returnRequestId)
                const visible = expanded ? items : items.slice(0, MAX_VISIBLE_PRODUCTS)
                const hiddenCount = items.length - MAX_VISIBLE_PRODUCTS
                return (
                  <li key={organizationId}>
                    <article aria-labelledby={`organization-${organizationId}`} className="rounded-2xl border border-[var(--givon-line)] bg-white">
                      <header className="flex items-baseline justify-between gap-2 mx-3 border-b border-[var(--givon-line)] py-2 md:mx-5">
                        <h2 id={`organization-${organizationId}`} className="min-w-0 break-keep text-xl font-semibold [overflow-wrap:anywhere]">
                          <Link className="inline-flex min-h-11 items-center gap-1 hover:underline" to={`/org/${organizationId}`} state={{ browseSearch: location.search }}
                            onClick={() => rememberScroll(organizationId, expanded)}>{organizationName}<span aria-hidden="true" className="text-[var(--givon-green)]">›</span></Link>
                        </h2>
                        <span className="shrink-0 text-sm text-[var(--givon-muted)]">{items.length}개 물품</span>
                      </header>
                      <div className="px-3 md:px-5">
                        <ul id={`organization-items-${organizationId}`} className="divide-y divide-[var(--givon-line)]">
                          {visible.map(renderRequest)}
                        </ul>
                        {hiddenCount > 0 && (
                          <button type="button" aria-expanded={expanded} aria-controls={`organization-items-${organizationId}`}
                            className="min-h-12 w-full border-t border-[var(--givon-line)] text-sm font-semibold text-[var(--givon-green)]"
                            onClick={(event) => {
                              const toggle = event.currentTarget
                              setExpandedOrganizations((current) => ({ ...current, [organizationId]: !expanded }))
                              if (expanded) requestAnimationFrame(() => toggle.scrollIntoView({ block: 'nearest' }))
                            }}>
                            {expanded ? '추가 물품 접기' : `물품 ${hiddenCount}개 더 보기`}
                            <span className="ml-2" aria-hidden="true">{expanded ? '⌃' : '⌄'}</span>
                          </button>
                        )}
                      </div>
                    </article>
                  </li>
                )
              })}
            </ul>
          )}
          {(page > 0 || query.data?.hasNext) && (
            <nav aria-label="목록 페이지" className="mt-4 flex items-center gap-3">
              <Button disabled={page === 0} onClick={() => showPage(page - 1)}>이전</Button>
              <span className="text-sm">{page + 1} 페이지</span>
              <Button disabled={!query.data?.hasNext} onClick={() => showPage(page + 1)}>다음</Button>
            </nav>
          )}
        </section>
        {selection.canSelect && (
          <aside className="hidden flex-col overflow-hidden rounded-2xl border border-[var(--givon-line)] bg-white lg:sticky lg:top-24 lg:flex lg:max-h-[calc(100vh-7rem)]">
            <header className="flex shrink-0 flex-wrap items-center justify-between gap-2 bg-[var(--givon-green)] px-5 py-3 text-white">
              <h2 className="text-xl font-bold">선택 내역</h2>
              <span className="text-sm">{selection.items.length}개 품목</span>
            </header>
            <div className="min-h-0 overflow-y-auto px-3.5">{renderSelection()}</div>
          </aside>
        )}
      </div>
      {selection.canSelect && (
        <>
          <div className="h-[calc(5rem+env(safe-area-inset-bottom,0px))] lg:hidden" aria-hidden="true" />
          <div className="fixed inset-x-0 bottom-0 z-10 border-t border-[var(--givon-line)] bg-white px-4 pt-3 pb-[max(12px,env(safe-area-inset-bottom))] lg:hidden">
            <button ref={selectionButton} type="button" className="min-h-11 w-full rounded-[10px] bg-[var(--givon-green)] font-semibold text-white"
              aria-expanded={drawerOpen} onClick={() => setDrawerOpen(true)}>선택 내역 · {selection.items.length}개 품목 <span aria-hidden="true">⌃</span></button>
          </div>
          <Drawer title={<><span className="text-xl">선택 내역</span><span className="block text-sm font-normal">{selection.items.length}개 품목</span></>} placement="bottom" height="min(72dvh, 540px)"
            closable={false} extra={<button type="button" className="h-11 w-11 rounded-lg text-xl text-white focus-visible:!outline-white" aria-label="선택 내역 닫기" onClick={() => setDrawerOpen(false)}>×</button>}
            styles={{ header: { backgroundColor: 'var(--givon-green)', color: '#fff' }, body: { padding: "0 14px max(12px, env(safe-area-inset-bottom))" } }}
            open={drawerOpen} onClose={() => setDrawerOpen(false)}
            afterOpenChange={(open) => { if (!open) selectionButton.current?.focus({ preventScroll: true }) }}>
            {renderSelection(true)}
          </Drawer>
        </>
      )}
    </>
  )
}
