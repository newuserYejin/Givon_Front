import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { PublicOnlyRoute, RoleGuard } from '@/routes/RouteGuards'

const Home = lazy(() => import('@/pages/Home').then((module) => ({ default: module.Home })))
const DonationBrowse = lazy(() => import('@/pages/DonationBrowse').then((module) => ({ default: module.DonationBrowse })))
const OrgDetail = lazy(() => import('@/pages/OrgDetail').then((module) => ({ default: module.OrgDetail })))
const Login = lazy(() => import('@/pages/Login').then((module) => ({ default: module.Login })))
const MyPage = lazy(() => import('@/pages/MyPage').then((module) => ({ default: module.MyPage })))
const Register = lazy(() => import('@/pages/Register').then((module) => ({ default: module.Register })))
const AdminDashboard = lazy(() => import('@/pages/admin/Dashboard').then((module) => ({ default: module.AdminDashboard })))
const OrganizationDashboard = lazy(() => import('@/pages/organization/Dashboard').then((module) => ({ default: module.OrganizationDashboard })))

export const AppRouter = () => {
  return (
    <Suspense fallback={<p role="status">화면을 불러오는 중입니다.</p>}>
      <Routes>
        <Route path="/" element={<Navigate to="/home" replace />} />
        <Route path="/home" element={<Home />} />
        <Route path="/donate" element={<DonationBrowse />} />
        <Route
          path="/login"
          element={
            <PublicOnlyRoute>
              <Login />
            </PublicOnlyRoute>
          }
        />
        <Route
          path="/register"
          element={
            <PublicOnlyRoute>
              <Register />
            </PublicOnlyRoute>
          }
        />
        <Route
          path="/mypage"
          element={
            <RoleGuard allowedRoles={['DONOR', 'ADMIN', 'ORGANIZATION']}>
              <MyPage />
            </RoleGuard>
          }
        />
        <Route
          path="/admin"
          element={
            <RoleGuard allowedRoles={['ADMIN']}>
              <AdminDashboard />
            </RoleGuard>
          }
        />
        <Route
          path="/admin/userList"
          element={
            <RoleGuard allowedRoles={['ADMIN']}>
              <Navigate to="/admin" replace />
            </RoleGuard>
          }
        />
        <Route
          path="/organization/dashboard"
          element={
            <RoleGuard allowedRoles={['ORGANIZATION']}>
              <OrganizationDashboard />
            </RoleGuard>
          }
        />
        <Route path="/org/:id" element={<OrgDetail />} />
      </Routes>
    </Suspense>
  )
}
