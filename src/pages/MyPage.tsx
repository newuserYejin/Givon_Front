import { Alert, Button, Card, Spin, Tag, Typography, message } from 'antd'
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

  return (
    <div className="givon-account mx-auto flex w-full max-w-2xl flex-col gap-5 rounded-2xl bg-white p-5 sm:p-8">
      <section className="py-2">
        <div className="space-y-3">
          <Typography.Title level={2} className="!mb-0 !text-slate-900">
            마이페이지
          </Typography.Title>
          <p className="max-w-2xl text-sm leading-7 text-[var(--givon-muted)]">
            내 계정 정보와 로그인 상태를 확인할 수 있어요.
          </p>
        </div>
      </section>

      {meQuery.isLoading ? (
        <Card className="border border-[var(--givon-line)] bg-white">
          <div className="flex items-center gap-3 text-[var(--givon-muted)]">
            <Spin />
            <span>사용자 정보를 불러오는 중입니다.</span>
          </div>
        </Card>
      ) : meQuery.isError && !user ? (
        <Alert
          type="error"
          showIcon
          message="사용자 정보를 불러오지 못했습니다."
          description={meQuery.error instanceof Error ? meQuery.error.message : '잠시 후 다시 시도해 주세요.'}
          action={
            <Button
              size="small"
              onClick={() => {
                meQuery.refetch()
              }}
            >
              다시 시도
            </Button>
          }
        />
      ) : user ? (
        <div className="grid gap-6 md:grid-cols-[1.1fr_0.9fr]">
          <Card className="!border-0 !bg-[var(--givon-mint)]" styles={{ body: { padding: 20 } }}>
            <div className="space-y-5">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="text-sm uppercase tracking-[0.2em] text-[var(--givon-muted)]">profile</div>
                  <h3 className="mt-2 text-2xl font-semibold text-slate-900">{user.name}</h3>
                  <p className="mt-2 text-sm leading-7 text-[var(--givon-muted)]">현재 로그인한 계정 정보입니다.</p>
                </div>
                <Tag className="rounded-full border border-[var(--givon-line)] bg-white px-3 py-1 text-xs text-[var(--givon-muted)] shadow-sm">
                  {roleLabels[user.role]}
                </Tag>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-2xl border border-[var(--givon-line)] bg-white p-4 shadow-sm">
                  <div className="text-xs uppercase tracking-[0.18em] text-[var(--givon-muted)]">name</div>
                  <div className="mt-2 text-sm font-medium text-slate-900">{user.name}</div>
                </div>
                <div className="rounded-2xl border border-[var(--givon-line)] bg-white p-4 shadow-sm">
                  <div className="text-xs uppercase tracking-[0.18em] text-[var(--givon-muted)]">role</div>
                  <div className="mt-2 text-sm font-medium text-slate-900">{roleLabels[user.role]}</div>
                </div>
                <div className="rounded-2xl border border-[var(--givon-line)] bg-white p-4 shadow-sm sm:col-span-2">
                  <div className="text-xs uppercase tracking-[0.18em] text-[var(--givon-muted)]">email</div>
                  <div className="mt-2 text-sm font-medium text-slate-900">{user.email}</div>
                </div>
              </div>
            </div>
          </Card>

          <Card className="!border-0 !bg-[var(--givon-mint)]" styles={{ body: { padding: 20 } }}>
            <div className="space-y-4">
              <div>
                <div className="text-sm uppercase tracking-[0.2em] text-[var(--givon-muted)]">session</div>
                <h3 className="mt-2 text-xl font-semibold text-slate-900">로그인 상태</h3>
              </div>
              <div className="rounded-2xl border border-[var(--givon-line)] bg-white p-4 shadow-sm">
                <div className="text-sm text-[var(--givon-muted)]">인증 상태</div>
                <div className="mt-2 text-base font-semibold text-slate-900">로그인됨</div>
              </div>
              <div className="rounded-2xl border border-[var(--givon-line)] bg-white p-4 shadow-sm">
                <div className="text-sm text-[var(--givon-muted)]">조회 방식</div>
                <div className="mt-2 text-sm leading-6 text-slate-700">
                  정보 새로고침을 누르면 최신 계정 정보를 불러옵니다.
                </div>
              </div>
              <div className="flex gap-2">
                <Button
                  className="border border-[var(--givon-line)] bg-white text-slate-700 shadow-sm hover:!border-slate-300 hover:!text-slate-900"
                  onClick={() => meQuery.refetch()}
                >
                  정보 새로고침
                </Button>
                <Button
                  className="border border-[var(--givon-green)] bg-[var(--givon-green)] text-white hover:!bg-[var(--givon-green-hover)]"
                  onClick={() => {
                    logout()
                    navigate('/login')
                  }}
                >
                  로그아웃
                </Button>
              </div>
            </div>
          </Card>
        </div>
      ) : null}
    </div>
  )
}
