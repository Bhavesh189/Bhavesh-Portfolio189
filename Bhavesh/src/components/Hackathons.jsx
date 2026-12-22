import { FiAward, FiExternalLink } from 'react-icons/fi';
import Reveal from './Reveal';
import './Certifications.css';
import './Hackathons.css';

import HomingoMeritImg from '../assets/Certificates/Homingo-Merit-Certificate.jpg';
import HomingoMeritPdf from '../assets/Certificates/Homingo-Certificate-of-Merit.pdf';
import HomingoParticipationPdf from '../assets/Certificates/Homingo-Certificate-of-Participation.pdf';
import IIITCertificateImg from '../assets/Certificates/IIIT-Delhi-Hackathon-Certificate.jpg';

const hackathons = [
  {
    name: 'Homingo Hack Days — Edition 01',
    meta: 'B0SS · AI bug bounty agent · Rank 107 of 179 shortlisted · 6000+ participants',
    detail:
      'Shortlisted in the top 179 projects at a national-scale AI engineering hackathon and finished at rank 107 in the final rankings. Certificate of Merit issued 21 Dec 2026.',
    year: '2026',
    image: HomingoMeritImg,
    links: [
      { label: 'Certificate of Merit', href: HomingoMeritPdf },
      { label: 'Participation', href: HomingoParticipationPdf },
      { label: 'Verify', href: 'https://hackathon.homingo.co.in/verify/HKS-26-X4KT3B' },
      { label: 'Rankings', href: 'https://hackathon.homingo.co.in/hackathons/edition-01/rankings' },
    ],
  },
  {
    name: 'Industry Solve Hackathon 2025 — IIIT Delhi',
    meta: 'Indraprastha Institute of Information Technology, Delhi · 4th & 25th October 2025',
    detail:
      'Ideathon on industry-grade product engineering, modular development, system integration and deployable intelligent systems, by CiPD, Institute Innovation Council and ECE IIITD.',
    year: '2025',
    image: IIITCertificateImg,
    links: [{ label: 'View Certificate', href: IIITCertificateImg }],
  },
];

export default function Hackathons() {
  return (
    <section id="hackathons" className="section hackathons">
      <div className="container">
        <div className="section-head">
          <div>
            <span className="eyebrow">hackathons</span>
            <h2 className="section-title">
              Hackathons &amp; <span className="grad-text">recognition</span>
            </h2>
          </div>
          <p className="section-lead muted">
            National hackathons, a shortlisted project, and the certificates to prove it.
          </p>
        </div>

        <div className="hackathons-grid">
          {hackathons.map((h, i) => (
            <Reveal key={h.name} delay={i * 0.08}>
              <article className="hackathon-card glass">
                <a
                  className="hackathon-cert"
                  href={h.links[0].href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`View certificate for ${h.name}`}
                >
                  <img src={h.image} alt={`${h.name} certificate`} loading="lazy" />
                  <span className="hackathon-year">{h.year}</span>
                </a>
                <div className="hackathon-body">
                  <h3 className="hackathon-name">
                    <FiAward aria-hidden="true" /> {h.name}
                  </h3>
                  <p className="hackathon-meta">{h.meta}</p>
                  <p className="hackathon-detail muted">{h.detail}</p>
                  <div className="hackathon-links">
                    {h.links.map((l) => (
                      <a key={l.label} href={l.href} target="_blank" rel="noopener noreferrer">
                        {l.label} <FiExternalLink aria-hidden="true" />
                      </a>
                    ))}
                  </div>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
