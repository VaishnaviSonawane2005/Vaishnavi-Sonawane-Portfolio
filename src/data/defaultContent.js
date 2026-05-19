export const defaultProjects = [
  { id: 'p1', title: 'SmartResQ-AI: Self-Healing Emergency Mesh', subtitle: 'KPIT Sparkle 2026 Finalist', description: 'Designed a decentralized V2V mesh communication system enabling data relay in zero-connectivity disaster zones. Implemented self-healing routing logic.', tech: ['IoT', 'AI', 'Mesh Networking', 'Edge Computing'], liveLink: '', githubLink: '', order: 1 },
  { id: 'p2', title: 'JeevanSetu: Blood & Organ Donation', subtitle: 'Full Stack Platform', description: 'Built a role-based platform enabling real-time donor availability tracking and secure patient coordination. Integrated QR-based ID verification.', tech: ['PHP', 'MySQL', 'Firebase', 'RBAC'], liveLink: '', githubLink: '', order: 2 },
  { id: 'p3', title: 'Saiseva Tours & Travels App', subtitle: 'Android Application', description: 'Developed an Android application that digitized booking and operational workflows for a local travel business. Integrated Firebase Realtime DB.', tech: ['Android Studio', 'Java', 'Firebase'], liveLink: '', githubLink: '', order: 3 },
  { id: 'p4', title: 'Car Maintenance Management System', subtitle: 'Multi-portal System', description: 'Built a multi-portal system with user, admin, and mechanic interfaces featuring service request workflows, billing engine, and real-time notifications.', tech: ['PHP', 'MySQL', 'Authentication'], liveLink: '', githubLink: '', order: 4 }
];

export const defaultSkills = [
  { id: 's1', title: 'Languages', iconString: 'code', skills: ['Java', 'Python', 'C', 'PHP', 'SQL', 'JavaScript'], order: 1 },
  { id: 's2', title: 'Web & Backend', iconString: 'database', skills: ['React.js', 'Node.js', 'FastAPI', 'REST APIs', 'Firebase', 'HTML5', 'CSS3', 'Bootstrap', 'MongoDB'], order: 2 },
  { id: 's3', title: 'Cloud & Tools', iconString: 'cloud', skills: ['AWS (EC2, S3, IAM)', 'Git', 'GitHub', 'Linux', 'Android Studio', 'Figma'], order: 3 },
  { id: 's4', title: 'Core CS & Security', iconString: 'security', skills: ['Network Security', 'Cryptography', 'Ethical Hacking', 'OWASP Top 10', 'JWT Auth', 'DBMS', 'OOP', 'Data Structures'], order: 4 }
];

export const defaultAbout = {
  heading: 'System',
  highlight: 'Architecture',
  paragraphOne: 'I am a third-year B.Tech student in Information Technology with Honors in Cybersecurity. I specialize in building resilient, scalable, and impenetrable systems.',
  paragraphTwo: 'From engineering AI-driven platforms to decentralizing emergency communication meshes, I thrive at the intersection of complex problem solving and elegant code execution.',
  highlights: [
    { icon: 'shield', label: 'Cybersecurity' },
    { icon: 'network', label: 'Networking' },
    { icon: 'database', label: 'Full-Stack' }
  ]
};

export const defaultInternships = [
  {
    id: 'i1',
    title: 'Software Development Intern (VI 6.0)',
    organization: 'Infosys Springboard | Project: EcoBazaarX',
    date: 'Oct 2025 - Jan 2026',
    points: [
      'Engineered an AI-powered shopping assistant that analyzed product carbon footprints and generated eco-friendly alternatives.',
      'Designed and implemented RESTful APIs backed by MongoDB; integrated secure authentication (JWT) and role-based access.',
      'Followed Agile methodology with sprint planning, code reviews, and continuous integration.'
    ],
    order: 2
  },
  {
    id: 'i2',
    title: 'Virtual Internship - Pragati',
    organization: 'Infosys Springboard',
    date: '2024',
    points: [
      'Built full-stack web modules using HTML5, CSS3, JavaScript, PHP, and MySQL; earned Frontend Web Developer Certification.',
      'Implemented server-side validation, input sanitization, and secure form handling with database integration.'
    ],
    order: 3
  }
];

export const defaultTrainings = [
  {
    id: 't1',
    title: 'Industrial Training - Full Stack & Cloud',
    organization: 'RPG Zensar ESD (Zensar Technologies)',
    date: 'Dec 2025 - Feb 2026',
    points: [
      'Learned SQL queries and backend logic, improving database response efficiency during enterprise-scale simulations.',
      'Completed intensive training in Core Java, Python scripting, MySQL optimization, and AWS (IAM, EC2, S3).',
      'Gained exposure to cloud deployment pipelines, OOP design patterns, and enterprise-grade coding standards.'
    ],
    order: 1
  }
];
