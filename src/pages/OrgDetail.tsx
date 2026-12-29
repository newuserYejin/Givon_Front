import { useState } from 'react'
import { Alert, Button, Card, Empty, Input, Spin, Tag } from 'antd'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { isAxiosError } from 'axios'
import { mockApi } from '@/api/mock'
import { DonationItemSelector } from '@/components/DonationItemSelector'
import { StatusTimeline } from '@/components/StatusTimeline'
import { useDonateToOrganization } from '@/hooks/useDonateToOrganization'
import { useOrganization } from '@/hooks/useOrganization'
import { useOrganizationStatus } from '@/hooks/useOrganizationStatus'
import type { DonationSelection, DonationStatus } from '@/types/donation'

export const OrgDetail = () => {
  const { id } = useParams()
  const { state } = useLocation()
  const navigate = useNavigate()
  const browseSearch: unknown = state?.browseSearch
  const fromBrowse = typeof browseSearch === 'string' && (browseSearch === '' || browseSearch.startsWith('?'))
  const organizationQuery = useOrganization(id)
  const statusQuery = useOrganizationStatus(organizationQuery.data?.isExample ? undefined : id)
  const donateMutation = useDonateToOrganization(id)
  const [selectedItems, setSelectedItems] = useState<DonationSelection[]>([])
  const [donorName, setDonorName] = useState('익명 기부자')

  const [result, setResult] = useState<'success' | 'rejected' | 'unconfirmed' | 'example'>()
  const [exampleStatus, setExampleStatus] = useState<DonationStatus>()
  const [isPreviewing, setIsPreviewing] = useState(false)
  const organization = organizationQuery.data
  const canDonate = selectedItems.length > 0 && !donateMutation.isPending && !isPreviewing
  const returnLink = fromBrowse ? (
    <Link to={{ pathname: '/donate', search: browseSearch }} className="givon-link inline-flex min-h-11 items-center text-sm font-medium"
      onClick={(event) => {
        if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
        event.preventDefault()
        navigate(-1)
      }}>← 기부하기로 돌아가기</Link>
  ) : (
    <a href="/home#organizations" className="givon-link inline-flex min-h-11 items-center text-sm font-medium">← 기관 목록으로 돌아가기</a>
  )

  const handleDonate = async () => {
    if (!id || !organization || !canDonate) return
    const payload = { items: selectedItems, donorName, message: '기관 상세 페이지에서 바로 요청한 기부입니다.' }
    setResult(undefined)

    if (organization.isExample) {
      setIsPreviewing(true)
      try {
        const { status } = await mockApi.donate(id, payload)
        setExampleStatus(status)
        setResult('example')
        setSelectedItems([])
      } finally {
        setIsPreviewing(false)
      }
      return
    }

    try {
      const response = await donateMutation.mutateAsync(payload)
      if (!response?.donationId) {
        setResult('unconfirmed')
        return
      }
      setSelectedItems([])
      setResult('success')
    } catch (error) {
      const status = isAxiosError(error) ? error.response?.status : undefined
      setResult(status && status >= 400 && status < 500 && status !== 408 ? 'rejected' : 'unconfirmed')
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
      <div className="space-y-4">
        {returnLink}
        <Alert type="error" showIcon message="기관 정보 조회 실패"
          description={<div className="space-y-3">
            <p>연결 상태를 확인하고 다시 시도해 주세요.</p>
            <Button size="large" loading={organizationQuery.isFetching} onClick={() => void organizationQuery.refetch()}>다시 시도</Button>
          </div>} />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {returnLink}
      {organization.isExample && <Alert type="info" showIcon message="기관 정보와 기부 상태는 예시입니다." />}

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
            {selectedItems.length > 0 ? (
              <div className="mt-3 space-y-2">
                <ul className="space-y-1 text-sm">
                  {selectedItems.map(({ itemId, quantity }) => {
                    const item = organization.neededItems.find(({ id }) => id === itemId)
                    return (
                    <li key={itemId} className="flex justify-between gap-3">
                      <span>{item?.name ?? itemId}</span>
                      <span className="shrink-0">{quantity}{item?.unit ?? '개'}</span>
                    </li>
                    )
                  })}
                </ul>
                <p className="text-sm text-[var(--givon-muted)]">{selectedItems.length}개 품목</p>
              </div>
            ) : <p className="my-5 text-sm text-[var(--givon-muted)]">아직 선택한 물품이 없어요.</p>}
            <Button className="mt-4" type="primary" size="large" block loading={donateMutation.isPending || isPreviewing} disabled={!canDonate || result === 'unconfirmed'} onClick={handleDonate}>
              {organization.isExample ? '기부 요청 미리보기' : '기부하기'}
            </Button>
            <button type="button" className="givon-link mx-auto mt-1 block min-h-11 text-sm" onClick={() => setSelectedItems([])}>선택 초기화</button>
          </section>

          <Card className="border-[var(--givon-line)]" title={<h2 className="text-lg font-semibold">기부 상태 확인</h2>}>
            {organization.isExample ? <StatusTimeline status={exampleStatus} /> : statusQuery.isLoading ? <Spin /> : statusQuery.isError ? (
              <Alert type="error" showIcon message="기부 상태를 불러오지 못했습니다." action={<Button size="small" onClick={() => void statusQuery.refetch()}>다시 시도</Button>} />
            ) : <StatusTimeline status={statusQuery.data} />}
          </Card>
        </aside>
      </div>

      {result === 'success' && <Alert showIcon type="success" message="기부 요청을 접수했어요." description="진행 상황은 기부 상태에서 확인할 수 있어요." />}
      {result === 'rejected' && <Alert showIcon type="error" message="기부 요청이 접수되지 않았어요." description="선택한 물품을 확인하고 다시 시도해 주세요." />}
      {result === 'unconfirmed' && <Alert showIcon type="warning" message="접수 여부를 확인하지 못했어요." description="다시 제출하기 전에 기부 상태를 확인해 주세요." />}
      {result === 'example' && <Alert showIcon type="info" message="예시 화면 · 접수 미리보기" description="실제 기부 요청이 접수되지 않았어요." />}

      <section id="organization-info" className="scroll-mt-24">
        <Card className="border-[var(--givon-line)]" title={<h2 className="text-lg font-semibold">기관 정보</h2>}>
          {organization.summary && <p className="mb-2 text-sm font-medium">{organization.summary}</p>}
          <p className="text-sm leading-relaxed text-[var(--givon-muted)]">{organization.description}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {organization.impact.map((item) => <Tag key={item}>{item}</Tag>)}
          </div>
        </Card>
      </section>

    </div>
  )
}
