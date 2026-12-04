import type { CareerCatalogItem } from '../types/career';

export const CAREER_CATEGORIES = [
  'Software Engineering',
  'Artificial Intelligence',
  'Data Science',
  'Cybersecurity',
  'Cloud Computing',
  'Web Development',
  'Mobile App Development',
  'Electronics and Embedded Systems',
  'Business and Management',
  'Design and Creative Careers',
  'Research and Higher Education',
] as const;

export const CAREER_CATALOG: CareerCatalogItem[] = [
  {
    id: 'software-engineering',
    title: 'Software Engineer',
    category: 'Software Engineering',
    description:
      'Design, build, test, and maintain reliable software systems across backend services, developer tools, and distributed applications.',
    requiredSkills: [
      'Data Structures & Algorithms',
      'Object-Oriented Design',
      'System Design Fundamentals',
      'Automated Testing & Debugging',
      'Databases (SQL & NoSQL)',
      'Version Control (Git)',
    ],
    educationalQualifications: [
      'B.Tech / B.E. / B.Sc. in Computer Science or IT (or equivalent STEM degree)',
      'Strong self-taught portfolio with production projects for non-CS students',
    ],
    toolsAndTechnologies: ['Java', 'Python', 'C++', 'TypeScript', 'Git', 'Docker', 'PostgreSQL', 'Linux'],
    jobRoles: [
      'Software Development Engineer (SDE-1)',
      'Backend Systems Engineer',
      'Platform Engineer',
      'Site Reliability Engineer',
    ],
    careerOpportunities: [
      'Product technology companies and global software firms',
      'Fintech, SaaS, health-tech, and enterprise infrastructure teams',
      'Early-stage startups and open-source engineering fellowships',
    ],
    beginnerLearningPath: [
      'Master one primary language (Python, Java, or C++) and clean code habits',
      'Practice core Data Structures & Algorithms (arrays, trees, graphs, dynamic programming)',
      'Build 2 backend or full-stack applications with authentication and a database',
      'Learn Git workflows, unit testing, and basic Linux CLI',
    ],
    futureGrowth:
      'High global demand with clear progression from Junior Engineer to Senior, Staff, or Engineering Manager.',
  },
  {
    id: 'artificial-intelligence',
    title: 'AI & Machine Learning Engineer',
    category: 'Artificial Intelligence',
    description:
      'Build intelligent systems using machine learning, deep learning, natural language processing, and generative AI APIs.',
    requiredSkills: [
      'Python Programming',
      'Linear Algebra, Calculus & Probability',
      'Supervised & Unsupervised Learning',
      'Neural Networks & Transformers',
      'Prompt Engineering & LLM Evaluation',
      'Model Deployment & MLOps Basics',
    ],
    educationalQualifications: [
      'Bachelor’s in CS, AI, Data Science, Mathematics, or Engineering',
      'Master’s or specialized research projects helpful for core R&D roles',
    ],
    toolsAndTechnologies: ['Python', 'PyTorch', 'TensorFlow', 'Scikit-learn', 'Hugging Face', 'Gemini API', 'FastAPI'],
    jobRoles: [
      'Machine Learning Engineer',
      'Applied AI Engineer',
      'NLP / Computer Vision Engineer',
      'AI Solutions Architect',
    ],
    careerOpportunities: [
      'AI research labs and applied generative AI product teams',
      'Autonomous systems, medical imaging, and conversational AI startups',
      'Enterprise automation and intelligent search teams',
    ],
    beginnerLearningPath: [
      'Build strong Python and NumPy/Pandas data manipulation fluency',
      'Learn probability, matrices, and gradient descent fundamentals',
      'Train classical ML models with Scikit-learn before moving to PyTorch',
      'Build an end-to-end AI application with evaluation metrics and clean API deployment',
    ],
    futureGrowth:
      'Rapidly expanding field across every industry as organizations integrate applied machine learning and agentic workflows.',
  },
  {
    id: 'data-science',
    title: 'Data Scientist & Analyst',
    category: 'Data Science',
    description:
      'Extract actionable insights from complex datasets using statistical modeling, SQL querying, experimentation, and visual storytelling.',
    requiredSkills: [
      'SQL & Relational Querying',
      'Statistics & Hypothesis Testing',
      'Data Cleaning & Wrangling',
      'Exploratory Data Analysis',
      'Data Visualization',
      'Predictive Modeling',
    ],
    educationalQualifications: [
      'Degree in Statistics, Mathematics, Economics, Computer Science, or Engineering',
      'Domain knowledge combined with verifiable analytical case studies',
    ],
    toolsAndTechnologies: ['Python', 'R', 'SQL', 'Pandas', 'Tableau', 'Power BI', 'Jupyter', 'BigQuery'],
    jobRoles: [
      'Data Analyst',
      'Data Scientist',
      'Product Analyst',
      'Business Intelligence Engineer',
    ],
    careerOpportunities: [
      'E-commerce, logistics, healthcare, banking, and consumer tech companies',
      'Consulting firms and public policy research institutes',
    ],
    beginnerLearningPath: [
      'Master SQL joins, window functions, and aggregations',
      'Learn Python (Pandas, Matplotlib) and descriptive/inferential statistics',
      'Complete 3 real-world dataset case studies with clear business recommendations',
      'Build interactive dashboards in Tableau, Power BI, or web charts',
    ],
    futureGrowth:
      'Steady long-term need for professionals who can translate noisy operational data into measurable decisions.',
  },
  {
    id: 'cybersecurity',
    title: 'Cybersecurity Analyst & Engineer',
    category: 'Cybersecurity',
    description:
      'Protect networks, cloud infrastructure, and web applications from threats through vulnerability assessment, monitoring, and secure architecture.',
    requiredSkills: [
      'Computer Networks & TCP/IP',
      'Operating Systems & Linux Security',
      'OWASP Top 10 Web Vulnerabilities',
      'Cryptography Fundamentals',
      'Incident Response & Log Analysis',
      'Ethical Hacking & Defense',
    ],
    educationalQualifications: [
      'B.Tech / B.Sc. in Cybersecurity, CS, or IT',
      'Industry certifications (e.g., CompTIA Security+, eJPT) boost internship readiness',
    ],
    toolsAndTechnologies: ['Linux', 'Wireshark', 'Nmap', 'Burp Suite', 'Splunk', 'Python', 'Metasploit'],
    jobRoles: [
      'Security Operations Center (SOC) Analyst',
      'Application Security Engineer',
      'Penetration Tester',
      'Cloud Security Engineer',
    ],
    careerOpportunities: [
      'Financial institutions, defense/aerospace, and cloud service providers',
      'Dedicated cybersecurity consultancies and bug bounty programs',
    ],
    beginnerLearningPath: [
      'Understand networking layers, DNS, HTTP/HTTPS, and firewalls',
      'Practice Linux administration and bash/Python scripting',
      'Solve hands-on defensive and offensive labs on TryHackMe or OverTheWire',
      'Document vulnerability write-ups and secure remediation steps',
    ],
    futureGrowth:
      'Critical shortage of skilled defenders globally makes cybersecurity one of the most resilient technical careers.',
  },
  {
    id: 'cloud-computing',
    title: 'Cloud & DevOps Engineer',
    category: 'Cloud Computing',
    description:
      'Architect scalable cloud infrastructure, automate CI/CD delivery pipelines, and ensure high availability for modern applications.',
    requiredSkills: [
      'Linux Administration & Shell Scripting',
      'Networking & IAM Security',
      'Containers & Orchestration',
      'Infrastructure as Code (IaC)',
      'CI/CD Automation',
      'Monitoring & Observability',
    ],
    educationalQualifications: [
      'Bachelor’s in Computer Science, IT, or Electronics',
      'Cloud practitioner/associate certifications strengthen practical credibility',
    ],
    toolsAndTechnologies: ['Google Cloud', 'AWS', 'Docker', 'Kubernetes', 'Terraform', 'GitHub Actions', 'Nginx'],
    jobRoles: [
      'Cloud Engineer',
      'DevOps Engineer',
      'Infrastructure Automation Engineer',
      'Cloud Solutions Architect',
    ],
    careerOpportunities: [
      'SaaS enterprises, cloud consulting partners, and managed infrastructure teams',
      'High-traffic media, fintech, and gaming platforms',
    ],
    beginnerLearningPath: [
      'Get comfortable with Linux processes, permissions, and SSH',
      'Containerize a full-stack web app using Docker and Docker Compose',
      'Set up automated testing and deployment with GitHub Actions',
      'Deploy services to Cloud Run or Kubernetes and practice Terraform basics',
    ],
    futureGrowth:
      'Strong upward trajectory as organizations modernize legacy systems into cloud-native architectures.',
  },
  {
    id: 'web-development',
    title: 'Full-Stack Web Developer',
    category: 'Web Development',
    description:
      'Create fast, accessible, interactive web applications across responsive frontends, REST/GraphQL APIs, and persistent databases.',
    requiredSkills: [
      'HTML5, CSS3 & Accessibility',
      'Modern JavaScript & TypeScript',
      'Component Frameworks (React)',
      'Backend APIs & Authentication',
      'Database Modeling & Security',
      'Web Performance Optimization',
    ],
    educationalQualifications: [
      'Open to all academic backgrounds with strong deployed project portfolios',
      'CS/IT degrees remain common for campus placements',
    ],
    toolsAndTechnologies: ['TypeScript', 'React', 'Tailwind CSS', 'Node.js', 'Express', 'PostgreSQL', 'Firebase'],
    jobRoles: [
      'Frontend Engineer',
      'Full-Stack Web Developer',
      'UI Engineer',
      'Web Platform Developer',
    ],
    careerOpportunities: [
      'Product startups, digital studios, SaaS companies, and remote engineering teams',
      'Freelance and independent software product building',
    ],
    beginnerLearningPath: [
      'Learn semantic HTML, responsive Flexbox/Grid CSS, and core JavaScript',
      'Build interactive state-driven interfaces with React and TypeScript',
      'Connect your frontend to an Express/Node API and cloud database',
      'Deploy live projects with clean documentation and responsive mobile testing',
    ],
    futureGrowth:
      'Versatile foundation that bridges into product engineering, mobile cross-platform, and AI web apps.',
  },
  {
    id: 'mobile-app-development',
    title: 'Mobile App Developer',
    category: 'Mobile App Development',
    description:
      'Build smooth, offline-resilient iOS and Android applications that leverage device hardware, sensors, and real-time cloud sync.',
    requiredSkills: [
      'Mobile UI/UX Patterns',
      'State Management & Navigation',
      'REST API & Local Storage Sync',
      'Native or Cross-Platform SDKs',
      'App Performance & Battery Profiling',
      'App Store / Play Store Publishing',
    ],
    educationalQualifications: [
      'Bachelor’s in CS, IT, or strong portfolio of published mobile apps',
    ],
    toolsAndTechnologies: ['Kotlin', 'Swift', 'React Native', 'Flutter', 'Firebase', 'SQLite', 'Android Studio'],
    jobRoles: [
      'Android Developer',
      'iOS Developer',
      'Cross-Platform Mobile Engineer',
      'Mobile Product Engineer',
    ],
    careerOpportunities: [
      'Consumer apps, e-commerce, mobility, edtech, and fintech companies',
      'Independent app publishing and studio engineering roles',
    ],
    beginnerLearningPath: [
      'Pick one path: Kotlin (Android), Swift (iOS), or Flutter/React Native',
      'Build multi-screen apps with local persistence and API integration',
      'Implement authentication, push notifications, and offline caching',
      'Publish a polished demo app or open-source APK/TestFlight build',
    ],
    futureGrowth:
      'Consistent demand as mobile remains the primary computing surface for billions of daily users.',
  },
  {
    id: 'electronics-embedded',
    title: 'Electronics & Embedded Systems Engineer',
    category: 'Electronics and Embedded Systems',
    description:
      'Develop firmware, microcontroller systems, IoT devices, and hardware-software interfaces powering robotics, automotive, and consumer electronics.',
    requiredSkills: [
      'Embedded C & C++',
      'Digital & Analog Circuit Fundamentals',
      'Microcontrollers & RTOS',
      'Communication Protocols (I2C, SPI, UART, CAN)',
      'PCB Design Basics',
      'Hardware Debugging (Oscilloscope, Logic Analyzer)',
    ],
    educationalQualifications: [
      'B.Tech / B.E. in Electronics & Communication (ECE), Electrical, or Mechatronics',
    ],
    toolsAndTechnologies: ['C', 'C++', 'ESP32 / STM32', 'Arduino', 'FreeRTOS', 'KiCad', 'MATLAB', 'MQTT'],
    jobRoles: [
      'Embedded Software Engineer',
      'Firmware Developer',
      'IoT Systems Engineer',
      'VLSI / Hardware Verification Engineer',
    ],
    careerOpportunities: [
      'Semiconductor firms, EV & automotive makers, robotics, and aerospace',
      'Consumer hardware, medical devices, and industrial IoT companies',
    ],
    beginnerLearningPath: [
      'Master C pointers, bitwise operations, and memory management',
      'Build sensor and actuator projects using Arduino or ESP32',
      'Learn UART, I2C, SPI protocols and interrupt-driven programming',
      'Explore FreeRTOS multitasking and design a basic 2-layer PCB in KiCad',
    ],
    futureGrowth:
      'Strong long-term stability driven by EVs, edge AI hardware, robotics, and industrial automation.',
  },
  {
    id: 'business-management',
    title: 'Product & Business Management',
    category: 'Business and Management',
    description:
      'Bridge customer needs, business strategy, and engineering execution to launch products, optimize operations, and drive measurable growth.',
    requiredSkills: [
      'Product Discovery & User Research',
      'Structured Problem Solving',
      'Data Literacy & Metrics (KPIs)',
      'Stakeholder Communication',
      'Roadmapping & Prioritization',
      'Go-to-Market Strategy',
    ],
    educationalQualifications: [
      'Any undergraduate degree (BBA, B.Com, B.Tech, Economics); MBA helpful later',
      'Campus leadership, case competitions, and product teardowns stand out',
    ],
    toolsAndTechnologies: ['SQL', 'Excel / Sheets', 'Figma', 'Notion', 'Jira', 'Google Analytics'],
    jobRoles: [
      'Associate Product Manager (APM)',
      'Business Analyst',
      'Management Consultant',
      'Operations & Strategy Associate',
    ],
    careerOpportunities: [
      'Technology APM programs, consulting firms, and high-growth startups',
      'Corporate strategy, finance, and operations leadership tracks',
    ],
    beginnerLearningPath: [
      'Write 3 structured product teardowns analyzing user pain points and metrics',
      'Learn foundational SQL and spreadsheet modeling for business cases',
      'Collaborate with student developers or designers to ship a small campus project',
      'Practice product sense, estimation, and analytical case interviews',
    ],
    futureGrowth:
      'Broad leadership pathway leading to Senior Product Manager, Director of Strategy, or Startup Founder.',
  },
  {
    id: 'design-creative',
    title: 'UI/UX & Product Designer',
    category: 'Design and Creative Careers',
    description:
      'Craft intuitive, accessible digital experiences through user research, information architecture, visual typography, and interactive prototyping.',
    requiredSkills: [
      'User Research & Usability Testing',
      'Wireframing & Information Architecture',
      'Visual Hierarchy & Typography',
      'Design Systems & Component Libraries',
      'Interactive Prototyping',
      'Accessibility Standards (WCAG)',
    ],
    educationalQualifications: [
      'B.Des, HCI, Fine Arts, or any degree backed by a compelling case-study portfolio',
    ],
    toolsAndTechnologies: ['Figma', 'FigJam', 'Adobe Creative Cloud', 'HTML/CSS Basics', 'Webflow', 'Maze'],
    jobRoles: [
      'UI/UX Designer',
      'Product Designer',
      'Design Systems Specialist',
      'UX Researcher',
    ],
    careerOpportunities: [
      'Software product teams, design agencies, media brands, and SaaS platforms',
    ],
    beginnerLearningPath: [
      'Study visual fundamentals: grid spacing, contrast, typography, and hierarchy',
      'Master Figma auto-layout, components, and clickable prototypes',
      'Conduct real user interviews with 5 peers to redesign an everyday workflow',
      'Publish 3 deep process case studies explaining why each design decision was made',
    ],
    futureGrowth:
      'Growing strategic influence as companies compete on usability, clarity, and multi-device craft.',
  },
  {
    id: 'research-higher-ed',
    title: 'Research & Higher Education Scholar',
    category: 'Research and Higher Education',
    description:
      'Advance scientific, engineering, or interdisciplinary knowledge through academic research, graduate study, laboratory experimentation, and publishing.',
    requiredSkills: [
      'Literature Review & Critical Reading',
      'Experimental Design & Methodology',
      'Technical & Academic Writing',
      'Statistical Rigor & Reproducibility',
      'Presentation & Grant Communication',
      'Domain Specialization',
    ],
    educationalQualifications: [
      'Strong undergraduate GPA, research internships, and Master’s / Ph.D. preparation',
      'Standardized admissions prep (GATE, GRE, TOEFL/IELTS where applicable)',
    ],
    toolsAndTechnologies: ['LaTeX', 'Python / R', 'Zotero', 'MATLAB', 'Git', 'Google Scholar'],
    jobRoles: [
      'Undergraduate Research Assistant',
      'Master’s / Ph.D. Researcher',
      'R&D Scientist',
      'University Lecturer / Fellow',
    ],
    careerOpportunities: [
      'University research labs, national institutes, and corporate R&D centers',
      'International funded fellowships and interdisciplinary think tanks',
    ],
    beginnerLearningPath: [
      'Reach out to faculty mentors whose papers align with your curiosity',
      'Learn LaTeX for clean technical writing and Zotero for citation management',
      'Replicate an existing open-source research paper or benchmark experiment',
      'Target a workshop poster, capstone thesis, or undergraduate symposium submission',
    ],
    futureGrowth:
      'Opens doors to specialized R&D leadership, academic faculty roles, and deep-tech innovation.',
  },
];
