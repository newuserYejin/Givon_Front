import { Alert, Button, Card } from 'antd'
import { CheckSquareOutlined, InboxOutlined, ShoppingCartOutlined } from '@ant-design/icons'
import { Link } from 'react-router-dom'
import { useAuth } from '@/hooks/useAuth'
import { useOrganizations } from '@/hooks/useOrganizations'
import { OrganizationCard } from '@/components/OrganizationCard'

const deliverySteps = [
  { label: '기부 접수', Icon: CheckSquareOutlined },
  { label: 'Givon 물품 구매', Icon: ShoppingCartOutlined },
  { label: '기관 수령 확인', Icon: InboxOutlined },
]

export const Home = () => {
  const { data, isLoading, isError, isFetching, refetch } = useOrganizations()
  const { isAuthenticated } = useAuth()

  return (
    <div className="space-y-8 md:space-y-10">
      <section className="grid gap-7 py-4 md:grid-cols-[1.12fr_0.88fr] md:items-center md:gap-10 md:py-8">
        <div className="space-y-5">
          <h1 className="break-keep text-[clamp(28px,5vw,44px)] font-bold leading-tight tracking-tight">
            필요한 물품을 둘러보세요
          </h1>
          <p className="max-w-xl break-keep text-base leading-relaxed">
            마음이 가는 물품을 고르면, 기관에 도착했는지 확인할 수 있어요.
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <Button size="large" href="/donate" className="!rounded-full !border-transparent !bg-[var(--givon-mint)] !font-semibold !text-[var(--givon-green)]">
              필요한 물품 둘러보기 <span aria-hidden="true">→</span>
            </Button>
            <a href="#delivery" className="inline-flex min-h-11 items-center px-2 text-sm font-medium underline underline-offset-4">
              전달 과정 보기
            </a>
          </div>
        </div>
        <div className="givon-photo givon-photo--hero min-h-44 rounded-2xl sm:min-h-60 md:min-h-72" aria-hidden="true" />
      </section>

      <section id="delivery" aria-label="기부 전달 과정" className="scroll-mt-24 rounded-2xl border border-[var(--givon-line)] bg-[var(--givon-mint)] px-4 py-5 md:px-8">
        <ol className="grid gap-5 md:grid-cols-3">
          {deliverySteps.map(({ label, Icon }) => (
            <li key={label} className="flex items-center gap-3 md:justify-center">
              <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white text-xl text-[var(--givon-green)]"><Icon /></span>
              <span className="font-semibold">{label}</span>
            </li>
          ))}
        </ol>
      </section>

      <section id="organizations" className="scroll-mt-24 space-y-4">
        <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
          <h2 className="text-2xl font-bold">기부 기관 목록</h2>
          <span className="text-sm text-[var(--givon-muted)]">활성 기관 {data?.length ?? '—'}곳</span>
        </div>

        {isLoading ? (
          <Card role="status">기관 목록을 불러오는 중입니다.</Card>
        ) : isError ? (
          <Alert type="error" showIcon message="기관 목록 조회 실패"
            description={<div className="space-y-3">
              <p>잠시 후 다시 시도해 주세요.</p>
              <Button size="large" loading={isFetching} onClick={() => void refetch()}>다시 시도</Button>
            </div>} />
        ) : data?.length ? (
          <div className="grid gap-4 md:grid-cols-2">
            {data.map((organization) => <OrganizationCard key={organization.id} organization={organization} />)}
          </div>
        ) : (
          <Card>표시할 기관이 없습니다.</Card>
        )}
      </section>

      <aside className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-[var(--givon-muted)]" aria-label="계정">
        <p>{isAuthenticated ? '마이페이지에서 내 계정 정보를 확인할 수 있습니다.' : '로그인하면 내 계정 정보를 확인할 수 있습니다.'}</p>
        {isAuthenticated ? <Link className="givon-link" to="/mypage">내 계정 보기</Link> : (
          <>
            <Link className="givon-link" to="/login">로그인</Link>
            <Link className="givon-link" to="/register">회원가입</Link>
          </>
        )}
      </aside>
    </div>
  )
}
