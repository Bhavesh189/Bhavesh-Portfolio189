import React, { useEffect, useMemo, useState } from 'react'
import './Opensource.css'

// Snapshot used only if the GitHub API is unreachable. Live data replaces it.
const FALLBACK = [{"repo": "GoogleCloudPlatform/k8s-config-connector", "number": 20157, "title": "manual-validate: connectivity test list leak check always reports zero", "url": "https://github.com/GoogleCloudPlatform/k8s-config-connector/issues/20157", "state": "open", "merged": null, "is_pr": false, "created_at": "2026-12-30"}, {"repo": "GoogleCloudPlatform/k8s-config-connector", "number": 20156, "title": "hack/manual-validate: fix connectivity test leak check", "url": "https://github.com/GoogleCloudPlatform/k8s-config-connector/pull/20156", "state": "open", "merged": false, "is_pr": true, "created_at": "2026-12-30"}, {"repo": "google/wuffs", "number": 332, "title": "gzip: concatenated streams fail with \"bad I/O position\" when fed in small chunks", "url": "https://github.com/google/wuffs/issues/332", "state": "open", "merged": null, "is_pr": false, "created_at": "2026-12-30"}, {"repo": "google/wuffs", "number": 331, "title": "std/deflate: fix concatenated gzip streams after dst compaction", "url": "https://github.com/google/wuffs/pull/331", "state": "open", "merged": false, "is_pr": true, "created_at": "2026-12-30"}, {"repo": "GoogleCloudPlatform/scion", "number": 8169, "title": "Broker budget charge ignores kubernetes.resources CPU/memory override", "url": "https://github.com/GoogleCloudPlatform/scion/issues/8169", "state": "open", "merged": null, "is_pr": false, "created_at": "2026-12-29"}, {"repo": "GoogleCloudPlatform/scion", "number": 8168, "title": "fix(hub): charge kubernetes.resources override against broker budget", "url": "https://github.com/GoogleCloudPlatform/scion/pull/8168", "state": "open", "merged": false, "is_pr": true, "created_at": "2026-12-29"}, {"repo": "googleapis/mcp-toolbox", "number": 4964, "title": "fix(tool/neo4j-execute-cypher): make Cypher classifier string-aware so comment markers in literals cannot hide writes", "url": "https://github.com/googleapis/mcp-toolbox/pull/4964", "state": "open", "merged": false, "is_pr": true, "created_at": "2026-12-29"}, {"repo": "googleapis/mcp-toolbox", "number": 4963, "title": "Cypher classifier: comment marker inside string literal hides write clauses from read-only check", "url": "https://github.com/googleapis/mcp-toolbox/issues/4963", "state": "open", "merged": null, "is_pr": false, "created_at": "2026-12-29"}, {"repo": "meshery/meshery", "number": 24603, "title": "[Docs] Fix hero logo top spacing on docs homepage", "url": "https://github.com/meshery/meshery/pull/24603", "state": "closed", "merged": true, "is_pr": true, "created_at": "2026-11-29"}, {"repo": "meshery/meshery", "number": 24572, "title": "[Docs] Follow-up to #21256: Homepage hero logo still sits almost flush against the navbar", "url": "https://github.com/meshery/meshery/issues/24572", "state": "closed", "merged": null, "is_pr": false, "created_at": "2026-11-28"}, {"repo": "blowhorn-ai/blowhorn-site", "number": 827, "title": "Fix docs sidebar active indicator spacing", "url": "https://github.com/blowhorn-ai/blowhorn-site/pull/827", "state": "closed", "merged": true, "is_pr": true, "created_at": "2026-11-27"}, {"repo": "meshery/meshery.io", "number": 3294, "title": "Fix low contrast of Subscribe button on the Blog page", "url": "https://github.com/meshery/meshery.io/pull/3294", "state": "closed", "merged": true, "is_pr": true, "created_at": "2026-11-26"}, {"repo": "meshery/meshery.io", "number": 3292, "title": "[Blog] Subscribe button text is not clearly readable", "url": "https://github.com/meshery/meshery.io/issues/3292", "state": "closed", "merged": null, "is_pr": false, "created_at": "2026-11-26"}, {"repo": "meshery/meshery", "number": 24412, "title": "[Blog] Subscribe button text is not clearly readable", "url": "https://github.com/meshery/meshery/issues/24412", "state": "closed", "merged": null, "is_pr": false, "created_at": "2026-11-26"}, {"repo": "meshery/meshery", "number": 20789, "title": "Archived v0.9 Tutorials category page has broken UI layout", "url": "https://github.com/meshery/meshery/issues/20789", "state": "open", "merged": null, "is_pr": false, "created_at": "2026-07-19"}, {"repo": "meshery/meshery", "number": 20783, "title": "fix(docs): update broken tutorial links in archived v0.9 docs", "url": "https://github.com/meshery/meshery/pull/20783", "state": "open", "merged": false, "is_pr": true, "created_at": "2026-07-18"}, {"repo": "meshery/meshery", "number": 20781, "title": "Broken Tutorials link in archived v0.9 documentation redirects to a 404 page", "url": "https://github.com/meshery/meshery/issues/20781", "state": "open", "merged": null, "is_pr": false, "created_at": "2026-07-18"}, {"repo": "meshery/meshery", "number": 20748, "title": "Bhavesh Sharma Attendance", "url": "https://github.com/meshery/meshery/pull/20748", "state": "closed", "merged": true, "is_pr": true, "created_at": "2026-07-17"}, {"repo": "meshery/meshery", "number": 20702, "title": "fix(docs): correct broken installation image references", "url": "https://github.com/meshery/meshery/pull/20702", "state": "closed", "merged": true, "is_pr": true, "created_at": "2026-07-16"}, {"repo": "meshery/meshery", "number": 20701, "title": "Broken installation image references across README and documentation", "url": "https://github.com/meshery/meshery/issues/20701", "state": "closed", "merged": null, "is_pr": false, "created_at": "2026-07-16"}, {"repo": "kubernetes/website", "number": 56491, "title": "Move security.txt to static/.well-known so Hugo serves it", "url": "https://github.com/kubernetes/website/pull/56491", "state": "closed", "merged": true, "is_pr": true, "created_at": "2026-07-14"}]


// Private security advisories I have reported. Links open for the
// reporter and maintainers while an advisory is in triage; they become
// public when the advisory is published.
const ADVISORIES = [
  {
    id: 'Bug 2112389',
    repo: 'mozilla/nss',
    title: 'ECH outer_extensions decompression matches list sentinel for type 0, producing empty SNI',
    url: 'https://bugzilla.mozilla.org/show_bug.cgi?id=2112389',
    severity: 'nosec',
    status: 'Duplicate of Bug 2090560',
    date: '2026-12-30',
  },
  {
    id: 'GHSA-36qg-9r6f-7c6v',
    repo: 'google/cybernetic-agent-governance-engine',
    title: 'Unknown-actuation reconciler settles the fiscal hold before resolving the execution ledger and ignores both results; standalone MCP server never starts the reconciler',
    url: 'https://github.com/google/cybernetic-agent-governance-engine/security/advisories/GHSA-36qg-9r6f-7c6v',
    severity: 'Moderate',
    status: 'Triage',
    date: '2026-12-30',
  },
  {
    id: 'GHSA-8836-rxmp-xcw6',
    repo: 'google/cybernetic-agent-governance-engine',
    title: 'PII scrub bypass in cybernetic-agent-governance-engine',
    url: 'https://github.com/google/cybernetic-agent-governance-engine/security/advisories/GHSA-8836-rxmp-xcw6',
    severity: 'Moderate',
    status: 'Triage',
    date: '2026-12-30',
  },
]

const OWN_OWNERS = ['Bhavesh189', 'Obfinityy']
const EXCLUDED_REPOS = ['zulip/zulip']

// Some maintainers merge a pull request by applying its commits to their
// own branch and then closing the PR, so GitHub reports it as "closed"
// with no merged_at even though the patch landed (authorship preserved).
// List those here as "owner/repo#number" so they show as Merged — in the
// badge, the summary counts and the status filter alike.
const MANUALLY_MERGED = new Set([
  'libimobiledevice/libplist#379', // merged as 2626878 by nikias
])

function isMerged(item) {
  return Boolean(
    item.is_pr && (item.merged || MANUALLY_MERGED.has(`${item.repo}#${item.number}`))
  )
}

function statusOf(item) {
  if (isMerged(item)) return 'merged'
  return item.state
}

function orgOf(item) {
  return item.repo.split('/')[0]
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const MONTHS_FULL = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
]

// created_at is a full GitHub timestamp for live data
// (for example 2026-12-30T11:02:00Z). The fallback snapshot only has a
// date, so it stays date-only and no time is invented for it.
function hasTime(createdAt) {
  return createdAt.includes('T')
}

function parseTimestamp(createdAt) {
  if (hasTime(createdAt)) return new Date(createdAt)
  const [y, m, d] = createdAt.split('-').map(Number)
  return new Date(y, m - 1, d)
}

// Local calendar day (midnight) for grouping, filters and relative time.
function parseDate(createdAt) {
  const dt = parseTimestamp(createdAt)
  return new Date(dt.getFullYear(), dt.getMonth(), dt.getDate())
}

function formatDate(createdAt) {
  const dt = parseTimestamp(createdAt)
  return `${dt.getDate()} ${MONTHS[dt.getMonth()]} ${dt.getFullYear()}`
}

// Exact opening time in the visitor's local timezone, in professional
// English: "30 Dec 2026, 4:32 PM". Date-only fallback data shows no time.
function formatTimestamp(createdAt) {
  const dt = parseTimestamp(createdAt)
  const date = formatDate(createdAt)
  if (!hasTime(createdAt)) return date
  const hour24 = dt.getHours()
  const hour12 = hour24 % 12 || 12
  const minutes = String(dt.getMinutes()).padStart(2, '0')
  const meridiem = hour24 < 12 ? 'AM' : 'PM'
  return `${date}, ${hour12}:${minutes} ${meridiem}`
}

function todayStart() {
  const now = new Date()
  return new Date(now.getFullYear(), now.getMonth(), now.getDate())
}

function daysAgo(createdAt) {
  return Math.round((todayStart() - parseDate(createdAt)) / 86400000)
}

function dateStrOf(dt) {
  const pad = (n) => String(n).padStart(2, '0')
  return `${dt.getFullYear()}-${pad(dt.getMonth() + 1)}-${pad(dt.getDate())}`
}

function relativeTime(createdAt) {
  const days = daysAgo(createdAt)
  if (days <= 0) return 'Today'
  if (days === 1) return 'Yesterday'
  if (days < 30) return `${days} days ago`
  const months = Math.floor(days / 30)
  if (months < 12) return months === 1 ? '1 month ago' : `${months} months ago`
  const years = Math.floor(months / 12)
  return years === 1 ? '1 year ago' : `${years} years ago`
}

function monthKey(createdAt) {
  return dateStrOf(parseDate(createdAt)).slice(0, 7) // YYYY-MM, local time
}

function monthLabel(key) {
  const [y, m] = key.split('-').map(Number)
  return `${MONTHS_FULL[m - 1]} ${y}`
}

// Timeline bucket for a date: Today, Yesterday, This week, then month-year.
function bucketOf(createdAt) {
  const days = daysAgo(createdAt)
  if (days <= 0) return { key: 'today', label: `Today \u00b7 ${formatDate(dateStrOf(todayStart()))}` }
  if (days === 1) {
    const y = todayStart()
    y.setDate(y.getDate() - 1)
    return { key: 'yesterday', label: `Yesterday \u00b7 ${formatDate(dateStrOf(y))}` }
  }
  if (days < 7) return { key: 'this-week', label: 'This week' }
  const key = monthKey(createdAt)
  return { key, label: monthLabel(key) }
}

// --- Issue <-> PR pairing -------------------------------------------------
// A PR and an issue in the same repo belong together when the PR says
// "Fixes #N" (title or body), or their titles clearly describe the same
// thing (shared meaningful words, close in time).
const TITLE_STOPWORDS = new Set(
  ('fix fixes fixed the a an and or of to in on for with from is are was were be ' +
    'still when into after before follow up docs doc blog hack manual').split(' ')
)

function titleTokens(title) {
  return new Set(
    (title.toLowerCase().match(/[a-z0-9]+/g) || []).filter(
      (w) => w.length > 1 && !TITLE_STOPWORDS.has(w)
    )
  )
}

function pairCandidates(items) {
  const issues = items.filter((i) => !i.is_pr)
  const prs = items.filter((i) => i.is_pr)
  const candidates = []
  issues.forEach((issue) => {
    const issueTokens = titleTokens(issue.title)
    prs
      .filter((pr) => pr.repo === issue.repo)
      .forEach((pr) => {
        const refText = `${pr.title} ${pr.body || ''}`
        const explicit = new RegExp(
          `\\b(?:fix(?:e[sd])?|close[sd]?|resolve[sd]?)\\s+#${issue.number}\\b`,
          'i'
        ).test(refText)
        const prTokens = titleTokens(pr.title)
        const shared = [...issueTokens].filter((w) => prTokens.has(w)).length
        const overlap =
          issueTokens.size && prTokens.size
            ? shared / Math.min(issueTokens.size, prTokens.size)
            : 0
        const dateDiff = Math.abs(daysAgo(issue.created_at) - daysAgo(pr.created_at))
        if (explicit || (shared >= 2 && overlap >= 0.3 && dateDiff <= 21)) {
          candidates.push({
            issue,
            pr,
            score: explicit ? 2 : overlap,
            shared,
            dateDiff,
          })
        }
      })
  })
  // Best matches first; each issue/PR pairs at most once.
  return candidates.sort(
    (a, b) => b.score - a.score || b.shared - a.shared || a.dateDiff - b.dateDiff
  )
}

// Turn a flat item list into display units: issue+PR pairs and singles.
// Pairing runs on the already-filtered list, so if a filter keeps only one
// half of a pair, that half simply shows as a single card.
function buildUnits(items) {
  const used = new Set()
  const units = []
  pairCandidates(items).forEach(({ issue, pr }) => {
    if (used.has(issue.url) || used.has(pr.url)) return
    used.add(issue.url)
    used.add(pr.url)
    const times = [issue, pr].map((i) => parseTimestamp(i.created_at).getTime())
    units.push({
      key: `${issue.url}|${pr.url}`,
      repo: issue.repo,
      // A pair sorts by its newest half when newest-first, and by its
      // oldest half when oldest-first. Inside the card the issue always
      // comes first, then the pull request.
      newestAt: Math.max(...times),
      oldestAt: Math.min(...times),
      issue,
      pr,
      items: [issue, pr],
    })
  })
  items.forEach((item) => {
    if (used.has(item.url)) return
    const at = parseTimestamp(item.created_at).getTime()
    units.push({
      key: item.url,
      repo: item.repo,
      newestAt: at,
      oldestAt: at,
      item,
      items: [item],
    })
  })
  return units
}

function Card({ item }) {
  const status = statusOf(item)
  return (
    <a className="os-card" href={item.url} target="_blank" rel="noopener noreferrer">
      <div className="os-card-top">
        <span className="os-repo">{item.repo}</span>
        <span className="os-badges">
          <span className="os-badge os-type">{item.is_pr ? 'PR' : 'Issue'}</span>
          <span className={'os-badge os-' + status}>{status}</span>
        </span>
      </div>
      <div className="os-title">{item.title}</div>
      <div className="os-meta">
        #{item.number} &middot; Opened{' '}
        <time className="os-time" dateTime={item.created_at}>
          {formatTimestamp(item.created_at)}
        </time>{' '}
        &middot; {relativeTime(item.created_at)}
      </div>
    </a>
  )
}

// One row inside a pair card: its own link, its own status badge.
function PairRow({ item }) {
  const status = statusOf(item)
  const kind = item.is_pr ? 'PR' : 'Issue'
  return (
    <a
      className="os-pair-row"
      href={item.url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${kind} #${item.number}: ${item.title}`}
    >
      <span className="os-pair-main">
        <span className="os-pair-head">
          <span className="os-badge os-type">{kind} #{item.number}</span>
          <span className={'os-badge os-' + status}>{status}</span>
        </span>
        <span className="os-title">{item.title}</span>
        <span className="os-meta">
          Opened{' '}
          <time className="os-time" dateTime={item.created_at}>
            {formatTimestamp(item.created_at)}
          </time>{' '}
          &middot; {relativeTime(item.created_at)}
        </span>
      </span>
      <span className="os-pair-arrow" aria-hidden="true">&rarr;</span>
    </a>
  )
}

function PairCard({ unit }) {
  return (
    <div className="os-card os-pair-card">
      <div className="os-card-top">
        <span className="os-repo">{unit.repo}</span>
        <span className="os-badges">
          <span className="os-badge os-pair-badge">Issue + PR</span>
        </span>
      </div>
      <PairRow item={unit.issue} />
      <PairRow item={unit.pr} />
    </div>
  )
}

function UnitCard({ unit }) {
  return unit.item ? <Card item={unit.item} /> : <PairCard unit={unit} />
}

const Opensource = () => {
  const [items, setItems] = useState(FALLBACK)
  const [live, setLive] = useState(false)
  const [search, setSearch] = useState('')
  const [org, setOrg] = useState('all')
  const [type, setType] = useState('all') // all | pr | issue
  const [status, setStatus] = useState('all') // all | merged | open | closed
  const [time, setTime] = useState('all') // all | 30 | 90 | year
  const [sort, setSort] = useState('new') // new | old

  useEffect(() => {
    fetch('https://api.github.com/search/issues?q=author%3ABhavesh189%20-user%3ABhavesh189%20-org%3AObfinityy&per_page=100&sort=created&order=desc')
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((data) => {
        const external = data.items
          .map((i) => ({
            repo: i.repository_url.split('/').slice(-2).join('/'),
            number: i.number,
            title: i.title,
            url: i.html_url,
            state: i.state,
            merged: Boolean(i.pull_request && i.pull_request.merged_at),
            is_pr: Boolean(i.pull_request),
            created_at: i.created_at,
            body: i.body || '',
          }))
          .filter((i) => !OWN_OWNERS.includes(i.repo.split('/')[0]))
        if (external.length) {
          setItems(external)
          setLive(true)
        }
      })
      .catch(() => {})
  }, [])

  const visible = useMemo(
    () => items.filter((i) => !EXCLUDED_REPOS.includes(i.repo)),
    [items]
  )

  const stats = useMemo(() => {
    const prs = visible.filter((i) => i.is_pr)
    return {
      today: visible.filter((i) => daysAgo(i.created_at) <= 0).length,
      prs: prs.length,
      merged: prs.filter((i) => statusOf(i) === 'merged').length,
      open: visible.filter((i) => statusOf(i) === 'open').length,
      issues: visible.filter((i) => !i.is_pr).length,
      orgs: new Set(visible.map(orgOf)).size,
    }
  }, [visible])

  const orgOptions = useMemo(() => {
    const counts = new Map()
    visible.forEach((i) => counts.set(orgOf(i), (counts.get(orgOf(i)) || 0) + 1))
    return [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
  }, [visible])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    const now = new Date()
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
    const list = visible.filter((i) => {
      if (org !== 'all' && orgOf(i) !== org) return false
      if (type === 'pr' && !i.is_pr) return false
      if (type === 'issue' && i.is_pr) return false
      if (status !== 'all' && statusOf(i) !== status) return false
      if (time === '30' || time === '90') {
        const days = (today - parseDate(i.created_at)) / 86400000
        if (days > Number(time)) return false
      }
      if (time === 'year' && parseDate(i.created_at).getFullYear() !== now.getFullYear()) return false
      if (q && !`${i.title} ${i.repo}`.toLowerCase().includes(q)) return false
      return true
    })
    return list
  }, [visible, search, org, type, status, time])

  // Pair issues with their PRs, then sort units by exact opening time
  // (newest first by default) and bucket them: Today, Yesterday,
  // This week, then month by month.
  const groups = useMemo(() => {
    const units = buildUnits(filtered)
    const sortTime = (unit) => (sort === 'new' ? unit.newestAt : unit.oldestAt)
    units.sort((a, b) =>
      sort === 'new'
        ? sortTime(b) - sortTime(a) || a.repo.localeCompare(b.repo)
        : sortTime(a) - sortTime(b) || a.repo.localeCompare(b.repo)
    )
    const map = new Map()
    units.forEach((unit) => {
      const bucket = bucketOf(new Date(sortTime(unit)).toISOString())
      if (!map.has(bucket.key)) map.set(bucket.key, { ...bucket, units: [], count: 0 })
      const group = map.get(bucket.key)
      group.units.push(unit)
      group.count += unit.items.length
    })
    return [...map.values()]
  }, [filtered, sort])

  const filtersActive =
    search || org !== 'all' || type !== 'all' || status !== 'all' || time !== 'all'

  function clearFilters() {
    setSearch('')
    setOrg('all')
    setType('all')
    setStatus('all')
    setTime('all')
  }

  return (
    <main className="os-page">
      <div className="os-inner">
        <a className="os-back" href="/">&larr; Back to portfolio</a>
        <h1>Open Source</h1>
        <p className="os-sub">
          Pull requests and issues I have opened in other people&rsquo;s projects
          {live ? ' \u00b7 live from GitHub' : ''}.
        </p>

        <section className="os-stats" aria-label="Summary">
          <div className="os-stat os-stat-today"><strong>{stats.today}</strong><span>Today</span></div>
          <div className="os-stat"><strong>{stats.prs}</strong><span>Pull requests</span></div>
          <div className="os-stat"><strong>{stats.merged}</strong><span>Merged</span></div>
          <div className="os-stat"><strong>{stats.open}</strong><span>Open</span></div>
          <div className="os-stat"><strong>{stats.issues}</strong><span>Issues</span></div>
          <div className="os-stat"><strong>{stats.orgs}</strong><span>Organizations</span></div>
        </section>

        <section className="os-filters" aria-label="Filters">
          <input
            className="os-search"
            type="search"
            placeholder="Search title or repository..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <div className="os-selects">
            <label>
              Organization
              <select value={org} onChange={(e) => setOrg(e.target.value)}>
                <option value="all">All organizations ({visible.length})</option>
                {orgOptions.map(([name, count]) => (
                  <option key={name} value={name}>{name} ({count})</option>
                ))}
              </select>
            </label>
            <label>
              Type
              <select value={type} onChange={(e) => setType(e.target.value)}>
                <option value="all">All</option>
                <option value="pr">Pull requests</option>
                <option value="issue">Issues</option>
              </select>
            </label>
            <label>
              Status
              <select value={status} onChange={(e) => setStatus(e.target.value)}>
                <option value="all">All</option>
                <option value="merged">Merged</option>
                <option value="open">Open</option>
                <option value="closed">Closed</option>
              </select>
            </label>
            <label>
              Time
              <select value={time} onChange={(e) => setTime(e.target.value)}>
                <option value="all">All time</option>
                <option value="30">Last 30 days</option>
                <option value="90">Last 90 days</option>
                <option value="year">This year</option>
              </select>
            </label>
            <label>
              Sort
              <select value={sort} onChange={(e) => setSort(e.target.value)}>
                <option value="new">Newest first</option>
                <option value="old">Oldest first</option>
              </select>
            </label>
          </div>
          <div className="os-result-row">
            <span>
              Showing {filtered.length} of {visible.length}
            </span>
            {filtersActive && (
              <button type="button" className="os-clear" onClick={clearFilters}>
                Clear filters
              </button>
            )}
          </div>
        </section>


        <section className="os-group">
          <h2>
            Security Advisories
            <span className="os-group-count">
              {ADVISORIES.length} {ADVISORIES.length === 1 ? 'advisory' : 'advisories'}
            </span>
          </h2>
          <div className="os-grid">
            {ADVISORIES.map((a) => (
              <a className="os-card" key={a.id} href={a.url} target="_blank" rel="noopener noreferrer">
                <div className="os-card-top">
                  <span className="os-repo">{a.repo}</span>
                  <span className="os-badge os-open">{a.status}</span>
                </div>
                <div className="os-title">{a.title}</div>
                <div className="os-meta">{a.id} &middot; {a.severity} &middot; {formatDate(a.date)}</div>
              </a>
            ))}
          </div>
        </section>

        {groups.length === 0 ? (
          <p className="os-empty">Nothing matches these filters. Try clearing them.</p>
        ) : (
          groups.map((group) => (
            <section key={group.key} className="os-group">
              <h2>
                {group.label}
                <span className="os-group-count">
                  {group.count} {group.count === 1 ? 'contribution' : 'contributions'}
                </span>
              </h2>
              <div className="os-grid">
                {group.units.map((unit) => <UnitCard key={unit.key} unit={unit} />)}
              </div>
            </section>
          ))
        )}
      </div>
    </main>
  )
}

export default Opensource
