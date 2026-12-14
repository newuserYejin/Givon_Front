import { Button, Card, Space, Typography } from 'antd'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '@/hooks/useAuth'
import { useOrganizations } from '@/hooks/useOrganizations'
import { OrganizationCard } from '@/components/OrganizationCard'

export const Home = () => {
  const { data, isLoading, isError } = useOrganizations()
  const navigate = useNavigate()
  const { isAuthenticated } = useAuth()

  return (
    <div className="space-y-10">
      <section className="relative overflow-hidden rounded-[2rem] border border-slate-200 bg-white p-6 shadow-[0_18px_45px_rgba(15,23,42,0.08)] md:p-10">
        <div className="relative grid gap-8 md:grid-cols-[1.4fr_0.9fr] md:items-end">
          <div className="space-y-5">
            <Typography.Title level={1} className="!mb-0 !text-4xl !font-semibold !tracking-tight !text-slate-900 md:!text-6xl">
              따뜻한 나눔을
              <br />
              더 편하게 연결해요
            </Typography.Title>
            <p className="max-w-2xl text-base leading-8 text-slate-700 md:text-lg">
              필요한 물품을 지원하는 기부 기관을 둘러보고, 나눔에 함께할 곳을 찾아보세요.
            </p>
            <Space wrap>
              <Button
                size="large"
                type="primary"
                className="border border-slate-900 bg-slate-900 font-medium text-white shadow-sm hover:!border-slate-700 hover:!bg-slate-800"
                href="#organizations"
              >
                기부 기관 보기
              </Button>
              {isAuthenticated ? (
                <Button size="large" onClick={() => navigate('/mypage')}>
                  마이페이지
                </Button>
              ) : (
                <>
                  <Button size="large" onClick={() => navigate('/login')}>
                    로그인
                  </Button>
                  <Button size="large" onClick={() => navigate('/register')}>
                    회원가입
                  </Button>
                </>
              )}
            </Space>
          </div>
          <Card className="border border-slate-200 bg-white text-slate-900 shadow-[0_18px_45px_rgba(15,23,42,0.08)]" styles={{ body: { padding: 20 } }}>
            <div className="space-y-5">
              <div>
                <div className="text-sm text-slate-500">오늘의 나눔 현황</div>
                <div className="mt-2 text-2xl font-semibold text-slate-900">빠르게 연결되는 기부 경험</div>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                <div className="text-sm text-slate-500">활성 기관</div>
                <div className="mt-1 text-2xl font-semibold text-slate-900">{data?.length ?? '—'}</div>
              </div>
            </div>
          </Card>
        </div>
      </section>

      <section aria-label="이용 안내" className="grid gap-4 md:grid-cols-3">
        <Card title="기부 기관 둘러보기" className="border-slate-200">
          <p className="mb-3 text-sm leading-6 text-slate-600">
            현재 활동 중인 기관의 소개를 확인하고, 관심 있는 나눔을 찾아보세요.
          </p>
          <Button href="#organizations">기관 목록 보기</Button>
        </Card>
        <Card title="기부는 어떻게 전달되나요?" className="border-slate-200">
          <p className="text-sm leading-6 text-slate-600">
            기부가 접수되면 Givon이 필요한 물품을 구매하고, 물품을 받은 기관이 수령을 확인합니다.
          </p>
        </Card>
        <Card title="내 계정 확인하기" className="border-slate-200">
          <p className="mb-3 text-sm leading-6 text-slate-600">
            {isAuthenticated ? '마이페이지에서 내 계정 정보를 확인할 수 있습니다.' : '로그인하면 마이페이지에서 내 계정 정보를 확인할 수 있습니다.'}
          </p>
          {isAuthenticated && <Button onClick={() => navigate('/mypage')}>내 계정 보기</Button>}
        </Card>
      </section>

      <section id="organizations" className="scroll-mt-24 space-y-5">
        <div className="flex items-end justify-between gap-4">
          <div>
            <div className="text-sm uppercase tracking-[0.2em] text-slate-500">featured organizations</div>
            <h2 className="mt-2 text-2xl font-semibold text-slate-900">기부 기관 목록</h2>
          </div>
        </div>

        {isLoading ? (
          <div className="grid gap-5 md:grid-cols-2">
            <Card className="border border-slate-200 bg-white shadow-[0_14px_30px_rgba(15,23,42,0.06)]" styles={{ body: { padding: 24 } }}>
              불러오는 중...
            </Card>
            <Card className="border border-slate-200 bg-white shadow-[0_14px_30px_rgba(15,23,42,0.06)]" styles={{ body: { padding: 24 } }}>
              불러오는 중...
            </Card>
          </div>
        ) : isError ? (
          <Card className="border border-slate-200 bg-white text-slate-700 shadow-[0_14px_30px_rgba(15,23,42,0.06)]" styles={{ body: { padding: 24 } }}>
            기관 목록을 불러오지 못했습니다. 서버 상태를 확인해 주세요.
          </Card>
        ) : data && data.length > 0 ? (
          <div className="grid gap-5 md:grid-cols-2">
            {data.map((organization) => (
              <OrganizationCard key={organization.id} organization={organization} />
            ))}
          </div>
        ) : (
          <Card className="border border-dashed border-slate-200 bg-white text-slate-500 shadow-[0_14px_30px_rgba(15,23,42,0.06)]" styles={{ body: { padding: 24 } }}>
            표시할 기관이 없습니다.
          </Card>
        )}
      </section>
    </div>
  )
}
