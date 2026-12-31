import { useEffect, useState } from 'react';
import { FiArrowLeft, FiExternalLink, FiCheck, FiGithub } from 'react-icons/fi';
import { projects } from '../data/content';
import { navigate } from '../hooks/useRouting';
import './ProjectViewer.css';

export default function ProjectViewer({ projectId }) {
  const project = projects.find((p) => p.id === projectId);
  const rank = projects.findIndex((p) => p.id === projectId) + 1;

  // One video only, picked by device: phone -> the vertical reel,
  // laptop / big screen -> the full demo video. Listens for resize/rotation.
  const [isMobile, setIsMobile] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(max-width: 767px)').matches,
  );

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)');
    const update = () => setIsMobile(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  const watchVideo =
    project && project.videos && project.videos.length > 0
      ? (isMobile
          ? project.videos.find((v) => v.kind === 'reel')
          : project.videos.find((v) => v.kind === 'video')) || project.videos[0]
      : null;

  if (!project) {
    return (
      <div className="pv-container error-state">
        <div className="pv-error-card glass animate-fade-in">
          <h2 style={{ fontFamily: 'var(--font-display)', marginBottom: '8px' }}>Project Not Found</h2>
          <p className="muted" style={{ marginBottom: '20px' }}>The project you are looking for does not exist or has been moved.</p>
          <button
            className="pv-back-btn"
            onClick={() => navigate('/')}
            style={{ width: 'fit-content', margin: '0 auto' }}
          >
            <FiArrowLeft /> Back to Portfolio
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={`pv-container pv-detail accent-${project.accent || 'violet'}`}>
      <header className="pv-header glass">
        <div className="pv-header-left">
          <button className="pv-back-btn" onClick={() => navigate('/')} data-cursor>
            <FiArrowLeft className="back-arrow" />
            <span>Back</span>
          </button>
          <div className="pv-divider" />
          <div className="pv-info">
            <h1 className="pv-title">
              {project.name}
              <span className="pv-year">{project.year}</span>
            </h1>
            <p className="pv-blurb muted">{project.blurb}</p>
          </div>
        </div>

        <div className="pv-header-right">
          <div className="pv-tags hide-mobile">
            {project.tags.map((t) => (
              <span className="chip" key={t}>
                {t}
              </span>
            ))}
          </div>
          <a
            href={project.live}
            target="_blank"
            rel="noopener noreferrer"
            className="pv-action-btn primary"
            title="Open live site in a new tab"
            data-cursor
          >
            <span>Open Live</span>
            <FiExternalLink />
          </a>
        </div>
      </header>

      <main className="pv-detail-body">
        <section className="pv-hero">
          <span className={`pv-rank-badge rank-${rank}`}>Rank #{rank}</span>
          <h1 className="pv-hero-title">{project.name}</h1>
          <p className="pv-hero-blurb">{project.blurb}</p>
          <p className="pv-hero-detail muted">{project.detail}</p>
          <div className="pv-hero-actions">
            <a
              href={project.live}
              target="_blank"
              rel="noopener noreferrer"
              className="pv-live-btn"
              data-cursor
            >
              <span>Visit live site</span>
              <FiExternalLink />
            </a>
            {project.github && (
              <a
                href={project.github}
                target="_blank"
                rel="noopener noreferrer"
                className="pv-live-btn"
                data-cursor
              >
                <FiGithub />
                <span>View on GitHub</span>
              </a>
            )}
          </div>
        </section>

        {watchVideo && (
          <section className="pv-section pv-videos">
            <span className="pv-eyebrow">Watch</span>
            <figure className={`pv-video-item pv-video-${watchVideo.kind || 'video'}`}>
              <video src={watchVideo.src} controls preload="metadata" playsInline />
              {watchVideo.title && <figcaption>{watchVideo.title}</figcaption>}
            </figure>
          </section>
        )}

        {project.problem && (
          <section className="pv-section">
            <span className="pv-eyebrow">The problem</span>
            <p>{project.problem}</p>
          </section>
        )}

        {project.why && (
          <section className="pv-section">
            <span className="pv-eyebrow">Why I built it</span>
            <p>{project.why}</p>
          </section>
        )}

        {project.features && project.features.length > 0 && (
          <section className="pv-section">
            <span className="pv-eyebrow">What it does</span>
            <ul className="pv-features">
              {project.features.map((f) => (
                <li key={f}>
                  <FiCheck className="pv-check" />
                  <span>{f}</span>
                </li>
              ))}
            </ul>
          </section>
        )}

        {project.built && (
          <section className="pv-section">
            <span className="pv-eyebrow">How it&rsquo;s built</span>
            <p>{project.built}</p>
            <div className="pv-tags pv-tags-block">
              {project.tags.map((t) => (
                <span className="chip" key={t}>
                  {t}
                </span>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}

