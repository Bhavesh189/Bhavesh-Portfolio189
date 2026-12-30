import React, { useEffect, useState } from 'react'
import Navbar from './Navbar'
import Background from './Background'
import './Opensource.css'

// Snapshot used only if the GitHub API is unreachable. Live data replaces it.
const FALLBACK = [{"repo": "GoogleCloudPlatform/k8s-config-connector", "number": 20157, "title": "manual-validate: connectivity test list leak check always reports zero", "url": "https://github.com/GoogleCloudPlatform/k8s-config-connector/issues/20157", "state": "open", "merged": null, "is_pr": false, "date": "2026-12-30"}, {"repo": "GoogleCloudPlatform/k8s-config-connector", "number": 20156, "title": "hack/manual-validate: fix connectivity test leak check", "url": "https://github.com/GoogleCloudPlatform/k8s-config-connector/pull/20156", "state": "open", "merged": false, "is_pr": true, "date": "2026-12-30"}, {"repo": "google/wuffs", "number": 332, "title": "gzip: concatenated streams fail with \"bad I/O position\" when fed in small chunks", "url": "https://github.com/google/wuffs/issues/332", "state": "open", "merged": null, "is_pr": false, "date": "2026-12-30"}, {"repo": "google/wuffs", "number": 331, "title": "std/deflate: fix concatenated gzip streams after dst compaction", "url": "https://github.com/google/wuffs/pull/331", "state": "open", "merged": false, "is_pr": true, "date": "2026-12-30"}, {"repo": "GoogleCloudPlatform/scion", "number": 8169, "title": "Broker budget charge ignores kubernetes.resources CPU/memory override", "url": "https://github.com/GoogleCloudPlatform/scion/issues/8169", "state": "open", "merged": null, "is_pr": false, "date": "2026-12-29"}, {"repo": "GoogleCloudPlatform/scion", "number": 8168, "title": "fix(hub): charge kubernetes.resources override against broker budget", "url": "https://github.com/GoogleCloudPlatform/scion/pull/8168", "state": "open", "merged": false, "is_pr": true, "date": "2026-12-29"}, {"repo": "googleapis/mcp-toolbox", "number": 4964, "title": "fix(tool/neo4j-execute-cypher): make Cypher classifier string-aware so comment markers in literals cannot hide writes", "url": "https://github.com/googleapis/mcp-toolbox/pull/4964", "state": "open", "merged": false, "is_pr": true, "date": "2026-12-29"}, {"repo": "googleapis/mcp-toolbox", "number": 4963, "title": "Cypher classifier: comment marker inside string literal hides write clauses from read-only check", "url": "https://github.com/googleapis/mcp-toolbox/issues/4963", "state": "open", "merged": null, "is_pr": false, "date": "2026-12-29"}, {"repo": "meshery/meshery", "number": 24603, "title": "[Docs] Fix hero logo top spacing on docs homepage", "url": "https://github.com/meshery/meshery/pull/24603", "state": "closed", "merged": true, "is_pr": true, "date": "2026-11-29"}, {"repo": "meshery/meshery", "number": 24572, "title": "[Docs] Follow-up to #21256: Homepage hero logo still sits almost flush against the navbar", "url": "https://github.com/meshery/meshery/issues/24572", "state": "closed", "merged": null, "is_pr": false, "date": "2026-11-28"}, {"repo": "blowhorn-ai/blowhorn-site", "number": 827, "title": "Fix docs sidebar active indicator spacing", "url": "https://github.com/blowhorn-ai/blowhorn-site/pull/827", "state": "closed", "merged": true, "is_pr": true, "date": "2026-11-27"}, {"repo": "meshery/meshery.io", "number": 3294, "title": "Fix low contrast of Subscribe button on the Blog page", "url": "https://github.com/meshery/meshery.io/pull/3294", "state": "closed", "merged": true, "is_pr": true, "date": "2026-11-26"}, {"repo": "meshery/meshery.io", "number": 3292, "title": "[Blog] Subscribe button text is not clearly readable", "url": "https://github.com/meshery/meshery.io/issues/3292", "state": "closed", "merged": null, "is_pr": false, "date": "2026-11-26"}, {"repo": "meshery/meshery", "number": 24412, "title": "[Blog] Subscribe button text is not clearly readable", "url": "https://github.com/meshery/meshery/issues/24412", "state": "closed", "merged": null, "is_pr": false, "date": "2026-11-26"}, {"repo": "meshery/meshery", "number": 20789, "title": "Archived v0.9 Tutorials category page has broken UI layout", "url": "https://github.com/meshery/meshery/issues/20789", "state": "open", "merged": null, "is_pr": false, "date": "2026-07-19"}, {"repo": "meshery/meshery", "number": 20783, "title": "fix(docs): update broken tutorial links in archived v0.9 docs", "url": "https://github.com/meshery/meshery/pull/20783", "state": "open", "merged": false, "is_pr": true, "date": "2026-07-18"}, {"repo": "meshery/meshery", "number": 20781, "title": "Broken Tutorials link in archived v0.9 documentation redirects to a 404 page", "url": "https://github.com/meshery/meshery/issues/20781", "state": "open", "merged": null, "is_pr": false, "date": "2026-07-18"}, {"repo": "meshery/meshery", "number": 20748, "title": "Bhavesh Sharma Attendance", "url": "https://github.com/meshery/meshery/pull/20748", "state": "closed", "merged": true, "is_pr": true, "date": "2026-07-17"}, {"repo": "meshery/meshery", "number": 20702, "title": "fix(docs): correct broken installation image references", "url": "https://github.com/meshery/meshery/pull/20702", "state": "closed", "merged": true, "is_pr": true, "date": "2026-07-16"}, {"repo": "meshery/meshery", "number": 20701, "title": "Broken installation image references across README and documentation", "url": "https://github.com/meshery/meshery/issues/20701", "state": "closed", "merged": null, "is_pr": false, "date": "2026-07-16"}, {"repo": "kubernetes/website", "number": 56491, "title": "Move security.txt to static/.well-known so Hugo serves it", "url": "https://github.com/kubernetes/website/pull/56491", "state": "closed", "merged": true, "is_pr": true, "date": "2026-07-14"}, {"repo": "zulip/zulip", "number": 38617, "title": "Fix channel icon spacing and remove hardcoded git push -u origin fix-channel-icon-spacing width (#34885)", "url": "https://github.com/zulip/zulip/pull/38617", "state": "closed", "merged": false, "is_pr": true, "date": "2026-03-22"}]

const OWN_OWNERS = ['Bhavesh189', 'Obfinityy']

function statusOf(item) {
  if (item.is_pr && item.merged) return 'merged'
  return item.state
}

function Card({ item }) {
  const status = statusOf(item)
  return (
    <a className="os-card" href={item.url} target="_blank" rel="noopener noreferrer">
      <div className="os-card-top">
        <span className="os-repo">{item.repo}</span>
        <span className={"os-badge os-" + status}>{status}</span>
      </div>
      <div className="os-title">{item.title}</div>
      <div className="os-meta">#{item.number} &middot; {item.date}</div>
    </a>
  )
}

const Opensource = () => {
  const [items, setItems] = useState(FALLBACK)
  const [live, setLive] = useState(false)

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
            date: i.created_at.slice(0, 10),
          }))
          .filter((i) => !OWN_OWNERS.includes(i.repo.split('/')[0]))
        if (external.length) {
          setItems(external)
          setLive(true)
        }
      })
      .catch(() => {})
  }, [])

  const prs = items.filter((i) => i.is_pr)
  const issues = items.filter((i) => !i.is_pr)
  const merged = prs.filter((i) => i.merged).length

  return (
    <div className="bg-wrapper">
      <Background />
      <Navbar />
      <main className="os-page">
        <h1>Open Source</h1>
        <p className="os-sub">
          {prs.length} pull requests ({merged} merged) &middot; {issues.length} issues
          {live ? ' \u00b7 live from GitHub' : ''}
        </p>

        <h2>Pull Requests</h2>
        <div className="os-grid">
          {prs.map((i) => <Card key={i.url} item={i} />)}
        </div>

        <h2>Issues</h2>
        <div className="os-grid">
          {issues.map((i) => <Card key={i.url} item={i} />)}
        </div>
      </main>
    </div>
  )
}

export default Opensource
