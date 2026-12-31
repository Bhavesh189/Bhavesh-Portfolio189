import { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiMessageSquare, FiX, FiSend, FiMinimize2 } from 'react-icons/fi';
import './BhaveshAI.css';

// ---------------------------------------------------------------------------
// Bhavesh AI — knowledge base + language-aware answers.
//
// Answers come from the verified facts below (same numbers as the portfolio
// itself). The reply language follows the visitor: Devanagari Hindi gets a
// Hindi reply, Roman Hinglish gets Hinglish, everything else gets English.
// For a question about Bhavesh that the knowledge base does not cover, a free
// no-key AI endpoint (Pollinations) is tried with the same facts as context;
// if it is slow, rate-limited or fails, the local fallback answer is used, so
// the widget always replies.
// ---------------------------------------------------------------------------

const FACTS = `
Bhavesh Sharma is a software engineer from Jaipur, Rajasthan, India.
Education: B.Tech Computer Science at Bikaner Technical University (BTU), CGPA 9.22/10.
Strengths: Data Structures & Algorithms (DSA), system design, backend engineering, full-stack engineering, open source, security research.
Open source: 240+ contributions across 63 organizations, 19 merged pull requests, including Google (aetherux, three-live), faac, libplist, Meshery and kubernetes/website. Full list: thebhavesh.online/opensource
Security research: bug bounty hunter; 18 private security advisories (GHSA) and 21 vulnerability research reports (Google OSS VRP, Bugcrowd, Mozilla, Eclipse, security emails). Details of private reports are not public.
DSA: 522+ LeetCode problems solved (leetcode.com/u/bhavesh1899287).
Skills: C, C++, Python, JavaScript, Go, SQL; React; Node.js, Express, REST APIs; MongoDB, PostgreSQL; Git, GitHub, Docker, Kubernetes, Postman; DSA, OOP, system design.
Experience: Backend Engineer (Go) at Obfinity (AI cybersecurity platform, Go + PostgreSQL); Full Stack Web Development Intern at Kinetrexa Software; Web Developer Intern at Squarecell Resource India (Letter of Recommendation).
Projects: B0SS (AI bug bounty agent, hackwithai.xyz), StudyTop (full-stack e-learning platform, study-top.vercel.app), DocAna AI (AI healthcare document assistant using Gemini API), EnterNet (streaming app), Notes Web + App (notes.thebhavesh.online), TaskWave.
Hackathons: Homingo Hack Days Certificate of Merit (B0SS shortlisted, rank 107 of 179), IIIT Delhi Industry Solve Hackathon 2026.
Contact: bhaveshyt.infinity@gmail.com, GitHub github.com/Bhavesh189, LinkedIn in/bhaveshsharmainfinity. Open to SDE and full-stack internships/roles.
`.trim();

// Each topic: keywords (English + Hinglish + Hindi) and one answer per language.
const TOPICS = [
  {
    id: 'opensource',
    keys: ['open source', 'opensource', 'contribution', 'merged', 'pull request', 'pr ', 'github contribution', 'google mein', 'ओपन सोर्स', 'कंट्रीब्यूशन', 'मर्ज'],
    en: "Bhavesh has 240+ open-source contributions across 63 organizations, with 19 merged pull requests — including Google (aetherux and three-live), faac, libplist, Meshery and kubernetes/website.\nFull live list: thebhavesh.online/opensource",
    hi: "भवेश के 63 organizations में 240+ open-source contributions हैं और 19 pull requests merge हो चुके हैं — Google (aetherux, three-live), faac, libplist, Meshery और kubernetes/website samet।\nपूरी list: thebhavesh.online/opensource",
    hinglish: "Bhavesh ke 63 organizations mein 240+ open-source contributions hain aur 19 pull requests merge ho chuke hain — Google (aetherux, three-live), faac, libplist, Meshery aur kubernetes/website samet.\nPoori list: thebhavesh.online/opensource",
  },
  {
    id: 'security',
    keys: ['security', 'bug bounty', 'bounty', 'vulnerability', 'ghsa', 'advisory', 'hackerone', 'bugcrowd', 'vrp', 'सिक्योरिटी', 'बग बाउंटी', 'वल्नरेबिलिटी'],
    en: "Security research is a core part of Bhavesh's work: he is a bug bounty hunter with 18 private security advisories (GHSA) and 21 vulnerability research reports across Google OSS VRP, Bugcrowd, Mozilla, Eclipse and direct security emails. Private report details stay confidential until fixes ship.\nHis flagship project B0SS is an AI bug bounty agent: hackwithai.xyz",
    hi: "Security research भवेश के काम का मुख्य हिस्सा है: वह bug bounty hunter है, उसके 18 private security advisories (GHSA) और 21 vulnerability research reports हैं — Google OSS VRP, Bugcrowd, Mozilla, Eclipse samet। Private reports की details fix आने तक confidential रहती हैं।\nउसका flagship project B0SS एक AI bug bounty agent है: hackwithai.xyz",
    hinglish: "Security research Bhavesh ke kaam ka main hissa hai: woh bug bounty hunter hai, uske 18 private security advisories (GHSA) aur 21 vulnerability research reports hain — Google OSS VRP, Bugcrowd, Mozilla, Eclipse samet. Private reports ki details fix aane tak confidential rehti hain.\nUska flagship project B0SS ek AI bug bounty agent hai: hackwithai.xyz",
  },
  {
    id: 'dsa',
    keys: ['dsa', 'leetcode', 'algorithm', 'data structure', 'competitive', 'problem solv', 'एल्गोरिदम', 'डेटा स्ट्रक्चर'],
    en: "DSA is one of Bhavesh's strongest areas — 522+ problems solved on LeetCode (leetcode.com/u/bhavesh1899287), and he keeps sharpening algorithms and system design daily.",
    hi: "DSA भवेश की सबसे मज़बूत strengths में से है — LeetCode पर 522+ problems solve किए हैं (leetcode.com/u/bhavesh1899287), और वह रोज़ algorithms व system design की practice करता है।",
    hinglish: "DSA Bhavesh ki sabse strong strengths mein se hai — LeetCode par 522+ problems solve kiye hain (leetcode.com/u/bhavesh1899287), aur woh roz algorithms aur system design ki practice karta hai.",
  },
  {
    id: 'systemdesign',
    keys: ['system design', 'scalable', 'architecture', 'distributed', 'सिस्टम डिज़ाइन', 'सिस्टम डिजाइन'],
    en: "System design is one of Bhavesh's core strengths, alongside DSA and backend engineering. He works on scalable backend systems — REST APIs, PostgreSQL, distributed systems and cloud-native architecture — currently as a Backend Engineer (Go) at Obfinity.",
    hi: "System design भवेश की core strengths में से है, DSA और backend engineering के साथ। वह scalable backend systems पर काम करता है — REST APIs, PostgreSQL, distributed systems — अभी Obfinity में Backend Engineer (Go) है।",
    hinglish: "System design Bhavesh ki core strengths mein se hai, DSA aur backend engineering ke saath. Woh scalable backend systems par kaam karta hai — REST APIs, PostgreSQL, distributed systems — abhi Obfinity mein Backend Engineer (Go) hai.",
  },
  {
    id: 'backend',
    keys: ['backend', 'back-end', 'server', 'api', 'node', 'express', 'go ', 'golang', 'बैकएंड'],
    en: "Backend engineering is Bhavesh's main direction: Node.js + Express REST APIs, Go services, MongoDB and PostgreSQL. He is currently a Backend Engineer (Go) at Obfinity, building an AI cybersecurity platform.",
    hi: "Backend engineering भवेश की मुख्य direction है: Node.js + Express REST APIs, Go services, MongoDB और PostgreSQL। अभी वह Obfinity में Backend Engineer (Go) है, AI cybersecurity platform बना रहा है।",
    hinglish: "Backend engineering Bhavesh ki main direction hai: Node.js + Express REST APIs, Go services, MongoDB aur PostgreSQL. Abhi woh Obfinity mein Backend Engineer (Go) hai, AI cybersecurity platform bana raha hai.",
  },
  {
    id: 'skills',
    keys: ['skill', 'tech stack', 'technology', 'language', 'framework', 'react', 'python', 'docker', 'स्किल', 'तकनीक'],
    en: "Bhavesh's toolkit:\n• Languages: C, C++, Python, JavaScript, Go, SQL\n• Frontend: React, HTML5, CSS3\n• Backend: Node.js, Express, REST APIs\n• Databases: MongoDB, PostgreSQL, SQL\n• DevOps & tools: Git, GitHub, Docker, Kubernetes, Postman\n• Core CS: DSA, system design, OOP",
    hi: "भवेश का toolkit:\n• Languages: C, C++, Python, JavaScript, Go, SQL\n• Frontend: React, HTML5, CSS3\n• Backend: Node.js, Express, REST APIs\n• Databases: MongoDB, PostgreSQL, SQL\n• DevOps & tools: Git, GitHub, Docker, Kubernetes, Postman\n• Core CS: DSA, system design, OOP",
    hinglish: "Bhavesh ka toolkit:\n• Languages: C, C++, Python, JavaScript, Go, SQL\n• Frontend: React, HTML5, CSS3\n• Backend: Node.js, Express, REST APIs\n• Databases: MongoDB, PostgreSQL, SQL\n• DevOps & tools: Git, GitHub, Docker, Kubernetes, Postman\n• Core CS: DSA, system design, OOP",
  },
  {
    id: 'b0ss',
    keys: ['b0ss', 'boss', 'hackwithai'],
    en: "B0SS is Bhavesh's flagship project — an AI bug bounty agent that hunts the way a researcher does: it plans the hunt, runs recon, proves findings and writes the report, always inside program scope. It was shortlisted at Homingo Hack Days (rank 107 of 179).\nLive: hackwithai.xyz",
    hi: "B0SS भवेश का flagship project है — एक AI bug bounty agent जो researcher की तरह hunt करता है: plan बनाता है, recon करता है, findings prove करता है और report लिखता है, हमेशा program scope के अंदर। Homingo Hack Days में shortlist हुआ था (179 में rank 107)।\nLive: hackwithai.xyz",
    hinglish: "B0SS Bhavesh ka flagship project hai — ek AI bug bounty agent jo researcher ki tarah hunt karta hai: plan banata hai, recon karta hai, findings prove karta hai aur report likhta hai, hamesha program scope ke andar. Homingo Hack Days mein shortlist hua tha (179 mein rank 107).\nLive: hackwithai.xyz",
  },
  {
    id: 'studytop',
    keys: ['studytop', 'study top', 'e-learning', 'elearning', 'course platform'],
    en: "StudyTop is Bhavesh's full-stack e-learning platform with REST APIs and progress tracking — Netflix-style browsing, Continue Watching, streaks and a certificate verifier. 98% Lighthouse score.\nLive: study-top.vercel.app",
    hi: "StudyTop भवेश का full-stack e-learning platform है — REST APIs, progress tracking, Netflix-style browsing, Continue Watching और certificate verifier के साथ। 98% Lighthouse score।\nLive: study-top.vercel.app",
    hinglish: "StudyTop Bhavesh ka full-stack e-learning platform hai — REST APIs, progress tracking, Netflix-style browsing, Continue Watching aur certificate verifier ke saath. 98% Lighthouse score.\nLive: study-top.vercel.app",
  },
  {
    id: 'docana',
    keys: ['docana', 'healthcare', 'medical', 'gemini', 'document'],
    en: "DocAna AI is Bhavesh's AI healthcare document assistant. It uses the Google Gemini API to parse clinical documents and answer questions grounded only in the document — cutting manual review time by 60%, with Jest tests at 85% coverage.",
    hi: "DocAna AI भवेश का AI healthcare document assistant है। Google Gemini API से clinical documents पढ़ता है और सिर्फ़ document के आधार पर जवाब देता है — manual review time 60% कम, Jest tests 85% coverage के साथ।",
    hinglish: "DocAna AI Bhavesh ka AI healthcare document assistant hai. Google Gemini API se clinical documents padhta hai aur sirf document ke basis par jawab deta hai — manual review time 60% kam, Jest tests 85% coverage ke saath.",
  },
  {
    id: 'projects',
    keys: ['project', 'built', 'portfolio work', 'प्रोजेक्ट', 'बनाया'],
    en: "Bhavesh's main projects:\n1. B0SS — AI bug bounty agent (hackwithai.xyz)\n2. StudyTop — full-stack e-learning platform\n3. DocAna AI — AI healthcare document assistant\n4. EnterNet — streaming app\n5. Notes Web + App — notes.thebhavesh.online\n6. TaskWave — social task app\nAsk about any one by name for details.",
    hi: "भवेश के main projects:\n1. B0SS — AI bug bounty agent (hackwithai.xyz)\n2. StudyTop — full-stack e-learning platform\n3. DocAna AI — AI healthcare document assistant\n4. EnterNet — streaming app\n5. Notes Web + App — notes.thebhavesh.online\n6. TaskWave — social task app\nकिसी एक का नाम पूछो, detail बताऊँगा।",
    hinglish: "Bhavesh ke main projects:\n1. B0SS — AI bug bounty agent (hackwithai.xyz)\n2. StudyTop — full-stack e-learning platform\n3. DocAna AI — AI healthcare document assistant\n4. EnterNet — streaming app\n5. Notes Web + App — notes.thebhavesh.online\n6. TaskWave — social task app\nKisi ek ka naam puchho, detail bataunga.",
  },
  {
    id: 'education',
    keys: ['education', 'college', 'university', 'btu', 'degree', 'cgpa', 'btech', 'b.tech', 'student', 'कॉलेज', 'पढ़ाई', 'यूनिवर्सिटी'],
    en: "Bhavesh is pursuing B.Tech in Computer Science at Bikaner Technical University (BTU), with a CGPA of 9.22/10. Core coursework: DSA, operating systems, DBMS, computer networks and OOP.",
    hi: "भवेश Bikaner Technical University (BTU) से B.Tech Computer Science कर रहा है, CGPA 9.22/10 है। Core subjects: DSA, operating systems, DBMS, computer networks और OOP।",
    hinglish: "Bhavesh Bikaner Technical University (BTU) se B.Tech Computer Science kar raha hai, CGPA 9.22/10 hai. Core subjects: DSA, operating systems, DBMS, computer networks aur OOP.",
  },
  {
    id: 'experience',
    keys: ['experience', 'intern', 'job', 'work', 'squarecell', 'obfinity', 'kinetrexa', 'company', 'इंटर्न', 'नौकरी', 'काम'],
    en: "Bhavesh's experience:\n• Backend Engineer (Go) at Obfinity — AI cybersecurity platform, Go + PostgreSQL (current)\n• Full Stack Web Development Intern at Kinetrexa Software\n• Web Developer Intern at Squarecell Resource India — cut page load time 35% and data latency 40%, earned a Letter of Recommendation",
    hi: "भवेश का experience:\n• Obfinity में Backend Engineer (Go) — AI cybersecurity platform, Go + PostgreSQL (अभी)\n• Kinetrexa Software में Full Stack Web Development Intern\n• Squarecell Resource India में Web Developer Intern — page load time 35% और data latency 40% कम किया, Letter of Recommendation मिला",
    hinglish: "Bhavesh ka experience:\n• Obfinity mein Backend Engineer (Go) — AI cybersecurity platform, Go + PostgreSQL (abhi)\n• Kinetrexa Software mein Full Stack Web Development Intern\n• Squarecell Resource India mein Web Developer Intern — page load time 35% aur data latency 40% kam kiya, Letter of Recommendation mila",
  },
  {
    id: 'hackathon',
    keys: ['hackathon', 'achievement', 'award', 'certificate', 'homingo', 'iiit', 'हैकाथॉन', 'अचीवमेंट'],
    en: "Highlights: B0SS was shortlisted at Homingo Hack Days (Certificate of Merit, rank 107 of 179 shortlisted projects), and Bhavesh participated in the IIIT Delhi Industry Solve Hackathon 2026. He also holds certifications from Scaler (Node.js), GUVI × HCL and ScholarHat (React).",
    hi: "Highlights: B0SS Homingo Hack Days में shortlist हुआ (Certificate of Merit, 179 projects में rank 107), और भवेश ने IIIT Delhi Industry Solve Hackathon 2026 में हिस्सा लिया। Scaler (Node.js), GUVI × HCL और ScholarHat (React) के certifications भी हैं।",
    hinglish: "Highlights: B0SS Homingo Hack Days mein shortlist hua (Certificate of Merit, 179 projects mein rank 107), aur Bhavesh ne IIIT Delhi Industry Solve Hackathon 2026 mein hissa liya. Scaler (Node.js), GUVI × HCL aur ScholarHat (React) ke certifications bhi hain.",
  },
  {
    id: 'contact',
    keys: ['contact', 'email', 'hire', 'reach', 'linkedin', 'phone', 'संपर्क', 'ईमेल'],
    en: "You can reach Bhavesh at bhaveshyt.infinity@gmail.com\nGitHub: github.com/Bhavesh189\nLinkedIn: linkedin.com/in/bhaveshsharmainfinity\nHe is open to SDE and full-stack internships/roles.",
    hi: "भवेश से संपर्क: bhaveshyt.infinity@gmail.com\nGitHub: github.com/Bhavesh189\nLinkedIn: linkedin.com/in/bhaveshsharmainfinity\nवह SDE और full-stack internships/roles के लिए open है।",
    hinglish: "Bhavesh se contact: bhaveshyt.infinity@gmail.com\nGitHub: github.com/Bhavesh189\nLinkedIn: linkedin.com/in/bhaveshsharmainfinity\nWoh SDE aur full-stack internships/roles ke liye open hai.",
  },
  {
    id: 'resume',
    keys: ['resume', 'résumé', 'cv', 'रेज़्यूमे', 'रिज्यूमे'],
    en: "Bhavesh's résumé is in the Résumé section of this portfolio — scroll down or use the nav. It covers his open-source work (240+ contributions, 19 merged PRs), security research, projects and internships.",
    hi: "भवेश का résumé इसी portfolio के Résumé section में है — नीचे scroll करो या nav से जाओ। उसमें open-source काम (240+ contributions, 19 merged PRs), security research, projects और internships सब हैं।",
    hinglish: "Bhavesh ka résumé isi portfolio ke Résumé section mein hai — neeche scroll karo ya nav se jao. Usmein open-source kaam (240+ contributions, 19 merged PRs), security research, projects aur internships sab hain.",
  },
  {
    id: 'who',
    keys: ['who is', 'about bhavesh', 'introduce', 'yourself', 'kaun hai', 'कौन है', 'बारे में'],
    en: "Bhavesh Sharma is a software engineer from Jaipur — strong in DSA, system design, backend and full-stack engineering, with 240+ open-source contributions across 63 organizations (including Google), 19 merged PRs, and active security research as a bug bounty hunter. B.Tech CSE at BTU, CGPA 9.22.",
    hi: "भवेश शर्मा जयपुर का software engineer है — DSA, system design, backend और full-stack engineering में मज़बूत, 63 organizations में 240+ open-source contributions (Google samet), 19 merged PRs, और bug bounty hunter के रूप में security research करता है। BTU से B.Tech CSE, CGPA 9.22।",
    hinglish: "Bhavesh Sharma Jaipur ka software engineer hai — DSA, system design, backend aur full-stack engineering mein strong, 63 organizations mein 240+ open-source contributions (Google samet), 19 merged PRs, aur bug bounty hunter ke roop mein security research karta hai. BTU se B.Tech CSE, CGPA 9.22.",
  },
];

const GREETINGS = {
  en: "Hi! I am Bhavesh AI. Ask me about his open-source work, security research, DSA, system design, projects or experience — in English, Hindi or Hinglish.",
  hi: "नमस्ते! मैं Bhavesh AI हूँ। भवेश के open-source काम, security research, DSA, system design, projects या experience के बारे में पूछो।",
  hinglish: "Hi! Main Bhavesh AI hoon. Bhavesh ke open-source kaam, security research, DSA, system design, projects ya experience ke baare mein puchho.",
};

const FALLBACK = {
  en: "I can answer about Bhavesh from his portfolio. Try asking about:\n• Open source (240+ contributions, 19 merged PRs)\n• Security research / bug bounty\n• DSA & LeetCode\n• System design & backend\n• Projects (B0SS, StudyTop, DocAna)\n• Experience, education, contact",
  hi: "मैं भवेश के portfolio से जवाब दे सकता हूँ। ये पूछकर देखो:\n• Open source (240+ contributions, 19 merged PRs)\n• Security research / bug bounty\n• DSA और LeetCode\n• System design और backend\n• Projects (B0SS, StudyTop, DocAna)\n• Experience, education, contact",
  hinglish: "Main Bhavesh ke portfolio se jawab de sakta hoon. Ye puchh kar dekho:\n• Open source (240+ contributions, 19 merged PRs)\n• Security research / bug bounty\n• DSA aur LeetCode\n• System design aur backend\n• Projects (B0SS, StudyTop, DocAna)\n• Experience, education, contact",
};

const HINGLISH_WORDS = [
  'kya', 'hai', 'hain', 'bhai', 'batao', 'bata', 'kaise', 'mera', 'meri', 'kaun',
  'kab', 'kahan', 'kyun', 'kyu', 'nahi', 'haan', 'acha', 'accha', 'kar', 'raha',
  'rahi', 'chahiye', 'kitna', 'kitne', 'uske', 'uska', 'yeh', 'woh', 'aur',
  'mein', 'par', 'bhi', 'toh', 'matlab', 'samjha', 'dikhao', 'suno', 'bolo',
];

export function detectLanguage(text) {
  if (/[\u0900-\u097F]/.test(text)) return 'hi';
  const words = text.toLowerCase().replace(/[^a-z\s]/g, ' ').split(/\s+/).filter(Boolean);
  const hits = words.filter((w) => HINGLISH_WORDS.includes(w)).length;
  if (hits >= 2 || (hits >= 1 && words.length <= 4)) return 'hinglish';
  return 'en';
}

export function answerLocally(query) {
  const lang = detectLanguage(query);
  const clean = ` ${query.toLowerCase()} `;

  if (/^\s*(hi|hello|hey|namaste|नमस्ते|hii+|yo)\b/.test(query.toLowerCase()) && query.trim().length < 25) {
    return { text: GREETINGS[lang], lang, matched: true };
  }
  if (/(thank|shukriya|dhanyavad|धन्यवाद|शुक्रिया)/.test(clean)) {
    const thanks = {
      en: "You're welcome! Anything else about Bhavesh?",
      hi: 'धन्यवाद! भवेश के बारे में कुछ और पूछना है?',
      hinglish: 'Welcome bhai! Bhavesh ke baare mein kuch aur puchhna hai?',
    };
    return { text: thanks[lang], lang, matched: true };
  }

  let best = null;
  let bestScore = 0;
  for (const topic of TOPICS) {
    let score = 0;
    for (const key of topic.keys) {
      if (clean.includes(key)) score += key.length > 4 ? 2 : 1;
    }
    if (score > bestScore) {
      bestScore = score;
      best = topic;
    }
  }
  if (best) return { text: best[lang], lang, matched: true };
  return { text: FALLBACK[lang], lang, matched: false };
}

// Free, no-key AI for questions about Bhavesh that the knowledge base misses.
// Strictly time-boxed; any failure falls back to the local answer.
async function answerWithFreeAI(query, lang) {
  const langName = lang === 'hi' ? 'Hindi (Devanagari script)' : lang === 'hinglish' ? 'Hinglish (Hindi written in Roman script)' : 'English';
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 9000);
  try {
    const res = await fetch('https://text.pollinations.ai/openai', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        model: 'openai',
        messages: [
          {
            role: 'system',
            content: `You are Bhavesh AI, the assistant on Bhavesh Sharma's portfolio. Answer ONLY from these facts, in ${langName}, in at most 4 short sentences. If the facts do not cover it, say so briefly and suggest asking about open source, security research, DSA, projects or experience. Never invent facts, numbers, links or private report details.\n\nFACTS:\n${FACTS}`,
          },
          { role: 'user', content: query.slice(0, 300) },
        ],
      }),
    });
    if (!res.ok) return null;
    const data = await res.json();
    const text = data?.choices?.[0]?.message?.content?.trim();
    if (!text || text.length < 10 || text.length > 1200) return null;
    return text;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

const SUGGESTIONS = ['Open source work?', 'Security research?', 'DSA & LeetCode?', 'Projects?', 'Experience?'];

export default function BhaveshAI({ autoOpen = false, open, onClose }) {
  const controlled = open !== undefined;
  const [internalOpen, setInternalOpen] = useState(autoOpen);
  const isOpen = controlled ? open : internalOpen;
  const setIsOpen = useCallback(
    (next) => {
      if (controlled) {
        if (!next && onClose) onClose();
      } else {
        setInternalOpen(next);
      }
    },
    [controlled, onClose]
  );

  const [messages, setMessages] = useState([
    {
      sender: 'bot',
      text: "Hey! I am Bhavesh AI. Ask me about his open-source work, security research, DSA, system design, projects or experience — English, Hindi ya Hinglish, jis language mein puchhoge usi mein jawab milega!",
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping, isOpen]);

  useEffect(() => {
    if (controlled) return undefined;
    const handleOpen = () => setInternalOpen(true);
    window.addEventListener('open-bhavesh-ai', handleOpen);
    return () => window.removeEventListener('open-bhavesh-ai', handleOpen);
  }, [controlled]);

  useEffect(() => {
    if (!controlled && autoOpen) setInternalOpen(true);
  }, [autoOpen, controlled]);

  const ask = async (raw) => {
    const question = raw.trim();
    if (!question || isTyping) return;
    const time = () => new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setMessages((prev) => [...prev, { sender: 'user', text: question, time: time() }]);
    setInput('');
    setIsTyping(true);

    const local = answerLocally(question);
    let reply = local.text;
    if (!local.matched) {
      const aiReply = await answerWithFreeAI(question, local.lang);
      if (aiReply) reply = aiReply;
    }

    setMessages((prev) => [...prev, { sender: 'bot', text: reply, time: time() }]);
    setIsTyping(false);
  };

  const handleSend = (e) => {
    e.preventDefault();
    ask(input);
  };

  return (
    <>
      {!controlled && (
        <div className="ai-launcher">
          <button
            className="ai-launch-btn"
            onClick={() => setIsOpen(true)}
            title="Chat with Bhavesh AI!"
            aria-label="Chat with Bhavesh AI"
          >
            <FiMessageSquare size={20} />
            <span className="ai-pulse" />
          </button>
        </div>
      )}

      <AnimatePresence>
        {isOpen && (
          <motion.div
            className="ai-chat-window glass"
            initial={{ y: 80, scale: 0.9, opacity: 0 }}
            animate={{ y: 0, scale: 1, opacity: 1 }}
            exit={{ y: 80, scale: 0.9, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 350, damping: 26 }}
          >
            <div className="ai-chat-header">
              <div className="ai-header-profile">
                <div className="ai-profile-avatar">∞</div>
                <div>
                  <h4 className="ai-profile-name">Bhavesh AI</h4>
                  <span className="ai-profile-status">open source · security · DSA</span>
                </div>
              </div>
              <div className="ai-header-actions">
                <button className="ai-action-btn" onClick={() => setIsOpen(false)} aria-label="Minimize Chat Window">
                  <FiMinimize2 size={16} />
                </button>
                <button className="ai-action-btn" onClick={() => setIsOpen(false)} aria-label="Close Chat Window">
                  <FiX size={16} />
                </button>
              </div>
            </div>

            <div className="ai-chat-messages">
              {messages.map((msg, idx) => (
                <div key={idx} className={`ai-message-row ${msg.sender === 'user' ? 'is-user' : 'is-bot'}`}>
                  {msg.sender === 'bot' && <div className="ai-msg-avatar">BS</div>}
                  <div className="ai-msg-bubble">
                    <p className="ai-msg-text">{msg.text}</p>
                    <span className="ai-msg-time">{msg.time}</span>
                  </div>
                </div>
              ))}

              {isTyping && (
                <div className="ai-message-row is-bot">
                  <div className="ai-msg-avatar">BS</div>
                  <div className="ai-msg-bubble typing-bubble">
                    <span className="dot" />
                    <span className="dot" />
                    <span className="dot" />
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            <div className="ai-suggestions">
              {SUGGESTIONS.map((s) => (
                <button key={s} type="button" className="ai-suggestion-chip" onClick={() => ask(s)}>
                  {s}
                </button>
              ))}
            </div>

            <form className="ai-chat-input-form" onSubmit={handleSend}>
              <input
                type="text"
                placeholder="Ask about open source, DSA, projects..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                maxLength={300}
              />
              <button type="submit" className="ai-send-btn" aria-label="Send message">
                <FiSend size={16} />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
