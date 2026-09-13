import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ApiError } from '../../../api/client'
import {
  type ContestItem,
  fetchContestList,
  formatDateTime,
  sourceLabel,
} from '../../contest/api'
import ContestPlatformLogo from '../../contest/components/ContestPlatformLogo'
import CfRatingChart from '../components/CfRatingChart'
import { useAuth } from '../../../context/AuthContext'

function minutesUntil(iso: string): number | null {
  const t = new Date(iso).getTime()
  if (Number.isNaN(t)) return null
  return Math.max(0, Math.round((t - Date.now()) / 60000))
}

function formatMinutes(m: number | null): string {
  if (m == null) return '—'
  if (m < 60) return String(m)
  const h = Math.floor(m / 60)
  const r = m % 60
  return r ? `${h}h${r}` : `${h}h`
}

function GateArrow() {
  return (
    <svg className="gate-cta-arrow" viewBox="0 0 24 24" aria-hidden>
      <path
        d="M4 12h14M12 5l7 7-7 7"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="square"
        strokeLinejoin="miter"
      />
    </svg>
  )
}

export default function UserDashboardPage() {
  const { user } = useAuth()
  const displayName = user?.nickname || user?.username || ''
  const hasEmail = Boolean(user?.email?.trim())
  const [nextContest, setNextContest] = useState<ContestItem | null>(null)

  useEffect(() => {
    let alive = true
    void (async () => {
      try {
        const data = await fetchContestList({ status: '1', pageNum: 1, pageSize: 5 })
        if (!alive) return
        const sorted = [...data.list].sort(
          (a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime(),
        )
        setNextContest(sorted[0] ?? null)
      } catch (err) {
        if (!(err instanceof ApiError)) return
        setNextContest(null)
      }
    })()
    return () => {
      alive = false
    }
  }, [])

  const mins = useMemo(
    () => (nextContest ? minutesUntil(nextContest.startTime) : null),
    [nextContest],
  )

  return (
    <div className="page-content gate-board">
      <section className="gate-next" aria-label="下一场比赛">
        <div>
          <p className="gate-next-label">下一场比赛</p>
          {nextContest ? (
            <>
              <h1 className="gate-next-title">
                <Link to={`/contests/${nextContest.id}`} style={{ color: 'inherit', textDecoration: 'none' }}>
                  {nextContest.title}
                </Link>
              </h1>
              <p className="gate-next-meta">
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                  <ContestPlatformLogo source={nextContest.source} size={22} />
                  {sourceLabel(nextContest.source)}
                </span>
                <span>
                  开赛 <strong>{formatDateTime(nextContest.startTime)}</strong>
                </span>
                <span>你好，{displayName}</span>
              </p>
            </>
          ) : (
            <>
              <h1 className="gate-next-title">暂无即将开始的比赛</h1>
              <p className="gate-next-meta">
                <span>你好，{displayName}</span>
                <span>去赛程页查看全部平台</span>
              </p>
            </>
          )}
        </div>
        <div className="gate-next-action">
          <div className="gate-minutes" aria-label="距开赛分钟数">
            {formatMinutes(mins)}
            <small>分钟后开赛</small>
          </div>
          <Link
            to={nextContest ? `/contests/${nextContest.id}` : '/contests'}
            className="gate-cta"
          >
            {nextContest ? '去订阅' : '浏览赛程'}
            <GateArrow />
          </Link>
        </div>
      </section>

      {!hasEmail && (
        <div className="alert alert-warn">
          尚未填写邮箱，无法接收赛前提醒。
          <Link to="/profile" className="text-link-btn">
            去个人资料补充
          </Link>
        </div>
      )}

      <div className="gate-stats" aria-label="个人数据">
        <div className="gate-stat">
          <span>CF Rating</span>
          <strong>{user?.cfRating ?? 0}</strong>
        </div>
        <div className="gate-stat">
          <span>刷题数</span>
          <strong>{user?.solvedCount ?? 0}</strong>
        </div>
        <div className="gate-stat">
          <span>参赛场次</span>
          <strong>{user?.contestCount ?? 0}</strong>
        </div>
      </div>

      {(user?.cfHandle || (user?.cfRatingHistory?.length ?? 0) > 0) && (
        <CfRatingChart
          compact
          handle={user?.cfHandle}
          currentRating={user?.cfRating}
          history={user?.cfRatingHistory ?? []}
        />
      )}

      <nav className="gate-destinations" aria-label="目的地">
        <Link to="/contests" className="gate-dest">
          <span className="gate-dest-code">赛事</span>
          <div>
            <h2>赛事聚合</h2>
            <p>Codeforces、AtCoder、洛谷等 7 个平台赛程。</p>
          </div>
          <span className="gate-dest-go">
            进入 <GateArrow />
          </span>
        </Link>
        <Link to="/subscriptions" className="gate-dest">
          <span className="gate-dest-code">订阅</span>
          <div>
            <h2>我的订阅</h2>
            <p>管理 24h / 1h 赛前提醒。</p>
          </div>
          <span className="gate-dest-go">
            进入 <GateArrow />
          </span>
        </Link>
        <Link to="/social" className="gate-dest">
          <span className="gate-dest-code">社区</span>
          <div>
            <h2>讨论 · 题解 · 组队</h2>
            <p>发动态、分享题解、招募队友。</p>
          </div>
          <span className="gate-dest-go">
            进入 <GateArrow />
          </span>
        </Link>
      </nav>

      <section className="gate-howto">
        <h3>如何订阅提醒</h3>
        <ol>
          <li>在「比赛」页筛选「即将开始」</li>
          <li>点击比赛行的「订阅」，选择 24 小时 / 1 小时提醒</li>
          <li>在「订阅」页查看与管理已添加的提醒</li>
        </ol>
      </section>
    </div>
  )
}
