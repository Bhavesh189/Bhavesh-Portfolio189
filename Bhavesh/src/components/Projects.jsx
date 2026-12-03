import { useRef, useState } from 'react';
import { motion, useMotionValue, useSpring, useTransform, AnimatePresence } from 'framer-motion';
import { FiArrowUpRight } from 'react-icons/fi';
import { projects } from '../data/content';
import { navigate } from '../hooks/useRouting';
import Reveal from './Reveal';
import GlitchText from './GlitchText';
import './Projects.css';

function ProjectCard({ project, index, rank, featured }) {
  const ref = useRef(null);
  const mx = useMotionValue(0.5);
  const my = useMotionValue(0.5);
  const rotateX = useSpring(useTransform(my, [0, 1], [8, -8]), { stiffness: 120, damping: 20 });
  const rotateY = useSpring(useTransform(mx, [0, 1], [-8, 8]), { stiffness: 120, damping: 20 });
  const glowX = useTransform(mx, [0, 1], ['0%', '100%']);
  const glowY = useTransform(my, [0, 1], ['0%', '100%']);


  const shineBg = useTransform(
    [mx, my],
    ([xVal, yVal]) => `radial-gradient(circle at ${xVal * 100}% ${yVal * 100}%, rgba(255, 255, 255, 0.08) 0%, rgba(255, 255, 255, 0) 50%),
                       linear-gradient(${135 + xVal * 20}deg, color-mix(in srgb, var(--violet) 8%, transparent) 0%, color-mix(in srgb, var(--cyan) 8%, transparent) 50%, color-mix(in srgb, var(--pink) 8%, transparent) 100%)`
  );

  const handleMove = (e) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    mx.set((e.clientX - rect.left) / rect.width);
    my.set((e.clientY - rect.top) / rect.height);
  };
  const reset = () => {
    mx.set(0.5);
    my.set(0.5);
  };

  const handleClick = (e) => {
    if (e.metaKey || e.ctrlKey) return;
    e.preventDefault();
    navigate(`/project/${project.id}`);
  };

  return (
    <Reveal className="proj-reveal" delay={index * 0.06}>
      <motion.a
        ref={ref}
        className={`proj-card glass accent-${project.accent}${featured ? ' is-featured' : ''}`}
        href={`/project/${project.id}`}
        onClick={handleClick}
        onMouseMove={handleMove}
        onMouseLeave={reset}
        style={{ rotateX, rotateY, transformPerspective: 1000 }}
        data-cursor
      >
        <motion.span
          className="proj-glow"
          style={{ left: glowX, top: glowY }}
          aria-hidden="true"
        />
        <motion.span
          className="proj-sheen"
          style={{ background: shineBg }}
          aria-hidden="true"
        />
        <div className="proj-top">
          <span className="proj-top-left">
            <motion.span
              className={`proj-rank rank-${rank}`}
              initial={{ scale: 0, rotate: -12 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: 'spring', stiffness: 260, damping: 14, delay: 0.35 + rank * 0.12 }}
            >
              {rank === 1 ? '★ #1' : `#${rank}`}
            </motion.span>
            <span className="proj-year">{project.year}</span>
          </span>
          <span className="proj-arrow">
            <FiArrowUpRight />
          </span>
        </div>
        <h3 className="proj-name">
          <GlitchText text={project.name} />
        </h3>
        <p className="proj-blurb">{project.blurb}</p>
        <p className="proj-detail">{project.detail}</p>
        <div className="proj-tags">
          {project.tags.map((t) => (
            <span className="chip" key={t}>
              {t}
            </span>
          ))}
        </div>
      </motion.a>
    </Reveal>
  );
}

export default function Projects() {
  const [activeFilter, setActiveFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');


  const FILTERS = ['All', 'React', 'Node.js', 'REST APIs', 'Docker', 'JavaScript'];

  // Rank is the position in the projects array (1 = best). The array is
  // already rank-ordered in content.js.
  const rankOf = (project) => projects.indexOf(project) + 1;

  const filteredProjects = projects.filter((project) => {
    const matchesFilter =
      activeFilter === 'All' || project.tags.includes(activeFilter);
    const matchesSearch =
      project.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      project.tags.some((tag) => tag.toLowerCase().includes(searchQuery.toLowerCase())) ||
      project.blurb.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  // Scoreboard-style entrance: Rank 1 drops in centre first, then
  // Rank 2 / Rank 3 slide in from the sides, then the bottom row rises.
  const podiumEntrance = (rank) => {
    switch (rank) {
      case 1:
        return { initial: { opacity: 0, y: 70, scale: 0.88 }, transition: { type: 'spring', stiffness: 140, damping: 14, delay: 0.1 } };
      case 2:
        return { initial: { opacity: 0, x: -70, y: 24 }, transition: { type: 'spring', stiffness: 140, damping: 15, delay: 0.3 } };
      case 3:
        return { initial: { opacity: 0, x: 70, y: 24 }, transition: { type: 'spring', stiffness: 140, damping: 15, delay: 0.4 } };
      default:
        return { initial: { opacity: 0, y: 44 }, transition: { type: 'spring', stiffness: 140, damping: 16, delay: 0.5 + (rank - 4) * 0.12 } };
    }
  };

  // Podium layout (default view, no filter/search): top row is
  // [Rank 2] [Rank 1] [Rank 3] with Rank 1 featured in the centre,
  // second row is [Rank 4] [Rank 5] [Rank 6].
  const isPodium = activeFilter === 'All' && searchQuery.trim() === '';
  const podiumOrder = isPodium
    ? [projects[1], projects[0], projects[2], ...projects.slice(3)].filter(Boolean)
    : filteredProjects;
  const displayProjects = isPodium ? podiumOrder : filteredProjects;

  return (
    <section id="work" className="section projects">
      <div className="container">
        
        <div className="section-head-split">
          <div className="section-head">
            <div>
              <span className="eyebrow">work</span>
              <h2 className="section-title">
                Selected <span className="grad-text">projects</span>
              </h2>
            </div>
            <p className="section-lead muted">Things I&rsquo;ve shipped — each with a measurable dent.</p>
          </div>

          <div className="proj-search-bar-wrapper">
            <input
              type="text"
              placeholder="Search tech or projects..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="proj-search-input glass"
              aria-label="Search projects by technology or name"
            />
          </div>
        </div>

        {}
        <div className="proj-filters-bar">
          {FILTERS.map((f) => (
            <button
              key={f}
              onClick={() => setActiveFilter(f)}
              className={`proj-filter-btn glass ${activeFilter === f ? 'is-active' : ''}`}
            >
              {f}
            </button>
          ))}
        </div>

        {}
        <div className={isPodium ? 'proj-grid proj-podium' : 'proj-grid'}>
          <AnimatePresence mode="popLayout">
            {displayProjects.map((project, i) => {
              const rank = rankOf(project);
              const entrance = isPodium ? podiumEntrance(rank) : null;
              return (
                <motion.div
                  layout
                  initial={entrance ? entrance.initial : { opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, x: 0, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={entrance ? entrance.transition : { duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                  key={project.name}
                  style={{ display: 'flex' }}
                  className={isPodium ? `podium-slot rank-${rank}` : ''}
                >
                  <ProjectCard project={project} index={i} rank={rank} featured={isPodium && rank === 1} />
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>

        {displayProjects.length === 0 && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="proj-empty text-center muted"
          >
            No matching projects found. Try resetting the filters.
          </motion.div>
        )}

      </div>
    </section>
  );
}
