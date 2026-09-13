import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAiChat } from '../../../context/AiChatContext'
import {
  createWikiPage,
  deleteWikiPage,
  fetchWikiPages,
  type WikiPageSummary,
  WikiApiError,
} from '../api'
import { isAcmerDesktop } from '../../../desktop'

export default function WikiBrowsePage() {
  const navigate = useNavigate()
  const [pages, setPages] = useState<WikiPageSummary[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [query, setQuery] = useState('')
  const [creating, setCreating] = useState(false)
  const [createOpen, setCreateOpen] = useState(false)
  const [newTitle, setNewTitle] = useState('')
  const [createError, setCreateError] = useState('')
  const [deletingPath, setDeletingPath] = useState<string | null>(null)
  const { openChat } = useAiChat()

  const reload = useCallback(() => {
    setLoading(true)
    fetchWikiPages()
      .then((res) => setPages(res.pages))
      .catch((e: unknown) => {
        setError(e instanceof WikiApiError ? e.message : '加载笔记列表失败')
      })
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    reload()
  }, [reload])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return pages
    return pages.filter(
      (p) => p.title.toLowerCase().includes(q) || p.path.toLowerCase().includes(q),
    )
  }, [pages, query])

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    const title = newTitle.trim()
    if (!title) {
      setCreateError('请填写标题')
      return
    }
    setCreating(true)
    setCreateError('')
    try {
      const page = await createWikiPage({ title })
      setCreateOpen(false)
      setNewTitle('')
      navigate(`/wiki/note?path=${encodeURIComponent(page.path)}&edit=1`)
    } catch (err) {
      setCreateError(err instanceof WikiApiError ? err.message : '创建失败')
    } finally {
      setCreating(false)
    }
  }

  const handleDelete = async (page: WikiPageSummary) => {
    const ok = window.confirm(`确定删除笔记「${page.title}」？\n\n将从本机 vault 删除文件，不可恢复。`)
    if (!ok) return
    setDeletingPath(page.path)
    try {
      await deleteWikiPage(page.path)
      setPages((prev) => prev.filter((p) => p.path !== page.path))
    } catch (err) {
      window.alert(err instanceof WikiApiError ? err.message : '删除失败')
    } finally {
      setDeletingPath(null)
    }
  }

  return (
    <div className="wiki-browse">
      <header className="wiki-browse-head">
        <div>
          <h1>学习笔记</h1>
          <p>
            个人 vault · <code>wiki/notes/</code> 共 <strong>{pages.length}</strong> 篇
            {query.trim() ? ` · 筛选后 ${filtered.length} 篇` : ''}
            {isAcmerDesktop() ? ' · 保存后自动预编译 index / hot' : ''}
          </p>
        </div>
        <div className="wiki-browse-actions">
          <input
            type="search"
            className="wiki-browse-search"
            placeholder="搜索标题或路径…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="搜索笔记"
          />
          <button type="button" className="btn-outline" onClick={() => setCreateOpen(true)}>
            新建笔记
          </button>
          <button type="button" className="btn-primary" onClick={openChat}>
            AI 问答
          </button>
        </div>
      </header>

      {loading && <div className="wiki-browse-empty">加载中…</div>}
      {error && <div className="alert alert-error">{error}</div>}
      {!loading && !error && filtered.length === 0 && (
        <div className="wiki-browse-empty">
          {pages.length === 0
            ? '个人笔记目录还是空的。点「新建笔记」，文件会写入 vault 的 wiki/notes/，并自动更新 index.md / hot.md。'
            : '没有匹配的笔记。'}
        </div>
      )}

      {!loading && filtered.length > 0 && (
        <section className="wiki-browse-group">
          <h2>
            我的笔记
            <span>{filtered.length}</span>
          </h2>
          <ul>
            {filtered.map((page) => (
              <li key={page.path} className="wiki-browse-row">
                <Link to={`/wiki/note?path=${encodeURIComponent(page.path)}`}>
                  <span className="wiki-browse-title">{page.title}</span>
                  <code className="wiki-browse-path">{page.path}</code>
                </Link>
                <button
                  type="button"
                  className="wiki-browse-delete"
                  disabled={deletingPath === page.path}
                  onClick={() => void handleDelete(page)}
                  aria-label={`删除 ${page.title}`}
                >
                  {deletingPath === page.path ? '删除中…' : '删除'}
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      {createOpen && (
        <div className="modal-overlay" onClick={() => !creating && setCreateOpen(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <h2 style={{ margin: '0 0 8px' }}>新建笔记</h2>
            <p className="modal-meta">
              保存到本机 vault 的 <code>wiki/notes/</code>，并预编译进 index / hot，供 AI
              问答检索。
            </p>
            <form onSubmit={(e) => void handleCreate(e)}>
              <label className="form-item">
                <span>标题</span>
                <input
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="例如：二分查找笔记"
                  autoFocus
                  disabled={creating}
                />
              </label>
              {createError && (
                <div className="login-error" style={{ marginTop: 12 }}>
                  {createError}
                </div>
              )}
              <div className="modal-actions" style={{ marginTop: 16 }}>
                <button
                  type="button"
                  className="btn-outline"
                  disabled={creating}
                  onClick={() => setCreateOpen(false)}
                >
                  取消
                </button>
                <button type="submit" className="btn-primary" disabled={creating}>
                  {creating ? '创建中…' : '创建并打开'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
