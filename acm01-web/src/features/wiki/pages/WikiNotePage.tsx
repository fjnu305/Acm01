import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useAiChat } from '../../../context/AiChatContext'
import {
  deleteWikiPage,
  fetchWikiPage,
  updateWikiPage,
  type WikiPage,
  WikiApiError,
} from '../api'

export default function WikiNotePage() {
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const path = params.get('path') ?? ''
  const wantEdit = params.get('edit') === '1'
  const [page, setPage] = useState<WikiPage | null>(null)
  const [draft, setDraft] = useState('')
  const [editing, setEditing] = useState(wantEdit)
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [saveMsg, setSaveMsg] = useState('')
  const editorRef = useRef<HTMLTextAreaElement>(null)
  const { openChat } = useAiChat()

  useEffect(() => {
    if (!path) {
      setError('缺少 path 参数')
      return
    }
    setError(null)
    setSaveMsg('')
    setEditing(wantEdit)
    fetchWikiPage(path)
      .then((p) => {
        setPage(p)
        setDraft(p.content)
      })
      .catch((e: unknown) => {
        setError(e instanceof WikiApiError ? e.message : '加载失败')
        setPage(null)
      })
  }, [path, wantEdit])

  useEffect(() => {
    if (editing && editorRef.current) {
      editorRef.current.focus()
      const len = editorRef.current.value.length
      editorRef.current.setSelectionRange(len, len)
    }
  }, [editing, page?.path])

  const clearEditQuery = () => {
    if (!params.get('edit')) return
    const next = new URLSearchParams(params)
    next.delete('edit')
    setParams(next, { replace: true })
  }

  const handleSave = async () => {
    if (!page) return
    setSaving(true)
    setSaveMsg('')
    try {
      const updated = await updateWikiPage(page.path, draft)
      setPage(updated)
      setDraft(updated.content)
      setEditing(false)
      clearEditQuery()
      setSaveMsg('已保存到本机')
    } catch (e: unknown) {
      setSaveMsg(e instanceof WikiApiError ? e.message : '保存失败')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!page) return
    const ok = window.confirm(`确定删除笔记「${page.title}」？\n\n将从本机 vault 删除文件，不可恢复。`)
    if (!ok) return
    setDeleting(true)
    try {
      await deleteWikiPage(page.path)
      navigate('/wiki', { replace: true })
    } catch (e: unknown) {
      setSaveMsg(e instanceof WikiApiError ? e.message : '删除失败')
      setDeleting(false)
    }
  }

  return (
    <div className="wiki-note">
      <div className="wiki-note-nav">
        <Link to="/wiki">← 笔记列表</Link>
        <Link to="/wiki/graph">知识图谱</Link>
        {page && !editing && (
          <button type="button" className="btn-outline btn-sm" onClick={() => setEditing(true)}>
            编辑
          </button>
        )}
        {page && editing && (
          <>
            <button
              type="button"
              className="btn-outline btn-sm"
              disabled={saving || deleting}
              onClick={() => {
                setDraft(page.content)
                setEditing(false)
                clearEditQuery()
                setSaveMsg('')
              }}
            >
              取消
            </button>
            <button
              type="button"
              className="btn-primary btn-sm"
              disabled={saving || deleting}
              onClick={() => void handleSave()}
            >
              {saving ? '保存中…' : '保存'}
            </button>
          </>
        )}
        {page && (
          <button
            type="button"
            className="btn-outline btn-sm wiki-note-delete"
            disabled={saving || deleting}
            onClick={() => void handleDelete()}
          >
            {deleting ? '删除中…' : '删除'}
          </button>
        )}
        <button type="button" className="wiki-note-ai-btn" onClick={openChat}>
          AI 对话
        </button>
      </div>
      {error && <div className="alert alert-error wiki-banner">{error}</div>}
      {saveMsg && (
        <div
          className={`alert ${saveMsg.includes('失败') ? 'alert-error' : 'alert-success'} wiki-banner`}
        >
          {saveMsg}
        </div>
      )}
      {page && (
        <article className="wiki-note-card">
          <header>
            <h2>{page.title}</h2>
            <code>{page.path}</code>
          </header>
          {editing ? (
            <textarea
              ref={editorRef}
              className="wiki-note-editor"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              rows={24}
              spellCheck={false}
              placeholder="在这里写笔记正文…"
            />
          ) : (
            <pre className="wiki-note-body">
              {page.content.trim() ? page.content : '（空笔记，点「编辑」开始写）'}
            </pre>
          )}
        </article>
      )}
    </div>
  )
}
