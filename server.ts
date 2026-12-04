import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { requireFirebaseAuth, type AuthenticatedRequest } from './server/authMiddleware.ts';
import {
  analyzeCareerAssessment,
  chatWithMentor,
  enhanceResumeWithAI,
  formatGeminiError,
  generatePersonalizedRoadmap,
  generateProjectIdeas,
  suggestLearningResources,
} from './server/gemini.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: '1mb' }));

// Health check
app.get('/api/health', (_req, res) => {
  const key = process.env.GEMINI_API_KEY?.trim();
  res.json({
    status: 'ok',
    geminiConfigured: Boolean(key && key !== 'MY_GEMINI_API_KEY'),
  });
});

// AI Career Assessment Analysis
app.post('/api/ai/assessment', requireFirebaseAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const { profile, answers } = req.body ?? {};
    if (!answers || typeof answers !== 'object' || Array.isArray(answers)) {
      res.status(400).json({ error: 'Assessment answers object is required.' });
      return;
    }
    const sanitizedAnswers: Record<string, string> = {};
    for (const [k, v] of Object.entries(answers).slice(0, 20)) {
      if (typeof v === 'string' && v.trim()) {
        sanitizedAnswers[String(k).slice(0, 80)] = v.trim().slice(0, 800);
      }
    }
    if (Object.keys(sanitizedAnswers).length < 4) {
      res.status(400).json({ error: 'Please answer at least 4 assessment questions.' });
      return;
    }

    const result = await analyzeCareerAssessment(profile ?? {}, sanitizedAnswers);
    res.json(result);
  } catch (err) {
    const { status, message } = formatGeminiError(err);
    res.status(status).json({ error: message });
  }
});

// AI Personalized Career Roadmap Generator
app.post('/api/ai/roadmap', requireFirebaseAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const { profile, targetCareer, weeklyHours, currentSkills, assessmentSummary } = req.body ?? {};
    if (typeof targetCareer !== 'string' || !targetCareer.trim()) {
      res.status(400).json({ error: 'Target career is required.' });
      return;
    }
    const hours = Number(weeklyHours);
    if (!Number.isFinite(hours) || hours < 1 || hours > 168) {
      res.status(400).json({ error: 'Weekly hours must be between 1 and 168.' });
      return;
    }
    const skillsArr = Array.isArray(currentSkills)
      ? currentSkills.filter((s): s is string => typeof s === 'string').slice(0, 30)
      : [];

    const result = await generatePersonalizedRoadmap({
      profile: profile ?? {},
      targetCareer: targetCareer.trim().slice(0, 140),
      weeklyHours: hours,
      currentSkills: skillsArr,
      assessmentSummary: typeof assessmentSummary === 'string' ? assessmentSummary.slice(0, 1500) : undefined,
    });
    res.json(result);
  } catch (err) {
    const { status, message } = formatGeminiError(err);
    res.status(status).json({ error: message });
  }
});

// AI Learning Resource Suggestions
app.post('/api/ai/learn-recommendations', requireFirebaseAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const { topic, level, targetCareer } = req.body ?? {};
    if (typeof topic !== 'string' || !topic.trim()) {
      res.status(400).json({ error: 'Learning topic is required.' });
      return;
    }
    const result = await suggestLearningResources({
      topic: topic.trim().slice(0, 100),
      level: typeof level === 'string' ? level.slice(0, 40) : 'Beginner',
      targetCareer: typeof targetCareer === 'string' ? targetCareer.slice(0, 120) : 'Software Engineering',
    });
    res.json(result);
  } catch (err) {
    const { status, message } = formatGeminiError(err);
    res.status(status).json({ error: message });
  }
});

// AI Portfolio Project Suggestions
app.post('/api/ai/project-ideas', requireFirebaseAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const { targetCareer, educationLevel, currentSkills } = req.body ?? {};
    const skillsArr = Array.isArray(currentSkills)
      ? currentSkills.filter((s): s is string => typeof s === 'string').slice(0, 30)
      : [];

    const result = await generateProjectIdeas({
      targetCareer: typeof targetCareer === 'string' && targetCareer.trim()
        ? targetCareer.trim().slice(0, 140)
        : 'Software Engineering',
      educationLevel: typeof educationLevel === 'string' ? educationLevel.slice(0, 60) : 'Undergraduate',
      currentSkills: skillsArr,
    });
    res.json(result);
  } catch (err) {
    const { status, message } = formatGeminiError(err);
    res.status(status).json({ error: message });
  }
});

// AI Resume Enhancement
app.post('/api/ai/resume-enhance', requireFirebaseAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const {
      targetCareer,
      careerObjective,
      educationSummary,
      technicalSkills,
      projectsSummary,
      internshipsSummary,
      certificationsSummary,
      achievementsSummary,
    } = req.body ?? {};

    const result = await enhanceResumeWithAI({
      targetCareer: typeof targetCareer === 'string' ? targetCareer.slice(0, 140) : 'Entry-Level Role',
      careerObjective: typeof careerObjective === 'string' ? careerObjective.slice(0, 2000) : '',
      educationSummary: typeof educationSummary === 'string' ? educationSummary.slice(0, 3000) : '',
      technicalSkills: typeof technicalSkills === 'string' ? technicalSkills.slice(0, 2000) : '',
      projectsSummary: typeof projectsSummary === 'string' ? projectsSummary.slice(0, 4000) : '',
      internshipsSummary: typeof internshipsSummary === 'string' ? internshipsSummary.slice(0, 3000) : '',
      certificationsSummary: typeof certificationsSummary === 'string' ? certificationsSummary.slice(0, 2000) : '',
      achievementsSummary: typeof achievementsSummary === 'string' ? achievementsSummary.slice(0, 2000) : '',
    });
    res.json(result);
  } catch (err) {
    const { status, message } = formatGeminiError(err);
    res.status(status).json({ error: message });
  }
});

// AI Career Mentor Chat
app.post('/api/ai/mentor-chat', requireFirebaseAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const { message, history, studentContext } = req.body ?? {};
    if (typeof message !== 'string' || !message.trim()) {
      res.status(400).json({ error: 'Message text is required.' });
      return;
    }

    const safeHistory = Array.isArray(history)
      ? history
          .filter(
            (m): m is { role: 'user' | 'assistant'; content: string } =>
              Boolean(m) &&
              (m.role === 'user' || m.role === 'assistant') &&
              typeof m.content === 'string'
          )
          .slice(-12)
      : [];

    const result = await chatWithMentor({
      message: message.trim().slice(0, 4000),
      history: safeHistory,
      studentContext: studentContext ?? { profile: {}, skills: [] },
    });
    res.json(result);
  } catch (err) {
    const { status, message } = formatGeminiError(err);
    res.status(status).json({ error: message });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`CareerOS server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start CareerOS server:', err);
  process.exit(1);
});
