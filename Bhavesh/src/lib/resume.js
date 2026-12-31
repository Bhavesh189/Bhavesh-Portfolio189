// Dynamic résumé generation.
//
// The semester is calculated from the current moment every time the résumé
// is downloaded, so the PDF a visitor gets always shows the right semester
// without anyone having to rebuild or re-upload a static file.
//
// Timeline (Bhavesh's): Semester 3 until 2 January 2027, 1:30 PM IST.
// At exactly 2 Jan 2027 13:30 IST it becomes Semester 4, then +1 semester
// every 6 months at the same time of day — 2 Jul / 2 Jan, 13:30 IST
// (Sem 5: 2 Jul 2027, Sem 6: 2 Jan 2028, Sem 7: 2 Jul 2028,
// Sem 8: 2 Jan 2029). After Semester 8 the résumé says
// "B.Tech CSE (Graduating)".
//
// Boundaries are absolute timestamps in IST (Asia/Kolkata, UTC+05:30), so
// the change happens at the same instant for every visitor, wherever they
// are: 13:30 IST is 08:00 UTC.

const SEMESTER_BOUNDARIES = [
  { from: Date.UTC(2027, 0, 2, 8, 0, 0), semester: 4 }, // 2 Jan 2027, 13:30 IST
  { from: Date.UTC(2027, 6, 2, 8, 0, 0), semester: 5 }, // 2 Jul 2027, 13:30 IST
  { from: Date.UTC(2028, 0, 2, 8, 0, 0), semester: 6 }, // 2 Jan 2028, 13:30 IST
  { from: Date.UTC(2028, 6, 2, 8, 0, 0), semester: 7 }, // 2 Jul 2028, 13:30 IST
  { from: Date.UTC(2029, 0, 2, 8, 0, 0), semester: 8 }, // 2 Jan 2029, 13:30 IST
  { from: Date.UTC(2029, 6, 2, 8, 0, 0), semester: 9 }, // 2 Jul 2029, 13:30 IST -> Graduating
];

export function currentSemester(now = new Date()) {
  const t = now.getTime();
  let semester = 3;
  for (const boundary of SEMESTER_BOUNDARIES) {
    if (t >= boundary.from) semester = boundary.semester;
  }
  return semester;
}

export function semesterLabel(now = new Date()) {
  const sem = currentSemester(now);
  return sem > 8 ? 'B.Tech CSE (Graduating)' : `Semester ${sem}`;
}

export function resumeData(now = new Date()) {
  return {
    name: 'Bhavesh Sharma',
    title: 'Software Engineer · Backend & Full-Stack · Open Source & Security Research',
    contact:
      'Jaipur, Rajasthan, India · bhaveshyt.infinity@gmail.com · +91 63764 11796',
    links:
      'thebhavesh.online | github.com/Bhavesh189 | linkedin.com/in/bhaveshsharmainfinity',
    summary:
      `BTech in Computer Science Engineering undergraduate (CGPA 9.22/10, Bikaner Technical University); software engineer strong in DSA, system design, backend and full-stack engineering (React, Node.js/Express, MongoDB, Go). 240+ open-source contributions across 63 organizations, 19 merged PRs including Google, faac, libplist, Meshery and Kubernetes. Security researcher — 18 private GHSA advisories and VRP reports; Bugcrowd & HackerOne hunter. Creator of B0SS (Homingo Hack Days shortlist, rank 107/179). 522+ LeetCode solved.`,
    education: {
      heading: 'BTech in Computer Science Engineering, Bikaner Technical University',
      period: '2025 – June 2029',
      line: 'CGPA 9.22/10',
    },
    experience: [
      {
        role: 'Backend Engineer (Go) — Obfinity',
        period: 'Jul 2026 – Present',
        place: 'Remote',
        bullets: [
          'Building backend systems for an AI-powered cybersecurity platform in Go: REST APIs, PostgreSQL, Docker, security automation and reconnaissance orchestration.',
        ],
      },
      {
        role: 'Full Stack Web Development Intern — Kinetrexa Software Pvt. Ltd.',
        period: 'Jul 2026 – Aug 2026',
        place: 'Remote',
        bullets: [
          'Built responsive full-stack web applications with React.js and Node.js; REST API integration and database state handling.',
        ],
      },
      {
        role: 'Web Developer Intern — Squarecell Resource India Pvt. Ltd.',
        period: 'Jan 2026 – Feb 2026',
        place: 'Remote',
        bullets: [
          'Built a coding-practice platform on React.js + Node.js/Express; cut average page load time by 35%.',
          'Optimised MongoDB data pipelines and state synchronisation, reducing data-retrieval latency by 40%.',
        ],
      },
    ],
    projects: [
      {
        name: 'B0SS — AI Bug Bounty Agent',
        url: 'https://hackwithai.xyz',
        meta: '2026 · hackwithai.xyz · React, Node.js/Express, MongoDB, AI APIs',
        bullets: [
          'AI agent that plans hunts, runs recon, verifies findings and writes reports — scope-checked tool calls refuse out-of-scope targets before any request goes out.',
          'HackerOne/Bugcrowd Armory with encrypted API tokens, live hunt-steps panel, Google sign-in, UPI payments.',
        ],
      },
      {
        name: 'Bhavesh Notes — College Notes Platform',
        url: 'https://notes.thebhavesh.online',
        meta: '2026 · notes.thebhavesh.online · React, GitHub Pages, CI/CD',
        bullets: [
          'Unit-wise notes and previous-year papers for every subject and semester, used daily by classmates; access-code gate, Important Questions/Solutions cards, and a chatbot that answers from the notes.',
        ],
      },
      {
        name: 'DocAna AI — Document Assistant',
        url: 'https://bhavesh189.github.io/DocAna/',
        meta: '2025 · bhavesh189.github.io/DocAna · JavaScript, Google Gemini API, pdf.js, Jest',
        bullets: [
          'AI clinical document assistant: upload lab reports, prescriptions and discharge summaries (PDFs read in-browser with pdf.js) for plain-language summaries, key points and Q&A grounded only in the document text.',
        ],
      },
      {
        name: 'StudyTop — E-Learning Platform',
        url: 'https://study-top.vercel.app',
        meta: '2025 · study-top.vercel.app · React, Node.js/Express, MongoDB',
        bullets: [
          'Netflix-style learning platform: continue-watching, streaks, live search, certificate verifier; 98% Lighthouse.',
        ],
      },
    ],
    achievements: [
      'Open Source — 240+ contributions, 63 organizations, 19 merged PRs (Google aetherux/three-live, faac, libplist, Meshery, kubernetes/website). Record: thebhavesh.online/opensource.',
      'Security Research — 18 private GHSA advisories plus VRP reports (Google OSS VRP, Bugcrowd, vendor security teams); active Bugcrowd & HackerOne hunter.',
      'Homingo Hack Days 01 (2026) — B0SS shortlisted top 179 of 6000+ participants, rank 107/179; Certificate of Merit.',
      'Industry Solve Hackathon 2026 — IIIT Delhi; Certificate of Participation.',
      '522+ LeetCode problems solved.',
    ],
    skills: [
      ['Languages', 'C, C++, JavaScript, Go, Python, Java'],
      ['Frontend', 'React, Vite, HTML, CSS, responsive UI/UX'],
      [
        'Backend',
        'Node.js, Express.js, Java, Spring Boot, Go, REST API, JWT, MongoDB, PostgreSQL, Redis',
      ],
      [
        'DevOps & Tools',
        'Git, GitHub, CI/CD, Docker, Linux, Vercel, Render, Postman',
      ],
      [
        'Security & AI',
        'Bug bounty methodology, vulnerability research, Gemini API, AI agents',
      ],
    ],
    certifications:
      'Full Stack Web Development Internship (Kinetrexa, 2026) · Web Developer Internship + Letter of Recommendation (Squarecell, 2026) · ReactJS Foundations (ScholarHat, 2026) · Node.js Certification (Scaler, 2026) · Full Stack Development — Key Skills for 2026 (GUVI × HCL)',
  };
}

// Render the résumé into a jsPDF document (one A4 page, selectable text,
// standard headings so ATS parsers read it cleanly). The jsPDF constructor is
// passed in so this module stays dependency-free until download is clicked.
export function buildResumePdf(JsPdf, now = new Date()) {
  const d = resumeData(now);
  const doc = new JsPdf({ unit: 'pt', format: 'a4' });
  const W = doc.internal.pageSize.getWidth();
  const M = 42; // margin
  const CW = W - M * 2;
  const INK = [18, 24, 38];
  const ACCENT = [35, 72, 110]; // ink blue
  const MUTED = [90, 100, 115];
  let y = 40;

  const text = (str, x, size, style = 'normal', color = INK) => {
    doc.setFont('helvetica', style);
    doc.setFontSize(size);
    doc.setTextColor(...color);
    doc.text(str, x, y);
  };
  const wrap = (str, size, style = 'normal', color = INK, x = M, width = CW, lh = 1.32) => {
    doc.setFont('helvetica', style);
    doc.setFontSize(size);
    doc.setTextColor(...color);
    const lines = doc.splitTextToSize(str, width);
    lines.forEach((line) => {
      doc.text(line, x, y);
      y += size * lh;
    });
    return lines.length;
  };
  const section = (label) => {
    y += 5;
    doc.setDrawColor(...ACCENT);
    doc.setLineWidth(1.4);
    doc.line(M, y - 8.5, M + 14, y - 8.5);
    text(label.toUpperCase(), M + 20, 10.5, 'bold', ACCENT);
    y += 5;
    doc.setDrawColor(214, 220, 230);
    doc.setLineWidth(0.6);
    doc.line(M, y, W - M, y);
    y += 11.5;
  };
  const bullet = (str) => {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.1);
    doc.setTextColor(...ACCENT);
    doc.text('•', M + 2, y);
    wrap(str, 9.1, 'normal', INK, M + 13, CW - 13, 1.26);
    y += 1;
  };
  const entryHead = (left, right, url) => {
    text(left, M, 10.2, 'bold');
    if (url) {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10.2);
      doc.link(M, y - 10.2, doc.getTextWidth(left), 13, { url });
    }
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(...MUTED);
    doc.text(right, W - M, y, { align: 'right' });
    y += 11.5;
  };

  // Header
  text(d.name, M, 24, 'bold');
  y += 18;
  text(d.title, M, 11, 'bold', ACCENT);
  y += 15;
  text(d.contact, M, 9.2, 'normal', MUTED);
  y += 12.5;
  text(d.links, M, 9.2, 'normal', MUTED);
  y += 9;
  doc.setDrawColor(...ACCENT);
  doc.setLineWidth(2.2);
  doc.line(M, y, W - M, y);
  y += 13;

  section('Summary');
  wrap(d.summary, 9.3, 'normal', INK, M, CW, 1.32);

  section('Education');
  entryHead(d.education.heading, d.education.period);
  wrap(d.education.line, 9.3, 'normal', MUTED);

  section('Experience');
  d.experience.forEach((job) => {
    entryHead(job.role, `${job.period} · ${job.place}`);
    job.bullets.forEach(bullet);
    y += 2;
  });

  section('Projects');
  d.projects.forEach((p) => {
    entryHead(p.name, p.meta.split(' · ')[0], p.url);
    wrap(p.meta.split(' · ').slice(1).join(' · '), 8.8, 'italic', MUTED);
    y += 1;
    p.bullets.forEach(bullet);
    y += 2;
  });

  section('Hackathons & Achievements');
  d.achievements.forEach(bullet);

  section('Technical Skills');
  d.skills.forEach(([k, v]) => {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.3);
    const kw = doc.getTextWidth(`${k}: `);
    text(`${k}:`, M, 9.3, 'bold');
    wrap(v, 9.3, 'normal', INK, M + kw + 2, CW - kw - 2, 1.3);
    y += 1.5;
  });

  section('Certifications');
  wrap(d.certifications, 9.2, 'normal', INK, M, CW, 1.35);

  doc.setProperties({
    title: 'Bhavesh Sharma — Resume',
    author: 'Bhavesh Sharma',
    subject: 'Software Engineer · CGPA 9.22',
    keywords: 'Bhavesh Sharma, resume, software engineer, backend, full-stack, DSA, system design, open source, security research, Google, Meshery',
  });
  return doc;
}

// Browser entry point: lazy-load jsPDF only when someone actually downloads.
export async function downloadResume(now = new Date()) {
  const { jsPDF } = await import('jspdf');
  const doc = buildResumePdf(jsPDF, now);
  doc.save('Bhavesh-Sharma-Resume.pdf');
}
