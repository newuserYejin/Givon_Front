import { useState, type ReactNode } from 'react'
import { Drawer } from 'antd'
import { MenuOutlined } from '@ant-design/icons'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '@/hooks/useAuth'

const Brand = ({ onClick }: { onClick?: () => void }) => (
  <Link to="/home" onClick={onClick} className="inline-flex min-h-11 items-center font-semibold tracking-tight text-[var(--givon-ink)]" aria-label="Givon 홈">
    <span className="text-[28px] leading-none">Givon</span>
    <span aria-hidden="true" className="givon-leaf" />
  </Link>
)

export const PageShell = ({ children }: { children: ReactNode }) => {
  const navigate = useNavigate()
  const { isAuthenticated, user, logout } = useAuth()
  const [drawerOpen, setDrawerOpen] = useState(false)
  const closeDrawer = () => setDrawerOpen(false)

  const accountLinks = isAuthenticated ? [
    ...(user?.role === 'ADMIN' ? [{ to: '/admin', text: '관리자' }] : []),
    ...(user?.role === 'ORGANIZATION' ? [{ to: '/organization/dashboard', text: '기관 대시보드' }] : []),
    { to: '/mypage', text: '마이페이지' },
  ] : [
    { to: '/login', text: '로그인' },
    { to: '/register', text: '회원가입' },
  ]

  const handleLogout = () => {
    closeDrawer()
    logout()
    navigate('/home')
  }

  return (
    <div className="min-h-screen bg-[var(--givon-page)]">
      <header className="sticky top-0 z-10 border-b border-[var(--givon-line)] bg-white">
        <div className="mx-auto flex min-h-16 max-w-7xl items-center gap-8 px-4 md:px-8">
          <Brand />
          <nav aria-label="주 메뉴" className="hidden items-center gap-6 md:flex">
            <NavLink className="givon-nav-link" to="/home">홈</NavLink>
            <NavLink className="givon-nav-link" to="/donate">기부하기</NavLink>
          </nav>
          <nav aria-label="계정 메뉴" className="ml-auto hidden items-center gap-5 md:flex">
            {accountLinks.map(({ to, text }) => <NavLink key={to} className="givon-nav-link" to={to}>{text}</NavLink>)}
            {isAuthenticated && <button className="givon-nav-link" onClick={handleLogout}>로그아웃</button>}
          </nav>
          <button type="button" className="ml-auto inline-flex h-11 w-11 items-center justify-center rounded-lg text-xl md:hidden" aria-label="메뉴 열기" aria-expanded={drawerOpen} onClick={() => setDrawerOpen(true)}>
            <MenuOutlined />
          </button>
        </div>
      </header>

      <Drawer placement="left" open={drawerOpen} onClose={closeDrawer} width={280} title={<Brand onClick={closeDrawer} />} className="md:hidden">
        <nav aria-label="모바일 메뉴" className="flex flex-col gap-1">
          {[{ to: '/home', text: '홈' }, { to: '/donate', text: '기부하기' }, ...accountLinks].map(({ to, text }) => (
            <NavLink key={to} to={to} onClick={closeDrawer} className="givon-nav-link">{text}</NavLink>
          ))}
          {isAuthenticated && <button className="givon-nav-link self-start" onClick={handleLogout}>로그아웃</button>}
        </nav>
      </Drawer>

      <main className="mx-auto w-full max-w-7xl px-4 py-7 md:px-8 md:py-10">{children}</main>
    </div>
  )
}
