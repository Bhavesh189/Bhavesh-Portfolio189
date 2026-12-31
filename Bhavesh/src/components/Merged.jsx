import React, { useEffect, useMemo, useState } from 'react'
import './Merged.css'

// Snapshot used only if the GitHub API is unreachable. Live data replaces it.
const FALLBACK = [{"repo": "google/three-live", "number": 549, "title": "fix(xr): let visible occluders hide bodies from near-touch taps, not just colliders", "url": "https://github.com/google/three-live/pull/549", "merged_at": "2026-12-31T16:17:52Z"}, {"repo": "google/three-live", "number": 547, "title": "fix(xr): keep one primary input source per hand per frame", "url": "https://github.com/google/three-live/pull/547", "merged_at": "2026-12-31T15:43:09Z"}, {"repo": "FFTW/fftw3", "number": 436, "title": "Reject out-of-range wisdom flags instead of aborting on import", "url": "https://github.com/FFTW/fftw3/pull/436", "merged_at": "2026-12-31T15:15:15Z"}, {"repo": "libarchive/libarchive", "number": 4100, "title": "shar: prefix leading-dash operands with ./ in generated script", "url": "https://github.com/libarchive/libarchive/pull/4100", "merged_at": "2026-12-31T15:10:23Z"}, {"repo": "libarchive/libarchive", "number": 4102, "title": "gzip: enforce FNAME/FCOMMENT length cap regardless of buffering", "url": "https://github.com/libarchive/libarchive/pull/4102", "merged_at": "2026-12-31T15:10:07Z"}, {"repo": "Matroska-Org/libmatroska", "number": 261, "title": "KaxBlock: initialise BaseBuffer and Offset in SimpleDataBuffer copy constructor", "url": "https://github.com/Matroska-Org/libmatroska/pull/261", "merged_at": "2026-12-31T10:38:21Z"}, {"repo": "Matroska-Org/libmatroska", "number": 263, "title": "[1.x] KaxBlock: initialise BaseBuffer and Offset in SimpleDataBuffer copy constructor", "url": "https://github.com/Matroska-Org/libmatroska/pull/263", "merged_at": "2026-12-31T10:38:09Z"}, {"repo": "FreewareAdvancedAudio/faac", "number": 226, "title": "frontend: refuse several input files instead of ignoring all but the first", "url": "https://github.com/FreewareAdvancedAudio/faac/pull/226", "merged_at": "2026-12-31T02:40:42Z"}, {"repo": "FreewareAdvancedAudio/faac", "number": 224, "title": "frontend: widen custom tag count/capacity to 32 bits", "url": "https://github.com/FreewareAdvancedAudio/faac/pull/224", "merged_at": "2026-12-31T02:40:12Z"}, {"repo": "FreewareAdvancedAudio/faac", "number": 222, "title": "mp4write: clear borrowed named metadata in mp4_close()", "url": "https://github.com/FreewareAdvancedAudio/faac/pull/222", "merged_at": "2026-12-31T02:39:40Z"}, {"repo": "google/three-live", "number": 540, "title": "fix(android): keep `pointerEvents: 'none'` when trait parsing falls back", "url": "https://github.com/google/three-live/pull/540", "merged_at": "2026-12-30T20:56:31Z"}, {"repo": "google/three-live", "number": 555, "title": "fix(xr): cancel pinch selects when hand input is lost, not just on null joint poses", "url": "https://github.com/google/three-live/pull/555", "merged_at": "2026-12-30T20:42:46Z"}, {"repo": "google/three-live", "number": 553, "title": "fix(xr): remove the paint stroke mesh even when cancel has no viewer", "url": "https://github.com/google/three-live/pull/553", "merged_at": "2026-12-30T20:13:42Z"}, {"repo": "google/aetherux", "number": 245, "title": "fix(flutter): spill blobs into a unique private temp dir, not fixed systemTemp/aether_blobs", "url": "https://github.com/google/aetherux/pull/245", "merged_at": "2026-12-30T17:27:25Z"}, {"repo": "google/aetherux", "number": 237, "title": "fix(router): clear native location stack on in-page/trust switch and cap location subscribers", "url": "https://github.com/google/aetherux/pull/237", "merged_at": "2026-12-30T16:46:37Z"}, {"repo": "google/aetherux", "number": 233, "title": "fix(web): bound canonical location-state serialization during traversal (shared-reference DAG)", "url": "https://github.com/google/aetherux/pull/233", "merged_at": "2026-12-30T16:31:52Z"}, {"repo": "google/three-live", "number": 538, "title": "fix(xr): discard the in-progress paint stroke on xr-select-cancel", "url": "https://github.com/google/three-live/pull/538", "merged_at": "2026-12-30T16:26:37Z"}, {"repo": "google/three-live", "number": 536, "title": "fix(xr): cancel held grabs when tracking is lost, not just on disconnect", "url": "https://github.com/google/three-live/pull/536", "merged_at": "2026-12-30T16:26:32Z"}, {"repo": "google/aetherux", "number": 239, "title": "[flutter] Pin SseClient subscription URI to the base authority", "url": "https://github.com/google/aetherux/pull/239", "merged_at": "2026-12-30T15:21:07Z"}, {"repo": "meshery/meshery", "number": 24603, "title": "[Docs] Fix hero logo top spacing on docs homepage", "url": "https://github.com/meshery/meshery/pull/24603", "merged_at": "2026-11-30T21:44:34Z"}, {"repo": "blowhorn-ai/blowhorn-site", "number": 827, "title": "Fix docs sidebar active indicator spacing", "url": "https://github.com/blowhorn-ai/blowhorn-site/pull/827", "merged_at": "2026-11-27T20:48:59Z"}, {"repo": "meshery/meshery.io", "number": 3294, "title": "Fix low contrast of Subscribe button on the Blog page", "url": "https://github.com/meshery/meshery.io/pull/3294", "merged_at": "2026-11-26T18:40:59Z"}, {"repo": "meshery/meshery", "number": 20702, "title": "fix(docs): correct broken installation image references", "url": "https://github.com/meshery/meshery/pull/20702", "merged_at": "2026-07-30T06:59:56Z"}, {"repo": "kubernetes/website", "number": 56491, "title": "Move security.txt to static/.well-known so Hugo serves it", "url": "https://github.com/kubernetes/website/pull/56491", "merged_at": "2026-07-20T22:56:13Z"}, {"repo": "meshery/meshery", "number": 20748, "title": "Bhavesh Sharma Attendance", "url": "https://github.com/meshery/meshery/pull/20748", "merged_at": "2026-07-17T14:39:28Z"}]

// Some maintainers merge a pull request by applying its commits to their
// own branch and then closing the PR, so GitHub reports it as "closed"
// with no merged_at even though the patch landed (authorship preserved).
// Same list as /opensource — keep both in sync.
const MANUALLY_MERGED = [
  {
    repo: 'libimobiledevice/libplist',
    number: 379,
    title: 'Fix size estimate underflow when writing an emptied dict/array',
    url: 'https://github.com/libimobiledevice/libplist/pull/379',
    merged_at: '2026-12-30T00:00:00Z', // merged as 2626878 by nikias
  },
]

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

function fmtDate(iso) {
  if (!iso) return ''
  const d = new Date(iso)
  return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`
}

export default function Merged() {
  const [items, setItems] = useState(() =>
    [...FALLBACK, ...MANUALLY_MERGED].sort((a, b) =>
      String(b.merged_at || '').localeCompare(String(a.merged_at || ''))
    )
  )
  const [live, setLive] = useState(false)
  const [search, setSearch] = useState('')

  useEffect(() => {
    document.title = 'Merged Pull Requests — Bhavesh Sharma'
    // Only merged PRs, personal repos excluded — same exclusions as
    // /opensource. One page of 100 is plenty for merged PRs; page
    // through anyway so nothing drops off as the count grows.
    const fetchAll = async () => {
      const base =
        'https://api.github.com/search/issues?q=author%3ABhavesh189%20is%3Apr%20is%3Amerged%20-user%3ABhavesh189%20-org%3AObfinityy&per_page=100&sort=created&order=desc'
      const all = []
      for (let page = 1; page <= 10; page += 1) {
        const r = await fetch(`${base}&page=${page}`)
        if (!r.ok) {
          if (page === 1) throw new Error(r.status)
          break
        }
        const data = await r.json()
        all.push(...data.items)
        if (all.length >= data.total_count || data.items.length < 100) break
      }
      return all
    }
    fetchAll()
      .then((allItems) => {
        const merged = allItems.map((i) => ({
          repo: i.repository_url.split('/').slice(-2).join('/'),
          number: i.number,
          title: i.title,
          url: i.html_url,
          merged_at: i.pull_request && i.pull_request.merged_at,
        }))
        const withManual = [
          ...merged,
          ...MANUALLY_MERGED.filter(
            (m) => !merged.some((i) => i.repo === m.repo && i.number === m.number)
          ),
        ].sort((a, b) => String(b.merged_at || '').localeCompare(String(a.merged_at || '')))
        if (withManual.length) {
          setItems(withManual)
          setLive(true)
        }
      })
      .catch(() => {})
  }, [])

  const orgs = useMemo(() => new Set(items.map((i) => i.repo.split('/')[0])).size, [items])
  const repos = useMemo(() => new Set(items.map((i) => i.repo)).size, [items])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return items
    return items.filter((i) => `${i.title} ${i.repo}`.toLowerCase().includes(q))
  }, [items, search])

  return (
    <div className="mg-page">
      <div className="mg-inner">
        <a className="mg-back" href="/">← Bhavesh Sharma</a>
        <h1>Merged Pull Requests</h1>
        <p className="mg-sub">
          Open-source pull requests by Bhavesh Sharma that maintainers have
          reviewed and merged — newest first.
          {live ? ' Loaded live from GitHub.' : ''}
        </p>

        <div className="mg-stats">
          <div className="mg-stat mg-stat-main">
            <strong>{items.length}</strong>
            <span>Merged PRs</span>
          </div>
          <div className="mg-stat">
            <strong>{orgs}</strong>
            <span>Organizations</span>
          </div>
          <div className="mg-stat">
            <strong>{repos}</strong>
            <span>Repositories</span>
          </div>
        </div>

        <input
          className="mg-search"
          type="search"
          placeholder="Search by project or title…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          aria-label="Search merged pull requests"
        />

        <div className="mg-list">
          {filtered.map((i) => (
            <a
              key={`${i.repo}#${i.number}`}
              className="mg-card"
              href={i.url}
              target="_blank"
              rel="noreferrer"
            >
              <div className="mg-card-top">
                <span className="mg-repo">{i.repo} #{i.number}</span>
                <span className="mg-badge">Merged</span>
              </div>
              <div className="mg-title">{i.title}</div>
              <div className="mg-date">Merged {fmtDate(i.merged_at)}</div>
            </a>
          ))}
          {filtered.length === 0 && (
            <p className="mg-empty">No merged pull requests match that search.</p>
          )}
        </div>

        <p className="mg-foot">
          Full contribution history, including open pull requests and
          security research: <a href="/opensource">/opensource</a>
        </p>
      </div>
    </div>
  )
}
