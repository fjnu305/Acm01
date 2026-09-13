/**
 * Remove CSS rulesets whose selectors only reference dead class names.
 * Usage: node scripts/prune-css-blocks.mjs
 */
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..')

/** @type {Record<string, string[]>} */
const DEAD = {
  'src/features/wiki/styles.css': [
    'wiki-desktop-banner',
    'wiki-browse-groups',
    'wiki-toolbar',
    'wiki-meta',
    'wiki-ask-card',
    'wiki-answer-card',
    'wiki-ask-input',
    'wiki-ask-footer',
    'wiki-mode-group',
    'wiki-mode-btn',
    'wiki-answer-body',
    'wiki-citations',
    'wiki-cite-idx',
    'wiki-cite-path',
    'wiki-hint',
    'wiki-llm-card',
    'wiki-help-block',
    'wiki-text-danger',
  ],
  'src/styles/community-ui-overrides.css': [
    'comm-search-results',
    'comm-search-hint',
    'comm-search-empty',
    'comm-search-list',
    'comm-search-hit',
    'comm-search-type',
    'comm-search-hit-body',
    'comm-search-meta',
    'type-solution',
    'type-team',
  ],
  'src/features/admin/styles.css': [
    'admin-crawl-card',
    'admin-crawl-header',
    'cf-badge',
    'admin-crawl-actions',
    'crawl-result-box',
    'crawl-result-title',
    'crawl-stats',
  ],
  'src/features/account/styles.css': [
    'login-page',
    'login-brand',
    'brand-inner',
    'brand-glow',
    'brand-tagline',
    'brand-features',
    'login-panel',
    'login-card',
    'login-header',
    'home-page',
    'home-header',
    'home-logo',
    'role-badge',
    'admin-card',
    'admin-stats',
    'stat-item',
    'home-user',
    'user-chip-btn',
    'user-chip-name',
    'home-main',
    'welcome-card',
    'welcome-label',
    'welcome-desc',
    'user-meta',
    'meta-label',
    'test-guide-card',
    'test-guide-list',
    'token-card',
    'token-card-header',
    'token-actions',
    'token-value',
    'token-hint',
    'feature-grid',
    'feature-card',
    'profile-toolbar-badge',
    'profile-public-actions',
    'profile-request-input',
    'profile-friend-badge',
    'profile-message-compose',
    'profile-rating-snapshots',
    'snapshot-platform',
    'snapshot-rank',
    'social-compose-card',
    'social-compose-form',
    'social-compose-actions',
    'social-feed-list',
    'social-post-card',
    'social-post-header',
    'social-post-time',
    'social-topic-tag',
    'social-post-content',
    'social-post-actions',
    'social-like-btn',
    'social-comments',
    'social-comment',
    'social-comment-compose',
    'social-feed-hint',
  ],
  'src/features/inbox/styles.css': [
    'im-thread-empty-inline',
    'im-sessions-actions',
    'im-icon-btn',
    'im-icon-btn-primary',
    'im-avatar-lg',
    'im-thread-empty-icon',
    'im-thread-head',
    'im-thread-head-meta',
    'im-profile-link',
    'im-compose-trigger',
    'im-thread-messages',
    'im-msg-card',
    'im-msg-card-head',
    'im-msg-link',
    'im-msg-actions',
    'im-btn-primary',
    'im-btn-ghost',
    'im-thread-compose',
    'im-chat-compose',
    'im-compose-error',
    'im-chat-thread',
    'im-chat-row',
    'im-chat-avatar',
    'im-chat-bubble',
    'im-chat-title',
    'inbox-compose-body',
  ],
  'src/features/solution/styles.css': [
    'sol-filter-bar',
    'sol-filter-label',
    'tag-filter-chips',
    'tag-filter-chip',
    'with-filter',
    'sol-grid',
    'sol-card-stripe',
    'sol-card-inner',
    'sol-card-meta',
    'sol-card-author',
    'sol-card-stats',
    'sol-stat',
    'tag-coral',
    'tag-mint',
    'tag-violet',
    'tag-amber',
    'tag-rose',
    'side-widget-list',
    'side-widget-emoji',
    'side-gradient-card',
    'article-page',
  ],
  'src/features/social/styles.css': [
    'feed-compose',
    'feed-compose-actions',
    'feed-list',
    'feed-card-header',
    'feed-card-time',
    'feed-topic',
    'feed-content',
    'feed-actions',
    'feed-action-btn',
    'feed-card-title',
    'feed-content-only',
    'feed-card-meta',
  ],
  'src/index.css': [
    'user-topbar',
    'user-topbar-inner',
    'user-brand',
    'user-nav',
    'user-nav-link',
    'user-topbar-actions',
    'user-chip',
    'user-chip-name',
    'user-main',
    'stat-value-sm',
    'user-hero-grid',
    'hero-card',
    'hero-card-muted',
    'hero-card-primary',
    'hero-cta',
    'hero-eyebrow',
    'badge-soon',
    'info-panel',
    'steps-list',
    'page-container',
    'card-list',
    'card-item',
    'card-item-head',
    'form-stack',
    'solution-content',
    'tag-row',
    'section-block',
    'member-list',
    'snippet-text',
    'notice-box',
    'template-panel',
    'chip-row',
    'inline-actions',
    'detail-description',
  ],
  'src/shared/community/styles.css': [
    'comm-stat',
    'sol-card-head',
    'sol-filter-bar',
    'sol-grid',
    'team-slot-check',
  ],
  'src/styles/luogu-theme.css': [
    'comm-subnav-hint',
    'hero-card',
    'hero-card-primary',
    'hero-cta',
    'user-main',
    'user-topbar',
  ],
  'src/features/contest/styles.css': ['radio-group', 'radio-item'],
  'src/features/team/styles.css': [
    'feed-action-btn',
    'feed-topic',
    'sol-card-author',
    'sol-card-stripe',
    'team-detail-page',
    'team-slot-empty',
    'team-status-open',
  ],
}

/**
 * Split CSS into top-level chunks (comments / @rules / rulesets).
 * @param {string} css
 */
function splitChunks(css) {
  const chunks = []
  let i = 0
  while (i < css.length) {
    if (css.startsWith('/*', i)) {
      const end = css.indexOf('*/', i + 2)
      const j = end < 0 ? css.length : end + 2
      chunks.push({ type: 'comment', text: css.slice(i, j) })
      i = j
      continue
    }
    // skip whitespace-only
    if (/\s/.test(css[i])) {
      let j = i
      while (j < css.length && /\s/.test(css[j])) j++
      chunks.push({ type: 'ws', text: css.slice(i, j) })
      i = j
      continue
    }
    // find opening brace for ruleset or @media
    const brace = css.indexOf('{', i)
    if (brace < 0) {
      chunks.push({ type: 'other', text: css.slice(i) })
      break
    }
    let depth = 0
    let j = brace
    for (; j < css.length; j++) {
      if (css[j] === '{') depth++
      else if (css[j] === '}') {
        depth--
        if (depth === 0) {
          j++
          break
        }
      }
    }
    const text = css.slice(i, j)
    const prelude = css.slice(i, brace).trim()
    chunks.push({ type: prelude.startsWith('@') ? 'atrule' : 'rule', text, prelude })
    i = j
  }
  return chunks
}

function selectorTouchesDead(prelude, deadSet) {
  // extract class names from selector list
  const classes = [...prelude.matchAll(/\.([a-zA-Z_][\w-]*)/g)].map((m) => m[1])
  if (!classes.length) return false
  // remove if ANY class in the selector is dead AND every class is either dead or a state modifier
  const modifiers = new Set(['active', 'open', 'show', 'hover', 'focus', 'disabled', 'empty', 'unread', 'mine', 'sm', 'soon', 'ok', 'cf', 'atcoder', 'luogu', 'nowcoder', 'user', 'admin', 'primary', 'danger', 'following', 'outline', 'inline', 'stranger', 'muted'])
  return classes.every((c) => deadSet.has(c) || modifiers.has(c)) && classes.some((c) => deadSet.has(c))
}

function pruneAtrule(text, deadSet) {
  // Only prune nested rules inside @media; keep the atrule if anything remains
  const open = text.indexOf('{')
  if (open < 0) return text
  const inner = text.slice(open + 1, text.lastIndexOf('}'))
  const pruned = pruneCss(inner, deadSet)
  if (!pruned.trim()) return ''
  return text.slice(0, open + 1) + pruned + '}'
}

function pruneCss(css, deadSet) {
  const chunks = splitChunks(css)
  const out = []
  for (const ch of chunks) {
    if (ch.type === 'rule') {
      if (selectorTouchesDead(ch.prelude, deadSet)) continue
      out.push(ch.text)
    } else if (ch.type === 'atrule') {
      const next = pruneAtrule(ch.text, deadSet)
      if (next) out.push(next)
    } else if (ch.type === 'comment') {
      // drop orphan section comments later via cleanup; keep for now
      out.push(ch.text)
    } else {
      out.push(ch.text)
    }
  }
  return out
    .join('')
    .replace(/\n{3,}/g, '\n\n')
    .replace(/\/\*[^*]*\*+(?:[^/*][^*]*\*+)*\/\s*(?=\/\*|$)/g, (m) => {
      // keep comments that aren't immediately before EOF only if followed by content - simplify:
      return m
    })
}

let totalRemovedEstimate = 0
for (const [rel, classes] of Object.entries(DEAD)) {
  const file = path.join(root, rel)
  const before = fs.readFileSync(file, 'utf8')
  const deadSet = new Set(classes)
  const after = pruneCss(before, deadSet).trimEnd() + '\n'
  const saved = before.length - after.length
  totalRemovedEstimate += Math.max(0, saved)
  fs.writeFileSync(file, after)
  console.log(`${rel}: ${before.length} → ${after.length} (−${saved} bytes)`)
}
console.log(`Total bytes removed: ${totalRemovedEstimate}`)
