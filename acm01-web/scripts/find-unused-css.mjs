import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const src = path.join(__dirname, '..', 'src')

function walk(dir, acc = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name)
    if (e.isDirectory() && e.name !== 'node_modules' && e.name !== 'dist') walk(p, acc)
    else if (/\.(tsx?|jsx?|css)$/.test(e.name)) acc.push(p)
  }
  return acc
}

const files = walk(src)
const cssFiles = files
  .filter((f) => f.endsWith('.css'))
  .map((f) => ({ f, n: fs.statSync(f).size }))
  .sort((a, b) => b.n - a.n)

console.log('CSS sizes:')
for (const { f, n } of cssFiles) {
  console.log(`${(n / 1024).toFixed(1)}KB\t${path.relative(src, f)}`)
}

const code = files
  .filter((f) => /\.(tsx?|jsx?)$/.test(f))
  .map((f) => fs.readFileSync(f, 'utf8'))
  .join('\n')

const skip = new Set([
  'active',
  'open',
  'show',
  'hide',
  'hidden',
  'selected',
  'disabled',
  'error',
  'success',
  'loading',
  'empty',
  'dark',
  'light',
  'sm',
  'md',
  'lg',
  'xl',
  'root',
  'app',
])

/** @type {Map<string, Set<string>>} */
const byFile = new Map()

for (const { f } of cssFiles) {
  const css = fs.readFileSync(f, 'utf8')
  const classes = new Set()
  const re = /\.([a-zA-Z_][\w-]*)/g
  let m
  while ((m = re.exec(css))) {
    if (!skip.has(m[1])) classes.add(m[1])
  }
  byFile.set(f, classes)
}

console.log('\nUnused classes by file (string not found in TS/JS):')
let total = 0
for (const [f, classes] of byFile) {
  const unused = [...classes].filter((c) => !code.includes(c)).sort()
  if (!unused.length) continue
  total += unused.length
  console.log(`\n## ${path.relative(src, f)} (${unused.length})`)
  console.log(unused.join(', '))
}
console.log(`\nTotal possibly unused: ${total}`)
