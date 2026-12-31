import { useState } from 'react';
import { FiDownload, FiExternalLink, FiFileText, FiCheckCircle } from 'react-icons/fi';
import resumeUrl from '../assets/Bhavesh-Sharma-Resume-2026-12-31-v2.pdf';
import resumePreview from '../assets/resume-preview-2026-12-31-v2.png';
import { semesterLabel, downloadResume } from '../lib/resume';
import { useToast } from './Toast';
import Reveal from './Reveal';
import Magnetic from './Magnetic';
import './Resume.css';

const updated = new Date().toLocaleString('en-US', { month: 'short', year: 'numeric' });
// Semester is calculated from the current moment (Sem 4 from 2 Jan 2027,
// 1:30 PM IST, then +1 every 6 months at 13:30 IST) so the site and the
// downloaded résumé never go stale.
const semester = semesterLabel();

const facts = [
  '240+ open-source contributions across 63 organizations',
  '19 merged PRs — Google (aetherux, three-live), faac, libplist, Meshery, Kubernetes',
  'Security research — 18 private GHSA advisories & VRP reports',
  '522+ LeetCode problems solved · DSA & System Design',
  'System Design & Architecture',
  'Homingo Hack Days — B0SS shortlisted, rank 107 of 179 (6000+ participants)',
  'Industry Solve Hackathon 2026 — IIIT Delhi'
];

export default function Resume() {
  const toast = useToast();
  const [generating, setGenerating] = useState(false);

  // Generate the PDF in the browser at click time so it always carries the
  // current semester. If generation fails for any reason, fall back to the
  // static PDF bundled with the site.
  const handleDownload = async () => {
    if (generating) return;
    setGenerating(true);
    try {
      await downloadResume();
      toast('Downloading résumé… ∞', 'success');
    } catch {
      const a = document.createElement('a');
      a.href = resumeUrl;
      a.download = 'Bhavesh-Sharma-Resume.pdf';
      a.click();
      toast('Downloading résumé… ∞', 'success');
    } finally {
      setGenerating(false);
    }
  };

  return (
    <section id="resume" className="section resume">
      <div className="container">
        <div className="section-head">
          <div>
            <span className="eyebrow">resume</span>
            <h2 className="section-title">
              Grab my <span className="grad-text">résumé</span>
            </h2>
          </div>
          <p className="section-lead muted">
            My résumé is a concise summary of my professional journey, highlighting my skills, experiences, and achievements.
          </p>
        </div>

        <div className="resume-grid">
          <Reveal className="resume-preview-wrap">
            <a
              href={resumeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="resume-preview-link"
              data-cursor
            >
              <img
                src={resumePreview}
                alt="Preview of Bhavesh Sharma's résumé"
                loading="lazy"
                width="820"
                height="1159"
              />
              <span className="resume-preview-badge">
                <FiExternalLink /> Open full PDF
              </span>
            </a>
          </Reveal>

          <Reveal className="resume-card glass" delay={0.1}>
            <span className="resume-icon">
              <FiFileText />
            </span>
            <h3 className="resume-card-title">Bhavesh Sharma — Résumé</h3>
            <p className="resume-card-meta">
              PDF · 1 page · {semester} · CGPA 9.22 · updated {updated}
            </p>

            <ul className="resume-facts">
              {facts.map((f) => (
                <li key={f}>
                  <FiCheckCircle /> {f}
                </li>
              ))}
            </ul>

            <div className="resume-buttons">
              <Magnetic>
                <button
                  type="button"
                  className="btn"
                  onClick={handleDownload}
                  disabled={generating}
                >
                  <FiDownload /> {generating ? 'Generating…' : 'Download CV'}
                </button>
              </Magnetic>
              <a className="btn btn-ghost" href={resumeUrl} target="_blank" rel="noopener noreferrer">
                <FiExternalLink /> Open in new tab
              </a>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
