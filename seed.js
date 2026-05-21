import { writeFileSync, mkdirSync, existsSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const DATA_DIR = join(__dirname, 'data');
const DATA_FILE = join(DATA_DIR, 'resumes.json');

if (!existsSync(DATA_DIR)) mkdirSync(DATA_DIR, { recursive: true });

const samples = [
  {
    id: 'sample-topper',
    personal: {
      fullName: 'Priya Sharma',
      email: 'priya@college.edu',
      phone: '+91 9876543210',
      city: 'Bangalore',
      linkedin: 'linkedin.com/in/priyasharma',
      github: 'github.com/priyadev',
    },
    education: {
      college: 'IIT Delhi',
      branch: 'Computer Science',
      degree: 'B.Tech',
      graduationYear: '2026',
      cgpa: 9.2,
      tenthPercent: 95,
      twelfthPercent: 94,
    },
    summary:
      'B.Tech CSE student with strong DSA fundamentals. 2 internships in product companies. Passionate about scalable backend systems.',
    skills: { technical: ['Java', 'Python', 'React', 'Spring Boot', 'SQL', 'AWS', 'DSA'], soft: ['Leadership', 'Communication'] },
    projects: [
      {
        id: 'p1',
        title: 'Campus Placement Portal',
        description: 'Built full-stack portal serving 5000+ students with role-based access and resume parsing.',
        techStack: ['React', 'Node.js', 'MongoDB'],
        duration: '6 months',
      },
    ],
    internships: [
      {
        id: 'i1',
        role: 'SDE Intern',
        company: 'Flipkart',
        duration: 'May–Jul 2025',
        description: 'Worked on inventory microservice, reduced API latency by 18%.',
      },
    ],
    experience: [],
    certifications: [{ id: 'c1', name: 'AWS Cloud Practitioner', issuer: 'Amazon', year: '2025' }],
    achievements: ['Google Code Jam Round 2', 'Dean\'s List 2024'],
    extracurriculars: ['Coding club president'],
    submitted: true,
    completeness: 100,
    searchTags: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'sample-average',
    personal: {
      fullName: 'Rahul Verma',
      email: 'rahul@college.edu',
      phone: '+91 9123456789',
      city: 'Pune',
      github: 'github.com/rahulv',
    },
    education: {
      college: 'Pune Institute of Technology',
      branch: 'Information Technology',
      degree: 'B.Tech',
      graduationYear: '2026',
      cgpa: 7.4,
    },
    summary:
      'IT student eager to learn web development. Completed NPTEL courses and built personal projects during semesters.',
    skills: { technical: ['HTML/CSS', 'JavaScript', 'React', 'SQL', 'Git'], soft: ['Teamwork', 'Problem Solving'] },
    projects: [
      {
        id: 'p2',
        title: 'Expense Tracker App',
        description: 'Mini project for DBMS course — track monthly expenses with charts and categories.',
        techStack: ['React', 'Firebase'],
        duration: '2 months',
      },
      {
        id: 'p3',
        title: 'Library Management System',
        description: 'Console-based Java project for OOP lab with CRUD for books and members.',
        techStack: ['Java', 'MySQL'],
        duration: '1 month',
      },
    ],
    internships: [],
    experience: [
      {
        id: 'e1',
        role: 'Freelance Web Developer',
        company: 'Local business clients',
        duration: '2024–2025',
        description: 'Built 3 small business websites using React and hosted on Netlify.',
      },
    ],
    certifications: [{ id: 'c2', name: 'NPTEL — Web Development', issuer: 'IIT Madras', year: '2024' }],
    achievements: ['2nd place — inter-college project expo'],
    extracurriculars: ['NSS volunteer', 'Sports committee'],
    submitted: true,
    completeness: 91,
    searchTags: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

writeFileSync(DATA_FILE, JSON.stringify(samples, null, 2));
console.log('Seeded 2 sample resumes to', DATA_FILE);
