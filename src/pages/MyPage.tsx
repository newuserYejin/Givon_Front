import { Alert, Button, Card, Spin, message } from 'antd'
import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { isAuthApiError, me } from '@/api/auth'
import { useAuth } from '@/hooks/useAuth'
import type { UserRole } from '@/types/auth'

const roleLabels: Record<UserRole, string> = {
  DONOR: '기부자',
  ADMIN: '플랫폼 관리자',
  ORGANIZATION: '기관 관리자',
}

export const MyPage = () => {
  const navigate = useNavigate()
  const { user: sessionUser, logout } = useAuth()

  const meQuery = useQuery({
    queryKey: ['auth', 'me'],
    queryFn: me,
    retry: 0,
  })

  useEffect(() => {
    if (!meQuery.error) return

    if (isAuthApiError(meQuery.error) && meQuery.error.status === 401) {
      message.error('로그인이 만료되었습니다. 다시 로그인해 주세요.')
      logout()
      navigate('/login', { replace: true })
    }
  }, [logout, meQuery.error, navigate])

  const user = meQuery.data ?? sessionUser

  const retry = () => void meQuery.refetch()
  const retryButton = <Button size="large" loading={meQuery.isFetching} onClick={retry}>다시 시도</Button>

  return (
    <div className="mx-auto w-full max-w-4xl space-y-5">
      <h1 className="text-[28px] font-bold leading-tight sm:text-[32px]">마이페이지</h1>

      {user && (
        <Card className="!border-[var(--givon-line)]" title={<h2 className="text-xl font-semibold">계정 정보</h2>}>
          <dl className="divide-y divide-[var(--givon-line)]">
            {[['이름', user.name], ['이메일', user.email], ['역할', roleLabels[user.role]]].map(([label, value]) => (
              <div key={label} className="grid min-w-0 gap-1 py-3 first:pt-0 last:pb-0 sm:grid-cols-[7rem_minmax(0,1fr)]">
                <dt className="text-sm text-[var(--givon-muted)]">{label}</dt>
                <dd className="min-w-0 font-medium [overflow-wrap:anywhere]">{value}</dd>
              </div>
            ))}
          </dl>
        </Card>
      )}

      {meQuery.isLoading && <Card role="status"><Spin /> <span>계정 정보를 불러오는 중이에요.</span></Card>}
      {meQuery.isError && (
        <Alert type="error" showIcon message="계정 정보 갱신 실패"
          description={<div className="space-y-3">
            <p>{user ? '마지막으로 확인한 계정 정보를 표시하고 있어요.' : '잠시 후 다시 시도해 주세요.'}</p>
            {retryButton}
          </div>} />
      )}
      {user && (
        <Card className="!border-[var(--givon-line)]" title={<h2 className="text-xl font-semibold">로그인 상태</h2>}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-[var(--givon-muted)]">로그인됨</p>
            <div className="flex flex-wrap gap-2">
              {!meQuery.isError && <Button size="large" loading={meQuery.isFetching} onClick={retry}>정보 새로고침</Button>}
              <Button size="large" onClick={() => { logout(); navigate('/login') }}>로그아웃</Button>
            </div>
          </div>
        </Card>
      )}
    </div>
  )
}
