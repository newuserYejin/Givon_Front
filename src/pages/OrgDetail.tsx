import { useMemo, useState } from 'react'
import { Alert, Button, Card, Empty, Input, Spin, Tag, message } from 'antd'
import { useParams } from 'react-router-dom'
import { DonationItemSelector } from '@/components/DonationItemSelector'
import { StatusTimeline } from '@/components/StatusTimeline'
import { useDonateToOrganization } from '@/hooks/useDonateToOrganization'
import { useOrganization } from '@/hooks/useOrganization'
import { useOrganizationStatus } from '@/hooks/useOrganizationStatus'
import type { DonationSelection } from '@/types/donation'

export const OrgDetail = () => {
  const { id } = useParams()
  const organizationQuery = useOrganization(id)
  const statusQuery = useOrganizationStatus(id)
  const donateMutation = useDonateToOrganization(id)
  const [selectedItems, setSelectedItems] = useState<DonationSelection[]>([])
  const [donorName, setDonorName] = useState('익명 기부자')

  const organization = organizationQuery.data
  const canDonate = selectedItems.length > 0 && !donateMutation.isPending

  const selectedSummary = useMemo(
    () =>
      selectedItems.reduce(
        (acc, item) => ({
          count: acc.count + 1,
          quantity: acc.quantity + item.quantity,
        }),
        { count: 0, quantity: 0 },
      ),
    [selectedItems],
  )

  const handleDonate = async () => {
    if (!id || selectedItems.length === 0) return

    try {
      const response = await donateMutation.mutateAsync({
        items: selectedItems,
        donorName,
        message: '기관 상세 페이지에서 바로 요청한 기부입니다.',
      })
      message.success('기부 요청이 접수되었습니다.')
      setSelectedItems([])
      await statusQuery.refetch()
      if (response.status.note) {
        message.info(response.status.note)
      }
    } catch {
      message.error('기부 요청 처리에 실패했습니다.')
    }
  }

  if (organizationQuery.isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Spin size="large" />
      </div>
    )
  }

  if (organizationQuery.isError || !organization) {
    return (
      <Alert
        type="error"
        showIcon
        message="기관 정보를 불러오지 못했습니다."
        description="잘못된 경로이거나 API 응답을 확인해야 합니다."
      />
    )
  }

  return (
    <div className="space-y-6">
      <a href="/home#organizations" className="givon-link inline-flex min-h-11 items-center text-sm font-medium">← 기관 목록으로</a>

      <section className="flex flex-col gap-5 sm:flex-row sm:items-center">
        <div className={`givon-photo ${id === '2' ? 'givon-photo--center' : 'givon-photo--organization'} h-40 w-full shrink-0 rounded-2xl sm:w-48`} aria-hidden="true" />
        <div className="min-w-0 space-y-2">
          <Tag color="green">{organization.category}</Tag>
          <h1 className="break-words text-3xl font-bold">{organization.name}</h1>
          <p className="text-[var(--givon-muted)]">{organization.location}</p>
          {organization.headline && <p className="break-keep">{organization.headline}</p>}
          <a href="#organization-info" className="givon-link inline-flex min-h-11 items-center text-sm">기관 정보</a>
        </div>
      </section>

      <div className="grid items-start gap-5 lg:grid-cols-[1.4fr_minmax(0,1fr)]">
        <Card className="min-w-0 border-[var(--givon-line)]" title={<h2 className="text-lg font-semibold">물품 선택</h2>}>
          {organization.neededItems.length ? (
            <DonationItemSelector items={organization.neededItems} selectedItems={selectedItems} onChange={setSelectedItems} />
          ) : (
            <Empty description="요청 가능한 물품이 없습니다." />
          )}
          <label htmlFor="donor-name" className="mb-2 mt-5 block text-sm font-semibold">기부자명</label>
          <Input id="donor-name" size="large" value={donorName} onChange={(event) => setDonorName(event.target.value)} placeholder="익명 기부자" />
        </Card>

        <aside className="min-w-0 space-y-4">
          <section className="rounded-2xl bg-[var(--givon-mint)] p-4 sm:p-6">
            <h2 className="text-lg font-semibold">선택한 물품</h2>
            {selectedSummary.count > 0 ? (
              <div className="mt-3 space-y-2">
                <ul className="space-y-1 text-sm">
                  {selectedItems.map(({ itemId, quantity }) => (
                    <li key={itemId} className="flex justify-between gap-3">
                      <span>{organization.neededItems.find(({ id }) => id === itemId)?.name ?? itemId}</span>
                      <span className="shrink-0">{quantity}개</span>
                    </li>
                  ))}
                </ul>
                <p className="text-sm text-[var(--givon-muted)]">{selectedSummary.count}개 품목 · 수량 {selectedSummary.quantity}개</p>
              </div>
            ) : <p className="my-5 text-sm text-[var(--givon-muted)]">아직 선택한 물품이 없어요.</p>}
            <Button className="mt-4" type="primary" size="large" block loading={donateMutation.isPending} disabled={!canDonate} onClick={handleDonate}>
              기부하기
            </Button>
            <button type="button" className="givon-link mx-auto mt-1 block min-h-11 text-sm" onClick={() => setSelectedItems([])}>선택 초기화</button>
          </section>

          <Card className="border-[var(--givon-line)]" title={<h2 className="text-lg font-semibold">기부 상태 확인</h2>}>
            {statusQuery.isLoading ? <Spin /> : statusQuery.isError ? (
              <Alert type="error" showIcon message="기부 상태를 불러오지 못했습니다." action={<Button size="small" onClick={() => void statusQuery.refetch()}>다시 시도</Button>} />
            ) : <StatusTimeline status={statusQuery.data} />}
          </Card>
        </aside>
      </div>

      <section id="organization-info" className="scroll-mt-24">
        <Card className="border-[var(--givon-line)]" title={<h2 className="text-lg font-semibold">기관 정보</h2>}>
          {organization.summary && <p className="mb-2 text-sm font-medium">{organization.summary}</p>}
          <p className="text-sm leading-relaxed text-[var(--givon-muted)]">{organization.description}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {organization.impact.map((item) => <Tag key={item}>{item}</Tag>)}
          </div>
        </Card>
      </section>

      <details className="text-sm text-[var(--givon-muted)]">
        <summary className="cursor-pointer">API 서버 정보</summary>
        <p className="mt-2">이 화면은 localhost:8080을 사용합니다. 기관 상세와 상태 조회는 서버 연결에 실패하면 예시 데이터가 표시될 수 있습니다.</p>
      </details>
    </div>
  )
}
