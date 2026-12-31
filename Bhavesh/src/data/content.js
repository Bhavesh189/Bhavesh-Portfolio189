

export const profile = {
  name: 'Bhavesh Sharma',
  initials: 'BS',
  roles: [
    'Backend Engineer',
    'Full-Stack Engineer',
    'System Design',
    'Open-Source Contributor',
    'DSA',
  ],
  location: 'Jaipur, Rajasthan, India',
  email: 'bhaveshyt.infinity@gmail.com',
  phone: '+91 63764 11796',
  availability: 'Open to SDE & full-stack internships / roles',
  heroLine: 'Software Engineer | 240+ Open-Source Contributions | System Design & DSA',
  heroSub:
    'Backend and full-stack engineer with 240+ open-source contributions across 63 organizations, including Google. Strong in DSA, system design, and security research.',
};

export const socials = [
  { label: 'GitHub', short: 'github.com/Bhavesh189', href: 'https://github.com/Bhavesh189', icon: 'github' },
  { label: 'LinkedIn', short: 'in/bhaveshsharmainfinity', href: 'https://www.linkedin.com/in/bhaveshsharmainfinity', icon: 'linkedin' },
  { label: 'LeetCode', short: '522+ solved', href: 'https://leetcode.com/u/bhavesh1899287/', icon: 'code' },
  { label: 'Portfolio', short: 'thebhavesh.online', href: 'https://thebhavesh.online/', icon: 'globe' },
];

export const stats = [
  { value: '9.22', label: 'CGPA / 10', suffix: '' },
  { value: '522', label: 'DSA problems solved', suffix: '+' },
  { value: '6', label: 'Projects shipped', suffix: '' },
  { value: '5', label: 'Certifications', suffix: '' },
];

export const about = {
  paragraphs: [
    'I am a Computer Science undergraduate at Bikaner Technical University (CGPA 9.22) and a software engineer who builds backend and full-stack systems, contributes to open source, and hunts security bugs.',
    'My strengths are data structures & algorithms, system design, backend engineering and full-stack development. I have 240+ open-source contributions across 63 organizations — including Google — with 19 merged pull requests, alongside 522+ solved problems on LeetCode.',
    'Security research is the other half of my work: private advisories, vulnerability reports and bug bounty hunting have taught me how real systems break — and how to design them so they do not. I am looking for software engineering roles where DSA, system design and secure backend engineering matter.',
  ],
};

export const skills = [
  { group: 'Languages', items: ['C', 'C++', 'JavaScript', 'Go', 'Python', 'Java'] },
  { group: 'Frontend', items: ['React', 'Vite', 'HTML', 'CSS', 'Responsive UI/UX'] },
  { group: 'Backend', items: ['Node.js', 'Express.js', 'Java', 'Spring Boot', 'Go', 'REST API', 'JWT', 'MongoDB', 'PostgreSQL', 'Redis'] },
  { group: 'DevOps & Tools', items: ['Git', 'GitHub', 'CI/CD', 'Docker', 'Linux', 'Vercel', 'Render', 'Postman'] },
  { group: 'Security & AI', items: ['Bug Bounty Methodology', 'Vulnerability Research', 'Gemini API', 'AI Agents'] },
  { group: 'Core CS', items: ['Data Structures & Algorithms', 'System Design', 'OOP', 'DBMS', 'Operating Systems'] },
];


export const techMarquee = [
  'React', 'Node.js', 'Express', 'MongoDB', 'PostgreSQL', 'Redis', 'JavaScript',
  'Java', 'Spring Boot', 'Go', 'Python', 'C++', 'Docker', 'CI/CD', 'DSA', 'System Design',
  'Open Source', 'Security Research',
];

export const journey = [
  {
    kind: 'work',
    role: 'Backend Engineer (Go)',
    org: 'Obfinity',
    meta: 'Remote · Jul 2026 – Present',
    points: [
      "Building scalable backend systems for Obfinity's AI-powered cybersecurity platform using Go.",
      'Working on REST APIs, PostgreSQL, distributed systems, security automation, reconnaissance orchestration, and cloud-native backend architecture.',
    ],
    tags: ['Go', 'PostgreSQL', 'REST APIs', 'Distributed Systems', 'Docker', 'Linux', 'Cybersecurity', 'API Development'],
  },
  {
    kind: 'work',
    role: 'Full Stack Web Development Intern',
    org: 'Kinetrexa Software Private Limited',
    meta: 'Remote · 20 Jul 2026 – 19 Aug 2026',
    points: [
      'Engineered dynamic, responsive full-stack web applications and robust client-server interfaces using React.js and Node.js.',
      'Collaborated on real-world projects, RESTful API integrations, and database state handling during the 30-day intensive program.',
      'Demonstrated high technical proficiency and professionalism (Certificate ID: KTS00920265917).',
    ],
    tags: ['React', 'Node.js', 'Express', 'Full Stack', 'REST APIs', 'Git'],
  },
  {
    kind: 'work',
    role: 'Web Developer Intern',
    org: 'Squarecell Resource India Pvt. Ltd.',
    meta: 'Remote · 10 Jan 2026 – 13 Feb 2026',
    points: [
      'Built a scalable coding-practice platform on a React.js, Node.js and Express.js client–server architecture, cutting average page load time by 35%.',
      'Designed optimised MongoDB data pipelines with efficient state synchronisation, reducing data-retrieval latency by 40%.',
      'Shipped features in Agile sprints using Git and GitHub, supported by CI/CD workflows for reliable deployments.',
    ],
    tags: ['React', 'Node.js', 'Express', 'MongoDB', 'CI/CD'],
  },
  {
    kind: 'education',
    role: 'B.Tech, Computer Science',
    org: 'Bikaner Technical University',
    meta: 'Aug 2025 – Jun 2029 · CGPA 9.22 / 10',
    points: [
      'Coursework across data structures, algorithms, operating systems, DBMS and computer networks.',
      'Active in competitive programming and full-stack side projects outside the curriculum.',
    ],
    tags: ['DSA', 'DBMS', 'OS', 'Networks'],
  },
];

export const projects = [
  {
    id: 'B0SS',
    name: 'B0SS',
    blurb: 'An AI bug bounty agent that hunts the way a researcher does — plans the hunt, runs recon, proves findings and writes the report, all inside program scope.',
    detail:
      'Full-stack AI agent: React + Vite chat frontend with live hunt steps, Node.js backend with MongoDB, scope-checked tool calls, HackerOne/Bugcrowd Armory with encrypted tokens, and manual UPI payments. Live at hackwithai.xyz.',
    problem:
      'Bug bounty work is mostly patience — hours of routine recon, scope checks and report writing before anything interesting shows up. The tools that exist take shortcuts: fixed-playbook scanners that run top to bottom whatever they find, or chatbots that happily suggest testing targets you have no permission to touch.',
    why: 'I wanted an agent that hunts the way a researcher does — it decides its next step from what it just saw, follows leads, and never tests anything outside the scope of a program you linked or a domain you proved you own.',
    features: [
      'Plans and runs hunts on its own — recon, detection, verification, report',
      'Live steps panel shows each step as it happens, saved with the hunt',
      'Armory connects HackerOne and Bugcrowd with official API tokens, encrypted at rest',
      'Scope-checked tool calls — out-of-scope targets are refused before any request goes out',
      'Sub-agents, goals and schedules for leads it cannot finish right now',
      'Library and War Room keep every report, log and file the agent writes',
    ],
    built:
      'React + Vite frontend with vanilla CSS, Node.js + Express backend, MongoDB for hunts, findings and billing. Google sign-in, manual UPI payments with admin approval, and an admin panel. Deployed on Oracle Cloud (Always Free) at hackwithai.xyz.',
    tags: ['React', 'Node.js', 'MongoDB', 'AI Agent'],
    live: 'https://hackwithai.xyz/',
    videos: [
      { src: '/projects/B0SS/boss-demo.mp4', title: 'B0SS — watch the hunt', kind: 'video' },
      { src: '/projects/B0SS/boss-reel.mp4', title: 'B0SS — reel', kind: 'reel' },
    ],
    year: '2026',
    accent: 'cyan',
  },
  {
    id: 'StudyTop',
    name: 'StudyTop',
    blurb: 'A full-stack e-learning platform with REST APIs and progress-tracking modules.',
    detail:
      'Achieved a 98% Lighthouse performance score and lifted student engagement by 25% through fast, cross-device delivery.',
    problem:
      'Most course platforms feel like boring lists of videos — students lose track of where they stopped, what to watch next, and whether they are actually progressing.',
    why: 'I wanted learning to feel like streaming — open the app and immediately know what to continue, what is saved for later, and how far you have come.',
    features: [
      'Netflix-style billboard hero and category rows',
      'Continue Watching with resume-from-where-you-left-off',
      'My List to save courses for later',
      'Course detail pages with ratings and curriculum',
      'Streak tracking and live search',
      'Certificate verifier for completed courses',
    ],
    built:
      'React 19 + Vite frontend, Node.js + Express REST APIs, MongoDB for courses, progress and users. Rebuilt Netflix-style from the earlier version.',
    tags: ['React', 'Node.js', 'Express', 'MongoDB'],
    live: 'https://study-top.vercel.app/',
    year: '2025',
    accent: 'violet',
  },
  {
    id: 'EnterNet',
    name: 'EnterNet',
    blurb: 'A Netflix-style streaming experience with a modular React architecture.',
    detail:
      'Optimised media delivery to reduce video buffering by 30% and containerised the app with Docker for consistent environments.',
    problem:
      'A streaming UI is easy to fake with static cards — the hard part is making it feel alive: a hero that moves, a player that works, and a home page that remembers what you watched.',
    why: 'I built it to learn how real streaming products are put together — browsing, playback, history and personal lists — as one complete, working app.',
    features: [
      'Hero carousel with featured titles',
      'Custom video player with playback controls',
      'Continue Watching and My List',
      'Watch history with stats',
      'Ratings and genre chips',
      'Settings with reset demo data',
    ],
    built:
      'React frontend with a modular component architecture, custom video player, local state for history and lists, containerised with Docker.',
    tags: ['React', 'Docker', 'Streaming'],
    live: '/projects/EnterNet/index.html',
    year: '2024',
    accent: 'pink',
  },
  {
    id: 'Notes',
    name: 'Notes Web + App',
    blurb: 'A cross-platform productivity workspace for fast, frictionless note-taking.',
    detail:
      'Prioritised rapid state synchronisation and a minimalist UI, cutting task-management time by 20% across 100+ users.',
    problem:
      'College classmates needed exam-ready notes and previous-year papers, organised unit-wise — and notes that stay readable instead of being passed around as loose PDFs.',
    why: 'I built the notes site my own classmates actually use — every subject unit-wise, with previous-year questions and a chatbot that answers from the notes themselves.',
    features: [
      'Unit-wise notes for every subject, semester-wise',
      'Notes shown as page images — view-only, no PDF download',
      'Previous-year papers and solutions, view-only',
      'Dual mode — Normal handwritten notes and AI notes',
      'Chatbot that answers only from the notes, in English or Hinglish',
      'Syllabus viewer with select, copy and highlight',
    ],
    built:
      'React frontend served on GitHub Pages (notes.thebhavesh.online), notes rendered as watermarked page images, access-code gate, dual Normal/AI modes.',
    tags: ['JavaScript', 'Cross-platform', 'UI/UX'],
    live: 'https://collage-notes-chi.vercel.app/',
    year: '2024',
    accent: 'violet',
  },
  {
    id: 'DocAna',
    name: 'DocAna AI',
    blurb: 'AI clinical document assistant that explains lab reports and prescriptions in plain language.',
    detail:
      'Upload a lab report, prescription or discharge summary and get a plain-language summary, key points and answers grounded only in that document — powered by Google Gemini through a separate backend, so the API key never reaches the browser.',
    problem:
      'Clinical documents are written for clinicians, not patients — the values, terms and follow-ups that matter are buried in language most people cannot act on.',
    why: 'I wanted an assistant that reads the document first and answers only from what is actually in it — explaining what a value means, what to watch, and what to ask the doctor next, without guessing.',
    features: [
      'Upload lab reports, prescriptions and discharge summaries — PDFs read in-browser with pdf.js',
      'One-tap plain-language summary and key points for every document',
      'Q&A grounded in the document — it says so when the answer is not in the text',
      'Multiple saved chat sessions and a document library, stored on-device',
      'Export chats and summaries; answers in English or simple Hindi',
      'Graceful failure — clear plain-English errors if the backend is unreachable',
    ],
    built:
      'Dependency-free HTML/CSS/JavaScript frontend (no framework, no build step) with pdf.js for in-browser PDF reading and localStorage persistence; a separate Vercel backend calls the Google Gemini API so the key stays server-side. Markdown replies are HTML-escaped before rendering, and the core logic is covered by 32 Jest tests.',
    tags: ['JavaScript', 'Gemini API', 'pdf.js', 'REST APIs', 'Jest'],
    live: 'https://bhavesh189.github.io/DocAna/',
    github: 'https://github.com/Bhavesh189/DocAna',
    year: '2025',
    accent: 'cyan',
  },
  {
    id: 'TaskWave',
    name: 'TaskWave',
    blurb: 'A social task board where work is public — post a task, show its progress, let people follow the journey.',
    detail:
      'Every task carries a live status and progress bar, and each update is appended to a visible journey timeline — so progress, momentum and stuck work are seen, not hidden in a private checklist.',
    problem:
      'Most task apps are private checklists — you tick boxes alone, and nobody sees how far the work has come or where it is stuck.',
    why: 'I built TaskWave around visible work: posting a task in public creates gentle accountability, and the journey itself becomes the record of the work.',
    features: [
      'Post tasks with category, due date and starting status',
      'Live status stamps — Planned, Started, In progress, Stuck, Done — with progress bars',
      'Progress updates appended to a per-task journey timeline',
      'Follow tasks, comment, and filter the feed to what you follow',
      'Status board, search, sort and category filters',
      'Due-date intelligence — Due today / tomorrow / Overdue tags',
    ],
    built:
      'Dependency-free HTML, CSS and JavaScript — no framework, no build step, no server. State lives in a single script (load, normalise, render, act) persisted to localStorage, with defensive normalisation so older or incomplete records can never blank the board. Editorial paper-and-ink design, fully responsive.',
    tags: ['JavaScript', 'HTML5', 'CSS3', 'localStorage', 'UI/UX'],
    live: 'https://bhavesh189.github.io/TaskWave/',
    github: 'https://github.com/Bhavesh189/TaskWave',
    year: '2026',
    accent: 'pink',
  },
];

export const certifications = [
  { id: 'homingo', name: 'Homingo Hack Days — Certificate of Merit (B0SS, Rank 107 of 179 Shortlisted)', issuer: 'Homingo Hackathon · Edition 01', year: '2026' },
  { id: 'iiitdelhi', name: 'Industry Solve Hackathon — Certificate of Participation', issuer: 'IIIT Delhi (CiPD / Institute Innovation Council / ECE)', year: '2026' },
  { id: 'kinetrexa', name: 'Full Stack Web Development Internship Certificate', issuer: 'Kinetrexa Software Private Limited', year: '2026' },
  { id: 'internship', name: 'Web Developer Internship Certificate', issuer: 'Squarecell Resource India Pvt. Ltd.', year: '2026' },
  { id: 'lor', name: 'Letter of Recommendation (LOR)', issuer: 'Squarecell Resource India Pvt. Ltd.', year: '2026' },
  { id: 'react', name: 'ReactJS Foundations', issuer: 'ScholarHat (Dot Net Tricks)', year: '2026' },
  { id: 'node', name: 'Node.js Certification', issuer: 'Scaler', year: '2026' },
  { id: 'fullstack', name: 'Full Stack Development: Key Skills for 2026', issuer: 'GUVI Geek Networks × HCL', year: '2026' },
];

export const nav = [
  { id: 'about', label: 'About' },
  { id: 'skills', label: 'Skills' },
  { id: 'journey', label: 'Journey' },
  { id: 'work', label: 'Work' },
  { id: 'certs', label: 'Certificates' },
  { id: 'hackathons', label: 'Hackathons' },
  { id: 'booking', label: 'Connect' },
  { id: 'resume', label: 'Résumé' },
  { id: 'contact', label: 'Contact' },
];

