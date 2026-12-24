import { NavLink } from 'react-router-dom'
import { UserListPanel } from '@/pages/admin/UserList'

export const AdminDashboard = () => (
  <div className="grid min-w-0 gap-6 md:grid-cols-[12rem_minmax(0,1fr)] md:gap-8">
    <nav aria-label="관리 메뉴" className="self-start rounded-2xl bg-[var(--givon-mint)] p-4">
      <h2 className="mb-2 font-semibold">관리 메뉴</h2>
      <NavLink to="/admin" end className="inline-flex min-h-11 w-full items-center rounded-lg bg-white px-3 text-sm font-semibold text-[var(--givon-green)]">
        사용자 관리
      </NavLink>
    </nav>
    <section aria-labelledby="admin-home-title" className="min-w-0 space-y-5">
      <p className="text-sm text-[var(--givon-muted)]">관리자 홈</p>
      <h1 id="admin-home-title" className="text-3xl font-bold">사용자 관리</h1>
      <UserListPanel />
    </section>
  </div>
)
