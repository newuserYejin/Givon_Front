import { Button, Card, Statistic } from 'antd'
import { Link } from 'react-router-dom'
import { useAuth } from '@/hooks/useAuth'

const statistics = [
  { title: '대기 요청', value: 7 },
  { title: '진행 중', value: 3 },
  { title: '완료', value: 18 },
]

export const OrganizationDashboard = () => {
  const { user, logout } = useAuth()

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold">기관 대시보드</h1>
          {user?.name && <p className="mt-2 text-sm text-[var(--givon-muted)]">{user.name}</p>}
        </div>
        <Button type="text" onClick={logout}>로그아웃</Button>
      </div>
      <section aria-labelledby="example-statistics-title" className="space-y-4">
        <Card className="border-[var(--givon-line)]">
          <h2 id="example-statistics-title" className="text-lg font-semibold">예시 집계</h2>
          <p className="mt-2 text-sm text-[var(--givon-muted)]">아래 숫자는 실제 기관의 요청 건수가 아닙니다.</p>
        </Card>
        <div className="grid gap-4 sm:grid-cols-3">
        {statistics.map(({ title, value }) => (
          <Card key={title} className="!border-0 !bg-[var(--givon-mint)]">
            <Statistic title={title} value={value} valueStyle={{ color: 'var(--givon-green)', fontWeight: 700, fontSize: 38 }} />
          </Card>
        ))}
        </div>
      </section>
      <section className="space-y-3">
        <h2 className="text-xl font-semibold">기관 기능 바로가기</h2>
        <Link to="/home" className="givon-link inline-flex min-h-11 items-center">기부 홈 보기 →</Link>
      </section>
    </div>
  )
}
