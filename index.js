import express from 'express';
import cors from 'cors';
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { v4 as uuidv4 } from 'uuid';

const __dirname = dirname(fileURLToPath(import.meta.url));
const DATA_DIR = join(__dirname, 'data');
const DATA_FILE = join(DATA_DIR, 'resumes.json');

if (!existsSync(DATA_DIR)) mkdirSync(DATA_DIR, { recursive: true });
if (!existsSync(DATA_FILE)) writeFileSync(DATA_FILE, '[]');

function loadResumes() {
  return JSON.parse(readFileSync(DATA_FILE, 'utf-8'));
}

function saveResumes(resumes) {
  writeFileSync(DATA_FILE, JSON.stringify(resumes, null, 2));
}

function computeCompleteness(resume) {
  const checks = [
    !!resume.personal?.fullName,
    !!resume.personal?.email,
    !!resume.personal?.phone,
    !!resume.education?.college,
    !!resume.education?.branch,
    !!resume.education?.graduationYear,
    (resume.skills?.technical?.length ?? 0) >= 3,
    (resume.projects?.length ?? 0) >= 1,
    !!resume.summary?.trim(),
    (resume.experience?.length ?? 0) >= 1 || (resume.internships?.length ?? 0) >= 1,
    (resume.achievements?.length ?? 0) >= 1 || (resume.certifications?.length ?? 0) >= 1,
  ];
  const done = checks.filter(Boolean).length;
  return Math.round((done / checks.length) * 100);
}

function buildSearchTags(resume) {
  const tags = new Set();
  resume.skills?.technical?.forEach((s) => tags.add(s.toLowerCase()));
  resume.skills?.soft?.forEach((s) => tags.add(s.toLowerCase()));
  if (resume.education?.branch) tags.add(resume.education.branch.toLowerCase());
  resume.projects?.forEach((p) => p.techStack?.forEach((t) => tags.add(t.toLowerCase())));
  return [...tags];
}

const app = express();
app.use(cors());
app.use(express.json({ limit: '2mb' }));

app.get('/api/health', (_, res) => res.json({ ok: true }));

app.get('/api/resumes', (req, res) => {
  let resumes = loadResumes().filter((r) => r.submitted);
  const {
    q,
    branch,
    minCgpa,
    maxCgpa,
    graduationYear,
    skills,
    hasInternship,
    minCompleteness,
  } = req.query;

  if (q) {
    const term = String(q).toLowerCase();
    resumes = resumes.filter((r) => {
      const blob = [
        r.personal?.fullName,
        r.personal?.email,
        r.summary,
        r.education?.college,
        r.education?.branch,
        ...buildSearchTags(r),
        ...(r.projects?.map((p) => `${p.title} ${p.description}`) ?? []),
      ]
        .join(' ')
        .toLowerCase();
      return blob.includes(term);
    });
  }

  if (branch) {
    resumes = resumes.filter(
      (r) => r.education?.branch?.toLowerCase() === String(branch).toLowerCase()
    );
  }

  if (graduationYear) {
    resumes = resumes.filter(
      (r) => String(r.education?.graduationYear) === String(graduationYear)
    );
  }

  if (minCgpa) {
    resumes = resumes.filter((r) => (r.education?.cgpa ?? 0) >= Number(minCgpa));
  }
  if (maxCgpa) {
    resumes = resumes.filter((r) => (r.education?.cgpa ?? 10) <= Number(maxCgpa));
  }

  if (skills) {
    const wanted = String(skills)
      .split(',')
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean);
    if (wanted.length) {
      resumes = resumes.filter((r) => {
        const tags = buildSearchTags(r);
        return wanted.every((w) => tags.some((t) => t.includes(w) || w.includes(t)));
      });
    }
  }

  if (hasInternship === 'true') {
    resumes = resumes.filter((r) => (r.internships?.length ?? 0) > 0);
  }

  if (minCompleteness) {
    resumes = resumes.filter((r) => r.completeness >= Number(minCompleteness));
  }

  const list = resumes.map((r) => ({
    id: r.id,
    fullName: r.personal?.fullName,
    email: r.personal?.email,
    branch: r.education?.branch,
    college: r.education?.college,
    cgpa: r.education?.cgpa,
    graduationYear: r.education?.graduationYear,
    completeness: r.completeness,
    skills: r.skills?.technical ?? [],
    projectCount: r.projects?.length ?? 0,
    hasInternship: (r.internships?.length ?? 0) > 0,
    summary: r.summary?.slice(0, 160),
    updatedAt: r.updatedAt,
  }));

  res.json({ total: list.length, resumes: list });
});

app.get('/api/resumes/:id', (req, res) => {
  const resume = loadResumes().find((r) => r.id === req.params.id);
  if (!resume) return res.status(404).json({ error: 'Resume not found' });
  res.json(resume);
});

app.get('/api/resumes/email/:email', (req, res) => {
  const email = decodeURIComponent(req.params.email).toLowerCase();
  const resume = loadResumes().find((r) => r.personal?.email?.toLowerCase() === email);
  if (!resume) return res.status(404).json({ error: 'Resume not found' });
  res.json(resume);
});

app.post('/api/resumes', (req, res) => {
  const resumes = loadResumes();
  const data = req.body;
  const email = data.personal?.email?.toLowerCase();
  if (!email) return res.status(400).json({ error: 'Email is required' });

  const existing = resumes.findIndex((r) => r.personal?.email?.toLowerCase() === email);
  const completeness = computeCompleteness(data);
  const record = {
    ...data,
    id: existing >= 0 ? resumes[existing].id : uuidv4(),
    completeness,
    searchTags: buildSearchTags(data),
    submitted: !!data.submitted,
    updatedAt: new Date().toISOString(),
    createdAt: existing >= 0 ? resumes[existing].createdAt : new Date().toISOString(),
  };

  if (existing >= 0) resumes[existing] = record;
  else resumes.push(record);

  saveResumes(resumes);
  res.json(record);
});

app.get('/api/filters/meta', (_, res) => {
  const resumes = loadResumes().filter((r) => r.submitted);
  const branches = [...new Set(resumes.map((r) => r.education?.branch).filter(Boolean))];
  const years = [...new Set(resumes.map((r) => r.education?.graduationYear).filter(Boolean))].sort();
  const allSkills = resumes.flatMap((r) => r.skills?.technical ?? []);
  const skillCounts = {};
  allSkills.forEach((s) => {
    const k = s.toLowerCase();
    skillCounts[k] = (skillCounts[k] || 0) + 1;
  });
  const topSkills = Object.entries(skillCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 20)
    .map(([name]) => name);

  res.json({ branches, years, topSkills, totalResumes: resumes.length });
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`API running on http://localhost:${PORT}`));
