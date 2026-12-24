import { Typography } from 'antd'
import { NavLink } from 'react-router-dom'
import { UserListPanel } from '@/pages/admin/UserList'

export const AdminDashboard = () => (
  <div className="mx-auto grid w-full min-w-0 max-w-6xl flex-1 grid-rows-[auto_1fr] gap-4 md:grid-cols-[13rem_minmax(0,1fr)] md:grid-rows-1 md:gap-6">
    <nav aria-label="관리 메뉴" className="self-start rounded-2xl border border-slate-200 bg-white p-3">
      <Typography.Text type="secondary" className="mb-2 block px-2 text-sm font-semibold">
        관리 메뉴
      </Typography.Text>
      <NavLink
        to="/admin"
        end
        className="block rounded-lg bg-blue-50 px-3 py-2 text-sm font-semibold text-blue-900 hover:bg-blue-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-600"
      >
        사용자 관리
      </NavLink>
    </nav>

    <section aria-labelledby="admin-home-title" className="flex min-w-0 flex-col gap-4">
      <Typography.Title id="admin-home-title" level={2} className="!mb-0 !text-slate-900">
        관리자 홈
      </Typography.Title>
      <UserListPanel />
    </section>
  </div>
)
