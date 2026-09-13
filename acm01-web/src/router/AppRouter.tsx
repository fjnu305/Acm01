import { lazy, Suspense } from 'react'
import { Navigate, Outlet, Route, Routes } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import AdminLayout from '../layouts/AdminLayout'
import CommunityLayout from '../layouts/CommunityLayout'
import UserLayout from '../layouts/UserLayout'

/** Eager: auth gate + first paint */
import LoginPage from '../features/account/pages/LoginPage'
import RegisterPage from '../features/account/pages/RegisterPage'
import UserDashboardPage from '../features/account/pages/UserDashboardPage'

const ProfileSettingsPage = lazy(() => import('../features/account/pages/ProfileSettingsPage'))
const UserProfilePage = lazy(() => import('../features/account/pages/UserProfilePage'))

const AdminCrawlLogsPage = lazy(() => import('../features/admin/pages/AdminCrawlLogsPage'))
const AdminCrawlPage = lazy(() => import('../features/admin/pages/AdminCrawlPage'))
const AdminDashboardPage = lazy(() => import('../features/admin/pages/AdminDashboardPage'))
const AdminUsersPage = lazy(() => import('../features/admin/pages/AdminUsersPage'))

const ContestDetailPage = lazy(() => import('../features/contest/pages/ContestDetailPage'))
const ContestListPage = lazy(() => import('../features/contest/pages/ContestListPage'))
const MySubscriptionsPage = lazy(() => import('../features/contest/pages/MySubscriptionsPage'))

const InboxPage = lazy(() => import('../features/inbox/pages/InboxPage'))

const MyFavoritesPage = lazy(() => import('../features/solution/pages/MyFavoritesPage'))
const SolutionDetailPage = lazy(() => import('../features/solution/pages/SolutionDetailPage'))
const SolutionEditPage = lazy(() => import('../features/solution/pages/SolutionEditPage'))
const SolutionListPage = lazy(() => import('../features/solution/pages/SolutionListPage'))

const SocialFeedPage = lazy(() => import('../features/social/pages/SocialFeedPage'))

const MyTeamsPage = lazy(() => import('../features/team/pages/MyTeamsPage'))
const TeamDetailPage = lazy(() => import('../features/team/pages/TeamDetailPage'))
const TeamListPage = lazy(() => import('../features/team/pages/TeamListPage'))
const TeamPublishPage = lazy(() => import('../features/team/pages/TeamPublishPage'))

const WikiBrowsePage = lazy(() => import('../features/wiki/pages/WikiBrowsePage'))
const WikiGraphPage = lazy(() => import('../features/wiki/pages/WikiGraphPage'))
const WikiLayout = lazy(() => import('../features/wiki/pages/WikiLayout'))
const WikiNotePage = lazy(() => import('../features/wiki/pages/WikiNotePage'))
const WikiSettingsPage = lazy(() => import('../features/wiki/pages/WikiSettingsPage'))

function BootScreen() {
  return (
    <div className="boot-screen">
      <div className="boot-spinner" />
      <p>ACMer 加载中…</p>
    </div>
  )
}

function RequireAuth({ admin }: { admin?: boolean }) {
  const { user, booting, isAdminUser } = useAuth()

  if (booting) return <BootScreen />
  if (!user) return <Navigate to="/login" replace />
  if (admin && !isAdminUser) return <Navigate to="/" replace />
  if (!admin && isAdminUser) return <Navigate to="/admin" replace />

  return <Outlet />
}

function GuestOnly() {
  const { user, booting, isAdminUser } = useAuth()

  if (booting) return <BootScreen />
  if (user) {
    return <Navigate to={isAdminUser ? '/admin' : '/'} replace />
  }

  return <Outlet />
}

export default function AppRouter() {
  return (
    <Suspense fallback={<BootScreen />}>
      <Routes>
        <Route element={<GuestOnly />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
        </Route>

        <Route element={<RequireAuth admin />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminDashboardPage />} />
            <Route path="crawl" element={<AdminCrawlPage />} />
            <Route path="contests" element={<ContestListPage mode="admin" />} />
            <Route path="logs" element={<AdminCrawlLogsPage />} />
            <Route path="users" element={<AdminUsersPage />} />
            <Route path="profile" element={<ProfileSettingsPage />} />
          </Route>
        </Route>

        <Route element={<RequireAuth />}>
          <Route element={<UserLayout />}>
            <Route index element={<UserDashboardPage />} />
            <Route path="contests" element={<ContestListPage mode="user" />} />
            <Route path="contests/:id" element={<ContestDetailPage />} />
            <Route path="subscriptions" element={<MySubscriptionsPage />} />

            <Route element={<CommunityLayout />}>
              <Route path="social" element={<SocialFeedPage />} />
              <Route path="solutions" element={<SolutionListPage />} />
              <Route path="teams" element={<TeamListPage />} />
            </Route>

            <Route path="solutions/new" element={<SolutionEditPage />} />
            <Route path="solutions/favorites" element={<MyFavoritesPage />} />
            <Route path="solutions/:id" element={<SolutionDetailPage />} />
            <Route path="teams/new" element={<TeamPublishPage />} />
            <Route path="teams/mine" element={<MyTeamsPage />} />
            <Route path="teams/:id" element={<TeamDetailPage />} />

            <Route path="search" element={<Navigate to="/solutions" replace />} />
            <Route path="community" element={<Navigate to="/social" replace />} />
            <Route path="favorites" element={<Navigate to="/solutions/favorites" replace />} />
            <Route path="my-teams" element={<Navigate to="/teams/mine" replace />} />
            <Route path="inbox" element={<InboxPage />} />
            <Route path="users/:id" element={<UserProfilePage />} />
            <Route path="profile" element={<ProfileSettingsPage />} />
            <Route path="profile/llm" element={<WikiSettingsPage />} />

            <Route path="wiki" element={<WikiLayout />}>
              <Route index element={<WikiBrowsePage />} />
              <Route path="graph" element={<WikiGraphPage />} />
              <Route path="chat" element={<Navigate to="/" replace />} />
              <Route path="note" element={<WikiNotePage />} />
            </Route>
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  )
}
