import { NavLink, Outlet, useLocation } from 'react-router-dom'
import PageHeader from '../../../shared/ui/PageHeader'

export default function WikiLayout() {
  const { pathname } = useLocation()
  const isGraph = pathname === '/wiki/graph'
  const isBrowse = pathname === '/wiki' || pathname === '/wiki/'

  return (
    <div
      className={`page-content wiki-page${isGraph ? ' page-content-wide wiki-graph-route' : ''}${
        isBrowse ? ' page-content-wide wiki-browse-route' : ''
      }`}
    >
      {!isGraph && !isBrowse && (
        <PageHeader title="学习笔记" description="浏览本地笔记，查看知识关联图谱。" />
      )}

      <nav className="wiki-subnav" aria-label="学习笔记分区">
        <NavLink to="/wiki" end className={({ isActive }) => `wiki-subnav-link${isActive ? ' active' : ''}`}>
          笔记列表
        </NavLink>
        <NavLink
          to="/wiki/graph"
          className={({ isActive }) => `wiki-subnav-link${isActive ? ' active' : ''}`}
        >
          知识图谱
        </NavLink>
      </nav>

      <div className={isBrowse || isGraph ? 'wiki-outlet' : 'wiki-board'}>
        <Outlet />
      </div>
    </div>
  )
}
