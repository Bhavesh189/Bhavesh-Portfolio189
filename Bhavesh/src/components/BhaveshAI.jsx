import { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiMessageSquare, FiX, FiSend, FiMinimize2 } from 'react-icons/fi';
import './BhaveshAI.css';

// ---------------------------------------------------------------------------
// Bhavesh AI — server-backed assistant with a local portfolio FAQ fallback.
//
// Every answer comes from the verified facts below (the same numbers the
// portfolio itself shows). The reply language follows the visitor:
// Devanagari Hindi -> Hindi, Roman Hinglish -> Hinglish, otherwise English.
// Matching is fuzzy (typos still land on the right topic), follow-ups like
// "aur batao" / "tell me more" continue the previous topic, and answers
// stream in with a typing effect. Quick actions jump to the résumé, the
// open-source page and contact.
// ---------------------------------------------------------------------------

const TOPICS = [
  {
    id: 'opensource',
    keys: ['open source', 'opensource', 'contribution', 'contributions', 'merged', 'pull request', 'github', 'google', 'ओपन सोर्स', 'कंट्रीब्यूशन', 'मर्ज', 'गिटहब'],
    en: "Bhavesh has 240+ open-source contributions across 63 organizations, with 19 merged pull requests — including Google (aetherux and three-live), faac, libplist, Meshery and kubernetes/website.\nFull live list: thebhavesh.online/merged",
    hi: "भवेश के 63 organizations में 240+ open-source contributions हैं और 19 pull requests merge हो चुके हैं — Google (aetherux, three-live), faac, libplist, Meshery और kubernetes/website समेत।\nपूरी live list: thebhavesh.online/merged",
    hinglish: "Bhavesh ke 63 organizations mein 240+ open-source contributions hain aur 19 pull requests merge ho chuke hain — Google (aetherux, three-live), faac, libplist, Meshery aur kubernetes/website samet.\nPoori live list: thebhavesh.online/merged",
    more: {
      en: "More detail: his merged work spans Google's aetherux and three-live, the faac audio codec, libplist, Meshery and kubernetes/website. His open-source page tracks every issue and PR live from GitHub, grouped by organization, with merged/open status and exact dates: thebhavesh.online/merged",
      hi: "और detail: उसका merged काम Google के aetherux और three-live, faac audio codec, libplist, Meshery और kubernetes/website में फैला है। उसकी open-source page हर issue और PR को GitHub से live दिखाती है: thebhavesh.online/merged",
      hinglish: "Aur detail: uska merged kaam Google ke aetherux aur three-live, faac audio codec, libplist, Meshery aur kubernetes/website mein faila hai. Uski open-source page har issue aur PR ko GitHub se live dikhati hai: thebhavesh.online/merged",
    },
    next: ['Security research?', 'Projects?', 'Experience?'],
  },
  {
    id: 'security',
    keys: ['security', 'bug bounty', 'bounty', 'vulnerability', 'ghsa', 'advisory', 'hackerone', 'bugcrowd', 'vrp', 'hacking', 'सिक्योरिटी', 'बग बाउंटी', 'वल्नरेबिलिटी', 'हैकिंग'],
    en: "Security research is a core part of Bhavesh's work: he is a bug bounty hunter with 18 private security advisories (GHSA) and 21 vulnerability research reports across Google OSS VRP, Bugcrowd, Mozilla, Eclipse and direct security emails. Private report details stay confidential until fixes ship.\nHis flagship project B0SS is an AI bug bounty agent: hackwithai.xyz",
    hi: "Security research भवेश के काम का मुख्य हिस्सा है: वह bug bounty hunter है, उसके 18 private security advisories (GHSA) और 21 vulnerability research reports हैं — Google OSS VRP, Bugcrowd, Mozilla, Eclipse समेत। Private reports की details fix आने तक confidential रहती हैं।\nउसका flagship project B0SS एक AI bug bounty agent है: hackwithai.xyz",
    hinglish: "Security research Bhavesh ke kaam ka main hissa hai: woh bug bounty hunter hai, uske 18 private security advisories (GHSA) aur 21 vulnerability research reports hain — Google OSS VRP, Bugcrowd, Mozilla, Eclipse samet. Private reports ki details fix aane tak confidential rehti hain.\nUska flagship project B0SS ek AI bug bounty agent hai: hackwithai.xyz",
    more: {
      en: "He reports responsibly: private advisories first, public details only after the fix ships and maintainers agree. The same research mindset powers B0SS, his AI bug bounty agent that plans hunts, runs recon, proves findings and drafts reports inside program scope.",
      hi: "वह responsible तरीके से report करता है: पहले private advisory, public details fix आने और maintainers की सहमति के बाद ही। यही research mindset उसके AI bug bounty agent B0SS के पीछे है।",
      hinglish: "Woh responsible tareeke se report karta hai: pehle private advisory, public details fix aane aur maintainers ki sahmati ke baad hi. Yahi research mindset uske AI bug bounty agent B0SS ke peeche hai.",
    },
    next: ['What is B0SS?', 'Open source work?', 'Contact?'],
  },
  {
    id: 'dsa',
    keys: ['dsa', 'leetcode', 'algorithm', 'algorithms', 'data structure', 'competitive programming', 'problem solving', 'एल्गोरिदम', 'डेटा स्ट्रक्चर', 'लीटकोड'],
    en: "DSA is one of Bhavesh's strongest areas — 522+ problems solved on LeetCode (leetcode.com/u/bhavesh1899287). He practices algorithms and system design daily and teaches DSA patterns through short videos.",
    hi: "DSA भवेश की सबसे मज़बूत strengths में से है — LeetCode पर 522+ problems solve किए हैं (leetcode.com/u/bhavesh1899287)। वह रोज़ algorithms और system design की practice करता है और short videos में DSA patterns सिखाता भी है।",
    hinglish: "DSA Bhavesh ki sabse strong strengths mein se hai — LeetCode par 522+ problems solve kiye hain (leetcode.com/u/bhavesh1899287). Woh roz algorithms aur system design ki practice karta hai aur short videos mein DSA patterns sikhata bhi hai.",
    more: {
      en: "His LeetCode profile is leetcode.com/u/bhavesh1899287 — 522+ solved across easy, medium and hard, with the portfolio's DSA console updating from his live stats.",
      hi: "उसकी LeetCode profile है leetcode.com/u/bhavesh1899287 — easy, medium और hard मिलाकर 522+ solved, और portfolio का DSA console उसकी live stats से update होता है।",
      hinglish: "Uski LeetCode profile hai leetcode.com/u/bhavesh1899287 — easy, medium aur hard milakar 522+ solved, aur portfolio ka DSA console uski live stats se update hota hai.",
    },
    next: ['System design?', 'Skills?', 'Projects?'],
  },
  {
    id: 'systemdesign',
    keys: ['system design', 'scalable', 'architecture', 'distributed systems', 'hld', 'lld', 'सिस्टम डिज़ाइन', 'सिस्टम डिजाइन'],
    en: "System design is one of Bhavesh's core strengths, alongside DSA and backend engineering. He designs scalable backend systems — REST APIs, PostgreSQL, caching, distributed systems and cloud-native architecture — currently as a Backend Engineer (Go) at Obfinity.",
    hi: "System design भवेश की core strengths में से है, DSA और backend engineering के साथ। वह scalable backend systems design करता है — REST APIs, PostgreSQL, caching, distributed systems — अभी Obfinity में Backend Engineer (Go) है।",
    hinglish: "System design Bhavesh ki core strengths mein se hai, DSA aur backend engineering ke saath. Woh scalable backend systems design karta hai — REST APIs, PostgreSQL, caching, distributed systems — abhi Obfinity mein Backend Engineer (Go) hai.",
    more: {
      en: "In practice that means API design, database modelling, caching and queues, and keeping services fast under load — the same thinking behind StudyTop's backend and his Go services at Obfinity.",
      hi: "Practical मतलब: API design, database modelling, caching और queues, और load में भी services fast रखना — यही सोच StudyTop के backend और Obfinity की Go services के पीछे है।",
      hinglish: "Practical matlab: API design, database modelling, caching aur queues, aur load mein bhi services fast rakhna — yahi soch StudyTop ke backend aur Obfinity ki Go services ke peeche hai.",
    },
    next: ['Backend skills?', 'Experience?', 'DSA & LeetCode?'],
  },
  {
    id: 'backend',
    keys: ['backend', 'back-end', 'server', 'api', 'apis', 'node', 'express', 'golang', 'बैकएंड', 'सर्वर'],
    en: "Backend engineering is Bhavesh's main direction: Node.js + Express REST APIs, Go services, MongoDB and PostgreSQL, Redis and JWT auth. He is currently a Backend Engineer (Go) at Obfinity, building an AI cybersecurity platform, and is deepening Java backend engineering (Spring Boot) as his current mastery goal.",
    hi: "Backend engineering भवेश की मुख्य direction है: Node.js + Express REST APIs, Go services, MongoDB, PostgreSQL, Redis और JWT auth। अभी वह Obfinity में Backend Engineer (Go) है, AI cybersecurity platform बना रहा है, और Java backend (Spring Boot) उसका current mastery goal है।",
    hinglish: "Backend engineering Bhavesh ki main direction hai: Node.js + Express REST APIs, Go services, MongoDB, PostgreSQL, Redis aur JWT auth. Abhi woh Obfinity mein Backend Engineer (Go) hai, AI cybersecurity platform bana raha hai, aur Java backend (Spring Boot) uska current mastery goal hai.",
    more: {
      en: "His backend toolkit: REST API design, authentication, database design with PostgreSQL and MongoDB, caching with Redis, and Go services in production at Obfinity.",
      hi: "उसका backend toolkit: REST API design, authentication, PostgreSQL और MongoDB के साथ database design, Redis caching, और Obfinity में production Go services।",
      hinglish: "Uska backend toolkit: REST API design, authentication, PostgreSQL aur MongoDB ke saath database design, Redis caching, aur Obfinity mein production Go services.",
    },
    next: ['Full-stack skills?', 'Experience?', 'Projects?'],
  },
  {
    id: 'fullstack',
    keys: ['full stack', 'full-stack', 'fullstack', 'frontend', 'front-end', 'react', 'ui', 'फुल स्टैक', 'फ्रंटएंड'],
    en: "Bhavesh is a full-stack engineer: React frontends with responsive UI/UX, Node.js/Express and Go backends, MongoDB and PostgreSQL databases. StudyTop and his notes platform are full-stack products he built and runs himself.",
    hi: "भवेश full-stack engineer है: responsive UI/UX के साथ React frontends, Node.js/Express और Go backends, MongoDB और PostgreSQL databases। StudyTop और उसका notes platform उसके खुद बनाए और चलाए full-stack products हैं।",
    hinglish: "Bhavesh full-stack engineer hai: responsive UI/UX ke saath React frontends, Node.js/Express aur Go backends, MongoDB aur PostgreSQL databases. StudyTop aur uska notes platform uske khud banaye aur chalaye full-stack products hain.",
    more: {
      en: "Frontend: React, Vite, HTML, CSS, responsive design. Backend: Node.js, Express, Go, REST APIs, JWT. Databases: MongoDB, PostgreSQL, Redis.",
      hi: "Frontend: React, Vite, HTML, CSS, responsive design। Backend: Node.js, Express, Go, REST APIs, JWT। Databases: MongoDB, PostgreSQL, Redis।",
      hinglish: "Frontend: React, Vite, HTML, CSS, responsive design. Backend: Node.js, Express, Go, REST APIs, JWT. Databases: MongoDB, PostgreSQL, Redis.",
    },
    next: ['Skills?', 'Projects?', 'Experience?'],
  },
  {
    id: 'skills',
    keys: ['skill', 'skills', 'tech stack', 'technology', 'technologies', 'languages', 'framework', 'python', 'docker', 'devops', 'tools', 'स्किल', 'तकनीक', 'टूल'],
    en: "Bhavesh's toolkit:\n• Languages: C, C++, Java, JavaScript, Go, Python, SQL\n• Frontend: React, Vite, HTML, CSS, responsive UI/UX\n• Backend: Node.js, Express, Go, REST APIs, JWT\n• Databases: MongoDB, PostgreSQL, Redis\n• DevOps & tools: Git, GitHub, CI/CD, Docker, Linux, Vercel, Render, Postman\n• Core CS: DSA, system design, OOP, DBMS, OS, networks\n• Security & AI: bug bounty methodology, vulnerability research, Gemini API, AI agents",
    hi: "भवेश का toolkit:\n• Languages: C, C++, Java, JavaScript, Go, Python, SQL\n• Frontend: React, Vite, HTML, CSS, responsive UI/UX\n• Backend: Node.js, Express, Go, REST APIs, JWT\n• Databases: MongoDB, PostgreSQL, Redis\n• DevOps & tools: Git, GitHub, CI/CD, Docker, Linux, Vercel, Render, Postman\n• Core CS: DSA, system design, OOP, DBMS, OS, networks\n• Security & AI: bug bounty methodology, vulnerability research, Gemini API, AI agents",
    hinglish: "Bhavesh ka toolkit:\n• Languages: C, C++, Java, JavaScript, Go, Python, SQL\n• Frontend: React, Vite, HTML, CSS, responsive UI/UX\n• Backend: Node.js, Express, Go, REST APIs, JWT\n• Databases: MongoDB, PostgreSQL, Redis\n• DevOps & tools: Git, GitHub, CI/CD, Docker, Linux, Vercel, Render, Postman\n• Core CS: DSA, system design, OOP, DBMS, OS, networks\n• Security & AI: bug bounty methodology, vulnerability research, Gemini API, AI agents",
    more: {
      en: "His strongest areas are DSA, system design, backend engineering, full-stack engineering, open source and security research — the combination recruiters see across his merged PRs, projects and reports.",
      hi: "उसकी सबसे मज़बूत areas हैं DSA, system design, backend engineering, full-stack engineering, open source और security research — यही combination उसके merged PRs, projects और reports में दिखता है।",
      hinglish: "Uski sabse strong areas hain DSA, system design, backend engineering, full-stack engineering, open source aur security research — yahi combination uske merged PRs, projects aur reports mein dikhta hai.",
    },
    next: ['Projects?', 'Open source work?', 'Experience?'],
  },
  {
    id: 'b0ss',
    keys: ['b0ss', 'boss', 'hackwithai', 'बी0एसएस'],
    en: "B0SS is Bhavesh's flagship project — an elite AI bug bounty hunter. It never stops hunting: bugs are reported the moment they are found while hunting continues, until the whole site is traversed and nothing is left untested. A hierarchy of agents (Manager, Planners, Supervisors, Workers, a Creative Thinker and a GOD agent that removes out-of-scope work) runs the hunt. It was shortlisted at Homingo Hack Days (rank 107 of 179).\nLive: hackwithai.xyz",
    hi: "B0SS भवेश का flagship project है — एक elite AI bug bounty hunter। इसकी hunting कभी रुकती नहीं: bug मिलते ही report होता है और hunting चलती रहती है, जब तक पूरी site traverse न हो जाए। Agents की hierarchy (Manager, Planners, Supervisors, Workers, Creative Thinker और out-of-scope काम हटाने वाला GOD agent) hunt चलाती है। Homingo Hack Days में shortlist हुआ था (179 में rank 107)।\nLive: hackwithai.xyz",
    hinglish: "B0SS Bhavesh ka flagship project hai — ek elite AI bug bounty hunter. Iski hunting kabhi rukti nahi: bug milte hi report hota hai aur hunting chalti rehti hai, jab tak poori site traverse na ho jaye. Agents ki hierarchy (Manager, Planners, Supervisors, Workers, Creative Thinker aur out-of-scope kaam hatane wala GOD agent) hunt chalati hai. Homingo Hack Days mein shortlist hua tha (179 mein rank 107).\nLive: hackwithai.xyz",
    more: {
      en: "B0SS is not a scanner or a linear recon-to-report pipeline — it hunts like a researcher, proves findings before reporting, and keeps testing new pages continuously. Try it: hackwithai.xyz",
      hi: "B0SS कोई scanner या सीधी recon-to-report pipeline नहीं है — यह researcher की तरह hunt करता है, report से पहले findings prove करता है, और नए pages लगातार test करता रहता है। देखो: hackwithai.xyz",
      hinglish: "B0SS koi scanner ya seedhi recon-to-report pipeline nahi hai — ye researcher ki tarah hunt karta hai, report se pehle findings prove karta hai, aur naye pages lagataar test karta rehta hai. Dekho: hackwithai.xyz",
    },
    next: ['Security research?', 'Projects?', 'Hackathons?'],
  },
  {
    id: 'studytop',
    keys: ['studytop', 'study top', 'e-learning', 'elearning'],
    en: "StudyTop is Bhavesh's full-stack e-learning platform — REST APIs, progress tracking, Netflix-style browsing, Continue Watching, streaks and a certificate verifier, with a 98% Lighthouse score.\nLive: study-top.vercel.app",
    hi: "StudyTop भवेश का full-stack e-learning platform है — REST APIs, progress tracking, Netflix-style browsing, Continue Watching, streaks और certificate verifier के साथ, 98% Lighthouse score।\nLive: study-top.vercel.app",
    hinglish: "StudyTop Bhavesh ka full-stack e-learning platform hai — REST APIs, progress tracking, Netflix-style browsing, Continue Watching, streaks aur certificate verifier ke saath, 98% Lighthouse score.\nLive: study-top.vercel.app",
    more: {
      en: "StudyTop shows his full-stack range: product UI, backend APIs, progress and streak logic, and performance work that keeps it at a 98% Lighthouse score.",
      hi: "StudyTop उसकी full-stack range दिखाता है: product UI, backend APIs, progress और streak logic, और performance work जो इसे 98% Lighthouse score पर रखता है।",
      hinglish: "StudyTop uski full-stack range dikhata hai: product UI, backend APIs, progress aur streak logic, aur performance work jo ise 98% Lighthouse score par rakhta hai.",
    },
    next: ['Projects?', 'Skills?', 'Contact?'],
  },
  {
    id: 'docana',
    keys: ['docana', 'healthcare', 'medical', 'gemini', 'clinical'],
    en: "DocAna AI is Bhavesh's AI healthcare document assistant. It reads clinical documents in the browser (pdf.js) and gives plain-language summaries and Q&A grounded only in the document, using the Google Gemini API.\nLive: bhavesh189.github.io/DocAna",
    hi: "DocAna AI भवेश का AI healthcare document assistant है। यह clinical documents को browser में पढ़ता है (pdf.js) और Google Gemini API से सिर्फ़ document के आधार पर आसान भाषा में summary और Q&A देता है।\nLive: bhavesh189.github.io/DocAna",
    hinglish: "DocAna AI Bhavesh ka AI healthcare document assistant hai. Ye clinical documents ko browser mein padhta hai (pdf.js) aur Google Gemini API se sirf document ke basis par aasan bhasha mein summary aur Q&A deta hai.\nLive: bhavesh189.github.io/DocAna",
    more: {
      en: "DocAna is built so answers never go beyond the document itself — important for medical paperwork where invented details would be dangerous.",
      hi: "DocAna इस तरह बना है कि जवाब document से बाहर कभी नहीं जाते — medical paperwork में यह ज़रूरी है, जहाँ गढ़ी हुई detail ख़तरनाक हो सकती है।",
      hinglish: "DocAna is tarah bana hai ki jawab document se bahar kabhi nahi jate — medical paperwork mein ye zaroori hai, jahan gadhi hui detail khatarnak ho sakti hai.",
    },
    next: ['Projects?', 'Skills?', 'Experience?'],
  },
  {
    id: 'notes',
    keys: ['notes website', 'notes app', 'notes.thebhavesh', 'study notes'],
    en: "Bhavesh runs a notes platform for students at notes.thebhavesh.online — previous-year questions, important questions and solutions, subject-wise, with a clean responsive UI he built and maintains himself.",
    hi: "भवेश students के लिए notes platform चलाता है notes.thebhavesh.online पर — previous-year questions, important questions और solutions, subject-wise, साफ़ responsive UI के साथ जो उसने खुद बनाया और maintain करता है।",
    hinglish: "Bhavesh students ke liye notes platform chalata hai notes.thebhavesh.online par — previous-year questions, important questions aur solutions, subject-wise, saaf responsive UI ke saath jo usne khud banaya aur maintain karta hai.",
    more: {
      en: "The notes site is a real product with real users — students email him for access, and he keeps the material updated semester by semester.",
      hi: "Notes site असली users वाला product है — students access के लिए उसे email करते हैं, और वह material हर semester update रखता है।",
      hinglish: "Notes site asli users wala product hai — students access ke liye use email karte hain, aur woh material har semester update rakhta hai.",
    },
    next: ['Projects?', 'Education?', 'Contact?'],
  },
  {
    id: 'projects',
    keys: ['project', 'projects', 'built', 'portfolio work', 'enternet', 'taskwave', 'प्रोजेक्ट', 'बनाया', 'प्रोजेक्ट्स'],
    en: "Bhavesh's main projects:\n1. B0SS — elite AI bug bounty hunter (hackwithai.xyz)\n2. StudyTop — full-stack e-learning platform (study-top.vercel.app)\n3. DocAna AI — AI healthcare document assistant\n4. Notes Web + App — notes.thebhavesh.online\n5. EnterNet — streaming app\n6. TaskWave — social task app\nAsk about any one by name for details.",
    hi: "भवेश के main projects:\n1. B0SS — elite AI bug bounty hunter (hackwithai.xyz)\n2. StudyTop — full-stack e-learning platform (study-top.vercel.app)\n3. DocAna AI — AI healthcare document assistant\n4. Notes Web + App — notes.thebhavesh.online\n5. EnterNet — streaming app\n6. TaskWave — social task app\nकिसी एक का नाम पूछो, detail बताऊँगा।",
    hinglish: "Bhavesh ke main projects:\n1. B0SS — elite AI bug bounty hunter (hackwithai.xyz)\n2. StudyTop — full-stack e-learning platform (study-top.vercel.app)\n3. DocAna AI — AI healthcare document assistant\n4. Notes Web + App — notes.thebhavesh.online\n5. EnterNet — streaming app\n6. TaskWave — social task app\nKisi ek ka naam puchho, detail bataunga.",
    more: {
      en: "Every project is live and clickable from the Work section of this portfolio — B0SS, StudyTop, DocAna and Notes all run in production, not just in screenshots.",
      hi: "हर project live है और इस portfolio के Work section से clickable है — B0SS, StudyTop, DocAna और Notes सब production में चलते हैं, सिर्फ़ screenshots में नहीं।",
      hinglish: "Har project live hai aur is portfolio ke Work section se clickable hai — B0SS, StudyTop, DocAna aur Notes sab production mein chalte hain, sirf screenshots mein nahi.",
    },
    next: ['What is B0SS?', 'StudyTop?', 'DocAna?'],
  },
  {
    id: 'education',
    keys: ['education', 'college', 'university', 'btu', 'degree', 'cgpa', 'btech', 'b.tech', 'student', 'semester', 'कॉलेज', 'पढ़ाई', 'यूनिवर्सिटी', 'सीजीपीए'],
    en: "Bhavesh is pursuing BTech in Computer Science Engineering at Bikaner Technical University (2025 – June 2029), CGPA 9.22/10. Core subjects: DSA, operating systems, DBMS, computer networks and OOP.",
    hi: "भवेश Bikaner Technical University से BTech in Computer Science Engineering कर रहा है (2025 – June 2029), CGPA 9.22/10 है। Core subjects: DSA, operating systems, DBMS, computer networks और OOP।",
    hinglish: "Bhavesh Bikaner Technical University se BTech in Computer Science Engineering kar raha hai (2025 – June 2029), CGPA 9.22/10 hai. Core subjects: DSA, operating systems, DBMS, computer networks aur OOP.",
    more: {
      en: "Alongside college he ships real work: merged PRs in Google projects, security reports, internships and live products — his portfolio's open-source page is the proof: thebhavesh.online/merged",
      hi: "College के साथ-साथ वह असली काम ship करता है: Google projects में merged PRs, security reports, internships और live products — सबूत उसकी open-source page है: thebhavesh.online/merged",
      hinglish: "College ke saath-saath woh asli kaam ship karta hai: Google projects mein merged PRs, security reports, internships aur live products — saboot uski open-source page hai: thebhavesh.online/merged",
    },
    next: ['Experience?', 'Open source work?', 'Resume?'],
  },
  {
    id: 'experience',
    keys: ['experience', 'intern', 'internship', 'job', 'squarecell', 'obfinity', 'kinetrexa', 'company', 'work experience', 'इंटर्न', 'नौकरी', 'एक्सपीरियंस'],
    en: "Bhavesh's experience:\n• Backend Engineer (Go) at Obfinity — AI cybersecurity platform, Go + PostgreSQL (current)\n• Full Stack Web Development Intern at Kinetrexa Software\n• Web Developer Intern at Squarecell Resource India — cut page load time 35% and data latency 40%, earned a Letter of Recommendation",
    hi: "भवेश का experience:\n• Obfinity में Backend Engineer (Go) — AI cybersecurity platform, Go + PostgreSQL (अभी)\n• Kinetrexa Software में Full Stack Web Development Intern\n• Squarecell Resource India में Web Developer Intern — page load time 35% और data latency 40% कम किया, Letter of Recommendation मिला",
    hinglish: "Bhavesh ka experience:\n• Obfinity mein Backend Engineer (Go) — AI cybersecurity platform, Go + PostgreSQL (abhi)\n• Kinetrexa Software mein Full Stack Web Development Intern\n• Squarecell Resource India mein Web Developer Intern — page load time 35% aur data latency 40% kam kiya, Letter of Recommendation mila",
    more: {
      en: "He is open to SDE and full-stack internships/roles. The fastest way to reach him is bhaveshyt.infinity@gmail.com — his résumé in this portfolio has the full timeline.",
      hi: "वह SDE और full-stack internships/roles के लिए open है। सबसे तेज़ संपर्क: bhaveshyt.infinity@gmail.com — पूरी timeline उसके résumé में है।",
      hinglish: "Woh SDE aur full-stack internships/roles ke liye open hai. Sabse tez contact: bhaveshyt.infinity@gmail.com — poori timeline uske résumé mein hai.",
    },
    next: ['Resume?', 'Contact?', 'Projects?'],
  },
  {
    id: 'hackathon',
    keys: ['hackathon', 'hackathons', 'achievement', 'achievements', 'award', 'homingo', 'iiit', 'हैकाथॉन', 'अचीवमेंट'],
    en: "Highlights: B0SS was shortlisted at Homingo Hack Days (Certificate of Merit, rank 107 of 179 shortlisted projects out of 6000+ participants), and Bhavesh competed in the IIIT Delhi Industry Solve Hackathon 2026. He also leads Team Infinity in hackathons.",
    hi: "Highlights: B0SS Homingo Hack Days में shortlist हुआ (Certificate of Merit, 6000+ participants में से 179 shortlisted projects में rank 107), और भवेश ने IIIT Delhi Industry Solve Hackathon 2026 में हिस्सा लिया। वह hackathons में Team Infinity को lead भी करता है।",
    hinglish: "Highlights: B0SS Homingo Hack Days mein shortlist hua (Certificate of Merit, 6000+ participants mein se 179 shortlisted projects mein rank 107), aur Bhavesh ne IIIT Delhi Industry Solve Hackathon 2026 mein hissa liya. Woh hackathons mein Team Infinity ko lead bhi karta hai.",
    more: {
      en: "Beyond hackathons, his biggest recognition is merged code: 19 pull requests merged across Google, faac, libplist, Meshery and kubernetes/website.",
      hi: "Hackathons से आगे, उसकी सबसे बड़ी recognition merged code है: Google, faac, libplist, Meshery और kubernetes/website में 19 pull requests merge हुए हैं।",
      hinglish: "Hackathons se aage, uski sabse badi recognition merged code hai: Google, faac, libplist, Meshery aur kubernetes/website mein 19 pull requests merge hue hain.",
    },
    next: ['Certifications?', 'What is B0SS?', 'Open source work?'],
  },
  {
    id: 'certifications',
    keys: ['certification', 'certifications', 'certificate', 'certificates', 'scaler', 'guvi', 'सर्टिफिकेट', 'सर्टिफिकेशन'],
    en: "Bhavesh's certifications include Full Stack Web Development, Scaler (Node.js), GUVI × HCL and ScholarHat (React) — see the Credentials section of this portfolio for the full list.",
    hi: "भवेश के certifications में Full Stack Web Development, Scaler (Node.js), GUVI × HCL और ScholarHat (React) शामिल हैं — पूरी list इस portfolio के Credentials section में है।",
    hinglish: "Bhavesh ke certifications mein Full Stack Web Development, Scaler (Node.js), GUVI × HCL aur ScholarHat (React) shamil hain — poori list is portfolio ke Credentials section mein hai.",
    more: {
      en: "Certificates aside, he proves skills by shipping: live products, merged open-source PRs and security reports.",
      hi: "Certificates से आगे, वह skills काम ship करके prove करता है: live products, merged open-source PRs और security reports।",
      hinglish: "Certificates se aage, woh skills kaam ship karke prove karta hai: live products, merged open-source PRs aur security reports.",
    },
    next: ['Skills?', 'Hackathons?', 'Resume?'],
  },
  {
    id: 'goals',
    keys: ['goal', 'goals', 'mastery', 'future', 'plan', 'java', 'spring', 'career', 'लक्ष्य', 'भविष्य', 'करियर'],
    en: "Bhavesh's current main goal is Java Backend Engineering Mastery — a 26-week deep dive into Java, Spring Boot, PostgreSQL, Maven and Git, building toward a job-ready junior Java backend engineer profile, alongside system design and elite bug bounty hunting.",
    hi: "भवेश का current main goal है Java Backend Engineering Mastery — Java, Spring Boot, PostgreSQL, Maven और Git की 26 हफ़्तों की deep dive, job-ready junior Java backend engineer बनने की ओर, system design और elite bug bounty hunting के साथ।",
    hinglish: "Bhavesh ka current main goal hai Java Backend Engineering Mastery — Java, Spring Boot, PostgreSQL, Maven aur Git ki 26 hafton ki deep dive, job-ready junior Java backend engineer banne ki ore, system design aur elite bug bounty hunting ke saath.",
    more: {
      en: "His longer arc: software engineering roles, elite bug bounty hunting, identity/security engineering depth, and Infinity-level system design.",
      hi: "उसका लंबा arc: software engineering roles, elite bug bounty hunting, identity/security engineering की गहराई, और Infinity-level system design।",
      hinglish: "Uska lamba arc: software engineering roles, elite bug bounty hunting, identity/security engineering ki gehrai, aur Infinity-level system design.",
    },
    next: ['Backend skills?', 'Experience?', 'Contact?'],
  },
  {
    id: 'hire',
    keys: ['hire', 'why should', 'why bhavesh', 'available', 'open to work', 'recruit', 'हायर', 'क्यों'],
    en: "Why Bhavesh: 240+ open-source contributions with 19 merged PRs (including Google), 18 GHSA security advisories, 522+ LeetCode problems, production backend experience at Obfinity, and live products he built himself. He is open to SDE and full-stack internships/roles — bhaveshyt.infinity@gmail.com",
    hi: "भवेश क्यों: 19 merged PRs के साथ 240+ open-source contributions (Google समेत), 18 GHSA security advisories, 522+ LeetCode problems, Obfinity में production backend experience, और खुद बनाए live products। वह SDE और full-stack internships/roles के लिए open है — bhaveshyt.infinity@gmail.com",
    hinglish: "Bhavesh kyun: 19 merged PRs ke saath 240+ open-source contributions (Google samet), 18 GHSA security advisories, 522+ LeetCode problems, Obfinity mein production backend experience, aur khud banaye live products. Woh SDE aur full-stack internships/roles ke liye open hai — bhaveshyt.infinity@gmail.com",
    more: {
      en: "His résumé sums it up on one page — use the Résumé quick action below, or scroll to the Résumé section of this portfolio.",
      hi: "उसका résumé एक page में सब समेटता है — नीचे Résumé quick action इस्तेमाल करो, या इस portfolio के Résumé section तक scroll करो।",
      hinglish: "Uska résumé ek page mein sab sameta hai — neeche Résumé quick action istemal karo, ya is portfolio ke Résumé section tak scroll karo.",
    },
    next: ['Resume?', 'Contact?', 'Experience?'],
  },
  {
    id: 'contact',
    keys: ['contact', 'email', 'reach', 'linkedin', 'phone', 'connect', 'संपर्क', 'ईमेल', 'कॉन्टैक्ट'],
    en: "You can reach Bhavesh at bhaveshyt.infinity@gmail.com\nGitHub: github.com/Bhavesh189\nLinkedIn: linkedin.com/in/bhaveshsharmainfinity\nHe is open to SDE and full-stack internships/roles.",
    hi: "भवेश से संपर्क: bhaveshyt.infinity@gmail.com\nGitHub: github.com/Bhavesh189\nLinkedIn: linkedin.com/in/bhaveshsharmainfinity\nवह SDE और full-stack internships/roles के लिए open है।",
    hinglish: "Bhavesh se contact: bhaveshyt.infinity@gmail.com\nGitHub: github.com/Bhavesh189\nLinkedIn: linkedin.com/in/bhaveshsharmainfinity\nWoh SDE aur full-stack internships/roles ke liye open hai.",
    more: {
      en: "Email gets the fastest reply. For open-source or security work, his GitHub (github.com/Bhavesh189) shows everything live.",
      hi: "Email पर सबसे तेज़ reply मिलता है। Open-source या security काम के लिए उसका GitHub (github.com/Bhavesh189) सब live दिखाता है।",
      hinglish: "Email par sabse tez reply milta hai. Open-source ya security kaam ke liye uska GitHub (github.com/Bhavesh189) sab live dikhata hai.",
    },
    next: ['Resume?', 'Open source work?', 'Projects?'],
  },
  {
    id: 'resume',
    keys: ['resume', 'résumé', 'cv', 'रेज़्यूमे', 'रिज्यूमे', 'सीवी'],
    en: "Bhavesh's résumé is in the Résumé section of this portfolio — tap the Résumé quick action below. One page: open source (240+ contributions, 19 merged PRs), security research, projects, internships and skills, with clickable project links.",
    hi: "भवेश का résumé इसी portfolio के Résumé section में है — नीचे Résumé quick action दबाओ। एक page: open source (240+ contributions, 19 merged PRs), security research, projects, internships और skills, clickable project links के साथ।",
    hinglish: "Bhavesh ka résumé isi portfolio ke Résumé section mein hai — neeche Résumé quick action dabao. Ek page: open source (240+ contributions, 19 merged PRs), security research, projects, internships aur skills, clickable project links ke saath.",
    more: {
      en: "The résumé title says it: Software Engineer · Backend & Full-Stack · Open Source & Security Research. CGPA 9.22, BTech CSE, Bikaner Technical University.",
      hi: "Résumé का title ही सब कहता है: Software Engineer · Backend & Full-Stack · Open Source & Security Research। CGPA 9.22, BTech CSE, Bikaner Technical University।",
      hinglish: "Résumé ka title hi sab kehta hai: Software Engineer · Backend & Full-Stack · Open Source & Security Research. CGPA 9.22, BTech CSE, Bikaner Technical University.",
    },
    next: ['Contact?', 'Experience?', 'Skills?'],
  },
  {
    id: 'who',
    keys: ['who is', 'about bhavesh', 'introduce', 'yourself', 'kaun hai', 'who is bhavesh', 'कौन है', 'परिचय'],
    en: "Bhavesh Sharma is a software engineer from Jaipur — strong in DSA, system design, backend and full-stack engineering, with 240+ open-source contributions across 63 organizations (including Google), 19 merged PRs, and active security research as a bug bounty hunter. BTech CSE at Bikaner Technical University, CGPA 9.22.",
    hi: "भवेश शर्मा जयपुर का software engineer है — DSA, system design, backend और full-stack engineering में मज़बूत, 63 organizations में 240+ open-source contributions (Google समेत), 19 merged PRs, और bug bounty hunter के रूप में security research करता है। Bikaner Technical University से BTech CSE, CGPA 9.22।",
    hinglish: "Bhavesh Sharma Jaipur ka software engineer hai — DSA, system design, backend aur full-stack engineering mein strong, 63 organizations mein 240+ open-source contributions (Google samet), 19 merged PRs, aur bug bounty hunter ke roop mein security research karta hai. Bikaner Technical University se BTech CSE, CGPA 9.22.",
    more: {
      en: "In one line: Software Engineer | 240+ Open-Source Contributions | System Design & DSA. Ask me about his projects, security research or experience next.",
      hi: "एक line में: Software Engineer | 240+ Open-Source Contributions | System Design & DSA। आगे उसके projects, security research या experience के बारे में पूछो।",
      hinglish: "Ek line mein: Software Engineer | 240+ Open-Source Contributions | System Design & DSA. Aage uske projects, security research ya experience ke baare mein puchho.",
    },
    next: ['Open source work?', 'Projects?', 'Security research?'],
  },
];

const GREETINGS = {
  en: "Hi! I am Bhavesh AI. Ask me about his open-source work, security research, DSA, system design, projects or experience — in English, Hindi or Hinglish.",
  hi: "नमस्ते! मैं Bhavesh AI हूँ। भवेश के open-source काम, security research, DSA, system design, projects या experience के बारे में पूछो।",
  hinglish: "Hi! Main Bhavesh AI hoon. Bhavesh ke open-source kaam, security research, DSA, system design, projects ya experience ke baare mein puchho.",
};

const FALLBACK = {
  en: "I answer from Bhavesh's portfolio, so I only know about him. Try:\n• Open source (240+ contributions, 19 merged PRs)\n• Security research / bug bounty\n• DSA & LeetCode\n• System design & backend\n• Projects (B0SS, StudyTop, DocAna)\n• Experience, education, résumé, contact",
  hi: "मैं भवेश के portfolio से जवाब देता हूँ, इसलिए सिर्फ़ उसके बारे में जानता हूँ। ये पूछो:\n• Open source (240+ contributions, 19 merged PRs)\n• Security research / bug bounty\n• DSA और LeetCode\n• System design और backend\n• Projects (B0SS, StudyTop, DocAna)\n• Experience, education, résumé, contact",
  hinglish: "Main Bhavesh ke portfolio se jawab deta hoon, isliye sirf uske baare mein jaanta hoon. Ye puchho:\n• Open source (240+ contributions, 19 merged PRs)\n• Security research / bug bounty\n• DSA aur LeetCode\n• System design aur backend\n• Projects (B0SS, StudyTop, DocAna)\n• Experience, education, résumé, contact",
};

const HINGLISH_WORDS = [
  'kya', 'hai', 'hain', 'bhai', 'batao', 'bata', 'kaise', 'mera', 'meri', 'kaun',
  'kab', 'kahan', 'kyun', 'kyu', 'nahi', 'haan', 'acha', 'accha', 'kar', 'raha',
  'rahi', 'chahiye', 'kitna', 'kitne', 'uske', 'uska', 'yeh', 'woh', 'aur',
  'mein', 'par', 'bhi', 'toh', 'matlab', 'samjha', 'dikhao', 'suno', 'bolo',
  'ke', 'ka', 'ki', 'se', 'ne', 'ho', 'tha', 'thi', 'karo', 'de', 'do',
];

// Common misspellings -> canonical topic word, so typos still match.
const SYNONYMS = {
  resme: 'resume', rezume: 'resume', leetcoe: 'leetcode', leetcodee: 'leetcode',
  projcts: 'projects', projet: 'project', experince: 'experience', experiance: 'experience',
  skilz: 'skills', skils: 'skills', securty: 'security', opensorce: 'opensource',
  contributons: 'contributions', mergd: 'merged', hackaton: 'hackathon',
  certifcate: 'certificate', educaton: 'education', collage: 'college',
  bakend: 'backend', frontnd: 'frontend', datastructure: 'dsa', algos: 'algorithm',
  bhaves: 'bhavesh', bavesh: 'bhavesh', sharmaa: 'sharma', gitub: 'github',
  linkdin: 'linkedin', emial: 'email', contct: 'contact', golang: 'golang',
};

export function detectLanguage(text) {
  if (/[\u0900-\u097F]/.test(text)) return 'hi';
  const words = text.toLowerCase().replace(/[^a-z\s]/g, ' ').split(/\s+/).filter(Boolean);
  const hits = words.filter((w) => HINGLISH_WORDS.includes(w)).length;
  if (hits >= 2 || (hits >= 1 && words.length <= 5)) return 'hinglish';
  return 'en';
}

function normalize(text) {
  return text
    .toLowerCase()
    .replace(/[?!.,;:'"()[\]{}]/g, ' ')
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => SYNONYMS[w] || w)
    .join(' ');
}

// Small Levenshtein for fuzzy word matching (typos like "securty", "projcts").
function editDistance(a, b) {
  if (Math.abs(a.length - b.length) > 2) return 99;
  const dp = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 0; j <= b.length; j += 1) dp[0][j] = j;
  for (let i = 1; i <= a.length; i += 1) {
    for (let j = 1; j <= b.length; j += 1) {
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)
      );
    }
  }
  return dp[a.length][b.length];
}

function scoreTopic(topic, clean, words) {
  let score = 0;
  for (const key of topic.keys) {
    if (clean.includes(key)) {
      score += key.includes(' ') ? 4 : 2;
    } else if (!key.includes(' ') && key.length >= 5 && !/[\u0900-\u097F]/.test(key)) {
      // Fuzzy: a query word within edit distance 1-2 of the keyword counts.
      const limit = key.length >= 8 ? 2 : 1;
      if (words.some((w) => w.length >= 4 && editDistance(w, key) <= limit)) score += 1;
    }
  }
  return score;
}

const FOLLOW_UP = /(aur batao|aur bata|tell me more|more detail|details|detail mein|uske baare|iske baare|usi ke|continue|aage bata|phir kya|example|link|और बताओ|और बताइए|विस्तार|उसके बारे|लिंक)/;

export function answerLocally(query, context = {}) {
  const lang = detectLanguage(query);
  const clean = ` ${normalize(query)} `;
  const words = clean.trim().split(/\s+/).filter(Boolean);

  if (/^\s*(hi|hello|hey|namaste|नमस्ते|hii+|yo)\b/.test(query.toLowerCase()) && query.trim().length < 25) {
    return { text: GREETINGS[lang], lang, matched: true, topicId: context.topicId || null };
  }
  if (/(thank|shukriya|dhanyavad|धन्यवाद|शुक्रिया)/.test(clean)) {
    const thanks = {
      en: "You're welcome! Anything else about Bhavesh?",
      hi: 'धन्यवाद! भवेश के बारे में कुछ और पूछना है?',
      hinglish: 'Welcome bhai! Bhavesh ke baare mein kuch aur puchhna hai?',
    };
    return { text: thanks[lang], lang, matched: true, topicId: context.topicId || null };
  }

  const scored = TOPICS
    .map((topic) => ({ topic, score: scoreTopic(topic, clean, words) }))
    .filter((s) => s.score > 0)
    .sort((a, b) => b.score - a.score);

  // Follow-up with no strong new topic: continue the previous one.
  if (context.topicId && FOLLOW_UP.test(query.toLowerCase()) && (!scored.length || scored[0].score < 4)) {
    const prev = TOPICS.find((t) => t.id === context.topicId);
    if (prev) {
      return { text: prev.more[lang], lang, matched: true, topicId: prev.id, next: prev.next };
    }
  }

  if (scored.length) {
    const [top, second] = scored;
    // Two clear intents in one question: answer both, briefly joined.
    if (second && second.score >= 4 && top.score - second.score <= 2) {
      return {
        text: `${top.topic[lang]}\n\n${second.topic[lang]}`,
        lang,
        matched: true,
        topicId: top.topic.id,
        next: top.topic.next,
      };
    }
    return { text: top.topic[lang], lang, matched: true, topicId: top.topic.id, next: top.topic.next };
  }

  // Bare follow-up words with context but no keyword at all.
  if (context.topicId && words.length <= 4) {
    const prev = TOPICS.find((t) => t.id === context.topicId);
    if (prev) return { text: prev.more[lang], lang, matched: true, topicId: prev.id, next: prev.next };
  }

  return { text: FALLBACK[lang], lang, matched: false, topicId: context.topicId || null };
}

const DEFAULT_SUGGESTIONS = ['Open source work?', 'Security research?', 'DSA & LeetCode?', 'Projects?', 'Experience?'];

// Quick actions: real navigation, not just questions.
const QUICK_ACTIONS = [
  { label: 'Résumé', href: '#resume' },
  { label: 'Merged PRs', href: '/merged' },
  { label: 'Contact', href: '#contact' },
  { label: 'GitHub', href: 'https://github.com/Bhavesh189' },
];

// Turn bare URLs / emails in bot answers into clickable links.
function renderText(text) {
  const parts = text.split(/(\b[\w.+-]+@[\w-]+\.[\w.]+\b|(?:https?:\/\/)?(?:[\w-]+\.)+(?:online|xyz|app|io|com)(?:\/[\w./-]*)?)/g);
  return parts.map((part, i) => {
    if (!part) return null;
    if (/^[\w.+-]+@/.test(part)) {
      return (
        <a key={i} href={`mailto:${part}`} style={{ color: 'inherit', textDecoration: 'underline' }}>
          {part}
        </a>
      );
    }
    if (/^(https?:\/\/)?([\w-]+\.)+(online|xyz|app|io|com)/.test(part)) {
      const href = part.startsWith('http') ? part : `https://${part}`;
      return (
        <a key={i} href={href} target="_blank" rel="noreferrer" style={{ color: 'inherit', textDecoration: 'underline' }}>
          {part}
        </a>
      );
    }
    return part;
  });
}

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
  const [answerMode, setAnswerMode] = useState('portfolio');
  const pendingRef = useRef(false);
  const requestRef = useRef(null);
  const mountedRef = useRef(true);
  const [suggestions, setSuggestions] = useState(DEFAULT_SUGGESTIONS);
  const topicRef = useRef(null);
  const streamRef = useRef(null);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping, isOpen]);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      requestRef.current?.abort();
      if (streamRef.current) clearInterval(streamRef.current);
    };
  }, []);

  useEffect(() => {
    if (controlled) return undefined;
    const handleOpen = () => setInternalOpen(true);
    window.addEventListener('open-bhavesh-ai', handleOpen);
    return () => window.removeEventListener('open-bhavesh-ai', handleOpen);
  }, [controlled]);

  useEffect(() => {
    if (!controlled && autoOpen) setInternalOpen(true);
  }, [autoOpen, controlled]);

  // Stream the bot reply character-chunk by chunk for a typing feel.
  const streamReply = useCallback((fullText, time) => {
    setMessages((prev) => [...prev, { sender: 'bot', text: '', time }]);
    let shown = 0;
    const step = Math.max(2, Math.ceil(fullText.length / 60));
    streamRef.current = setInterval(() => {
      shown = Math.min(fullText.length, shown + step);
      const partial = fullText.slice(0, shown);
      setMessages((prev) => {
        const copy = [...prev];
        copy[copy.length - 1] = { ...copy[copy.length - 1], text: partial };
        return copy;
      });
      if (shown >= fullText.length) {
        clearInterval(streamRef.current);
        streamRef.current = null;
        pendingRef.current = false;
        setIsTyping(false);
      }
    }, 16);
  }, []);

  const ask = async (raw) => {
    const question = raw.trim().slice(0, 1600);
    if (!question || pendingRef.current) return;
    pendingRef.current = true;
    const time = () => new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const next = [...messages, { sender: 'user', text: question, time: time() }];
    setMessages(next);
    setInput('');
    setIsTyping(true);

    // Always prepare a local answer in case the key is not configured, the
    // site is hosted statically, the provider is unavailable, or quota is hit.
    const reply = answerLocally(question, { topicId: topicRef.current });
    if (reply.topicId) topicRef.current = reply.topicId;
    if (reply.next) setSuggestions(reply.next);
    let textToShow = reply.text;
    let mode = 'local';
    const aborter = new AbortController();
    requestRef.current = aborter;
    const timeout = window.setTimeout(() => aborter.abort(), 18000);
    try {
      const history = [];
      let size = 0;
      for (const msg of next.slice(1).slice(-9).reverse()) {
        const content = msg.text.slice(0, 1600);
        if (!content.trim() || size + content.length > 6000) break;
        history.unshift({ role: msg.sender === 'user' ? 'user' : 'assistant', content });
        size += content.length;
      }
      const endpoint = import.meta.env.VITE_PORTFOLIO_API_URL || '/api/portfolio-chat';
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: aborter.signal,
        body: JSON.stringify({ messages: history }),
      });
      if (response.ok) {
        const data = await response.json();
        if (typeof data.answer === 'string' && data.answer.trim()) {
          textToShow = data.answer.trim().slice(0, 5000);
          mode = 'live';
        }
      }
    } catch {
      // No provider details or credentials are exposed. Use local facts.
    } finally {
      window.clearTimeout(timeout);
      if (mountedRef.current) {
        setAnswerMode(mode);
        streamReply(textToShow, time());
      }
    }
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
                  <span className="ai-profile-status">{answerMode === 'live' ? 'AI-powered answer' : answerMode === 'local' ? 'Local portfolio FAQ' : 'open source · DSA · projects'}</span>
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

            <div className="ai-chat-messages" role="log" aria-live="polite">
              {messages.map((msg, idx) => (
                <div key={idx} className={`ai-message-row ${msg.sender === 'user' ? 'is-user' : 'is-bot'}`}>
                  {msg.sender === 'bot' && <div className="ai-msg-avatar">BS</div>}
                  <div className="ai-msg-bubble">
                    <p className="ai-msg-text">{msg.sender === 'bot' ? renderText(msg.text) : msg.text}</p>
                    <span className="ai-msg-time">{msg.time}</span>
                  </div>
                </div>
              ))}

              {isTyping && messages[messages.length - 1]?.sender === 'user' && (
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
              {suggestions.map((s) => (
                <button key={s} type="button" className="ai-suggestion-chip" onClick={() => ask(s)} disabled={isTyping}>
                  {s}
                </button>
              ))}
              {QUICK_ACTIONS.map((a) => (
                <a
                  key={a.label}
                  className="ai-suggestion-chip"
                  href={a.href}
                  {...(a.href.startsWith('http') ? { target: '_blank', rel: 'noreferrer' } : {})}
                  onClick={() => {
                    if (a.href.startsWith('#')) setIsOpen(false);
                  }}
                  style={{ textDecoration: 'none' }}
                >
                  {a.label} ↗
                </a>
              ))}
            </div>

            <form className="ai-chat-input-form" onSubmit={handleSend}>
              <input
                type="text"
                placeholder="Ask about open source, DSA, projects..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                maxLength={1600}
                aria-label="Ask about Bhavesh"
              />
              <button type="submit" className="ai-send-btn" aria-label="Send message" disabled={isTyping || !input.trim()}>
                <FiSend size={16} />
              </button>
            </form>
            <p className="ai-privacy-note">Questions may be sent to an AI provider. Do not share private information.</p>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
