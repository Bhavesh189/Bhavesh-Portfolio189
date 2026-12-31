import { useEffect, useRef, useState } from 'react';
import { useInView } from 'framer-motion';
import { about, stats, profile } from '../data/content';
import Reveal from './Reveal';
import './About.css';

function StatCounter({ value, suffix, label }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-15%' });
  const [display, setDisplay] = useState(label.toLowerCase().includes('cgpa') ? value : (value.includes('.') ? '0.00' : '0'));

  useEffect(() => {
    if (!inView) return undefined;
    if (label.toLowerCase().includes('cgpa')) {
      setDisplay(value);
      return undefined;
    }
    const numeric = parseFloat(value);
    const isFloat = value.includes('.');
    let raf;
    const start = performance.now();
    const duration = 1400;
    const tick = (now) => {
      const p = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      const current = numeric * eased;
      setDisplay(isFloat ? current.toFixed(2) : String(Math.round(current)));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, value, label]);

  return (
    <div className="stat" ref={ref}>
      <div className="stat-value">
        {display}
        <span className="stat-suffix">{suffix}</span>
      </div>
      <div className="stat-label">{label}</div>
    </div>
  );
}

// Offline snapshot, shown only until the first successful API fetch.
// (Last verified from the API on 31 Dec 2026.)
const LC_FALLBACK = {
  totalSolved: 522,
  easySolved: 195,
  mediumSolved: 292,
  hardSolved: 35,
  ranking: '205,020',
  contributionPoint: 2882,
  reputation: 1286,
  totalQuestions: 4157,
  totalEasy: 983,
  totalMedium: 2168,
  totalHard: 1006,
  streak: 277,
  rating: 1611,
  badge: '200 Days Badge 2026',
  solutions: 85,
  views: '4.9K',
};

// Free LeetCode stats API (rate-limited), so the browser fetches at most
// once every 8 hours — about 3 times a day — and serves the cached copy
// from localStorage in between. If the API is unreachable the last cached
// numbers (or the snapshot above) stay on screen; nothing breaks.
const LC_USERNAME = 'bhavesh1899287';
const LC_API = `https://alfa-leetcode-api.onrender.com/${LC_USERNAME}/profile`;
const LC_CACHE_KEY = 'bhavesh-leetcode-stats-v1';
const LC_CACHE_TTL_MS = 8 * 60 * 60 * 1000; // 8 hours -> max ~3 fetches/day
const LC_RETRY_MS = 60 * 60 * 1000; // after a failed fetch, wait 1h before retrying

function readLcCache() {
  try {
    const raw = window.localStorage.getItem(LC_CACHE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function writeLcCache(cache) {
  try {
    window.localStorage.setItem(LC_CACHE_KEY, JSON.stringify(cache));
  } catch {
    // Storage full/blocked - the numbers still show for this visit.
  }
}

// Current consecutive-day streak from the API submission calendar
// (keys are UTC-midnight epoch seconds).
function streakFromCalendar(calendar) {
  if (!calendar || typeof calendar !== 'object') return null;
  const days = new Set(Object.keys(calendar).map(Number).filter((t) => calendar[t] > 0));
  const DAY = 86400;
  let cursor = Math.floor(Date.now() / 1000 / DAY) * DAY;
  if (!days.has(cursor)) cursor -= DAY; // today not solved yet - streak can still be alive
  let streak = 0;
  while (days.has(cursor)) {
    streak += 1;
    cursor -= DAY;
  }
  return streak || null;
}

export default function About() {
  const [lcData, setLcData] = useState(LC_FALLBACK);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    let active = true;
    const cache = readLcCache();
    if (cache?.data) {
      setLcData((prev) => ({ ...prev, ...cache.data }));
    }
    const now = Date.now();
    const fresh = cache?.savedAt && now - cache.savedAt < LC_CACHE_TTL_MS;
    const recentlyTried = cache?.lastAttempt && now - cache.lastAttempt < LC_RETRY_MS;
    if (fresh || recentlyTried) return undefined;

    const fetchLeetCode = async () => {
      try {
        const res = await fetch(LC_API);
        if (!res.ok) throw new Error(`API responded ${res.status}`);
        const data = await res.json();
        if (!data || !(data.totalSolved > 0)) throw new Error('Unexpected API response');
        const next = {
          totalSolved: data.totalSolved,
          easySolved: data.easySolved,
          mediumSolved: data.mediumSolved,
          hardSolved: data.hardSolved,
          ranking: data.ranking != null ? Number(data.ranking).toLocaleString() : LC_FALLBACK.ranking,
          contributionPoint: data.contributionPoint,
          reputation: data.reputation,
          totalQuestions: data.totalQuestions,
          totalEasy: data.totalEasy,
          totalMedium: data.totalMedium,
          totalHard: data.totalHard,
          streak: streakFromCalendar(data.submissionCalendar) ?? LC_FALLBACK.streak,
        };
        writeLcCache({ savedAt: Date.now(), lastAttempt: Date.now(), data: next });
        if (active) setLcData((prev) => ({ ...prev, ...next }));
      } catch {
        // Keep showing the cached/snapshot numbers; just note the attempt
        // so a down API is not hammered on every page load.
        writeLcCache({ ...(cache || {}), lastAttempt: Date.now() });
      }
    };
    fetchLeetCode();
    return () => { active = false; };
  }, []);

  useEffect(() => {
    const id = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(id);
  }, []);

  // Feed the live total into the "DSA problems solved" stat counter too.
  const liveStats = stats.map(s =>
    s.label.toLowerCase().includes('dsa')
      ? { ...s, value: String(lcData.totalSolved) }
      : s
  );

  // Donut ring: proportion of each difficulty within total solved.
  const solved = lcData.easySolved + lcData.mediumSolved + lcData.hardSolved || 1;
  const easyPct = (lcData.easySolved / solved) * 100;
  const medPct = (lcData.mediumSolved / solved) * 100;
  const ringGradient = `conic-gradient(#10b981 0 ${easyPct}%, #f59e0b ${easyPct}% ${easyPct + medPct}%, #ef4444 ${easyPct + medPct}% 100%)`;

  const bars = [
    { key: 'easy', label: 'Easy', solved: lcData.easySolved, total: lcData.totalEasy },
    { key: 'medium', label: 'Medium', solved: lcData.mediumSolved, total: lcData.totalMedium },
    { key: 'hard', label: 'Hard', solved: lcData.hardSolved, total: lcData.totalHard },
  ];

  return (
    <section id="about" className="section about">
      <div className="container">
        <div className="section-head">
          <div>
            <span className="eyebrow">about</span>
            <h2 className="section-title">
              Engineer at heart, <span className="grad-text">builder</span> by habit
            </h2>
          </div>
        </div>

        <div className="about-grid">
          <div className="about-copy">
            {about.paragraphs.map((p, i) => (
              <Reveal as="p" key={i} delay={i * 0.08} className="about-p">
                {p}
              </Reveal>
            ))}
          </div>

          <Reveal className="about-card glass" delay={0.1}>
            <div className="about-card-head">
              <span className="about-card-mark">∞</span>
              <div>
                <div className="about-card-name">{profile.name}</div>
                <div className="about-card-loc">{profile.location}</div>
              </div>
            </div>
            <div className="about-stats">
              {liveStats.map((s) => (
                <StatCounter key={s.label} value={s.value} suffix={s.suffix} label={s.label} />
              ))}
            </div>

            <div className="about-leetcode">
              <div className="leetcode-title">
                <span>DSA Console (LeetCode)</span>
              </div>

              <div className="leetcode-overview">
                <div
                  className="leetcode-ring"
                  style={{ background: ringGradient }}
                  role="img"
                  aria-label={`${lcData.totalSolved} problems solved: ${lcData.easySolved} easy, ${lcData.mediumSolved} medium, ${lcData.hardSolved} hard`}
                >
                  <div className="leetcode-ring-core">
                    <span className="leetcode-ring-num">{lcData.totalSolved}</span>
                    <span className="leetcode-ring-cap">solved</span>
                  </div>
                </div>
                <div className="leetcode-bars">
                  {bars.map((b, i) => {
                    const pct = Math.min(100, (b.solved / b.total) * 100);
                    return (
                      <div className="leetcode-bar-item" key={b.key}>
                        <div className="leetcode-bar-info">
                          <span><i className={`leetcode-dot ${b.key}`} />{b.label}</span>
                          <span>{b.solved} <em>/ {b.total}</em></span>
                        </div>
                        <div className="leetcode-progress-track">
                          <div
                            className={`leetcode-progress-bar ${b.key}`}
                            style={{ width: mounted ? `${pct.toFixed(1)}%` : '0%', transitionDelay: `${0.15 + i * 0.12}s` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="leetcode-meta-stats">
                <div className="leetcode-meta-chip"><b>#{lcData.ranking}</b> Global Rank</div>
                <div className="leetcode-meta-chip"><b>{lcData.contributionPoint}</b> Contribution</div>
                <div className="leetcode-meta-chip"><b>{lcData.reputation}</b> Reputation</div>
                <div className="leetcode-meta-chip"><b>{lcData.streak}</b> Day Streak</div>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
