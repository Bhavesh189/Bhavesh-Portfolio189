import React from 'react'
import Navbar from './Navbar'
import Background from './Background'
import HomingoMeritImg from '../assets/Homingo-Merit-Certificate.jpg'
import HomingoMeritPdf from '../assets/Homingo-Certificate-of-Merit.pdf'
import HomingoParticipationPdf from '../assets/Homingo-Certificate-of-Participation.pdf'
import IIITCertificateImg from '../assets/IIIT-Delhi-Hackathon-Certificate.jpg'

const hackathons = [
  {
    id: 1,
    name: 'Homingo Hack Days — Edition 01',
    type: 'Shortlisted · Rank 107',
    hook: 'Built B0SS, an AI bug bounty agent, at a national-scale AI engineering hackathon with 6000+ participants — shortlisted in the top 179 projects and finished at rank 107 of 179 shortlisted teams.',
    para: 'B0SS hunts like a security researcher: it plans, runs recon, follows leads, proves findings and writes reports, with a hard scope check on every tool call. The project was shortlisted at Homingo Hackathon Edition 01 (2026) among the top 179 projects out of 6000+ participants, and placed 107th in the final rankings. Awarded the Certificate of Merit and Certificate of Participation, issued 21 December 2026.',
    img: HomingoMeritImg,
    actions: [
      { label: 'Certificate of Merit', href: HomingoMeritPdf },
      { label: 'Certificate of Participation', href: HomingoParticipationPdf },
      { label: 'Verify Certificate', href: 'https://hackathon.homingo.co.in/verify/HKS-26-X4KT3B' },
      { label: 'Final Rankings', href: 'https://hackathon.homingo.co.in/hackathons/edition-01/rankings' },
    ],
  },
  {
    id: 2,
    name: 'Industry Solve Hackathon 2025 — IIIT Delhi',
    type: 'Certificate of Participation',
    hook: 'Participated in an ideathon at Indraprastha Institute of Information Technology, Delhi, focused on industry-grade product engineering, modular development, system integration and deployable intelligent systems.',
    para: 'Conducted on 4th & 25th October 2025 at IIIT Delhi by the Centre for Intelligent Product Development (CiPD), Institute Innovation Council and the ECE Department. The organisers commended dedication, collaborative spirit and contribution toward solving complex engineering challenges throughout the hackathon.',
    img: IIITCertificateImg,
    actions: [
      { label: 'View Certificate', href: IIITCertificateImg },
    ],
  },
]

const Hackathons = () => {
  return (
    <div>
      <Background>
        <Navbar />
        <div className="full1">
          <div className="section-title-banner">
            <h2>Hackathons</h2>
            <p>National hackathons, shortlisted projects and verified certificates</p>
          </div>
          {hackathons.map((h) => (
            <div className="project" key={h.id}>
              <div className="project-header">
                <h1>Hackathon {h.id} : {h.name}</h1>
                <span className="project-badge">{h.type}</span>
              </div>
              <p className="project-hook">{h.hook}</p>
              <div className="detail">
                <p className="badaPara">{h.para}</p>
                <div className="project-img-wrap">
                  <img src={h.img} alt={`${h.name} certificate`} />
                </div>
              </div>
              <div className="project-actions">
                {h.actions.map((a) => (
                  <a key={a.label} href={a.href} target="_blank" rel="noopener noreferrer" className="proj-btn proj-btn-secondary">
                    <span>{a.label}</span> 📄
                  </a>
                ))}
              </div>
            </div>
          ))}
        </div>
      </Background>
    </div>
  )
}

export default Hackathons
