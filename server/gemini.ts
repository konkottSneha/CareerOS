import { GoogleGenAI, Type } from '@google/genai';

const GEMINI_MODEL = 'gemini-4-hydrogen';

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    const err = new Error(
      'GEMINI_API_KEY is not configured. Please add your Gemini API key in Settings > Secrets.'
    ) as Error & { statusCode?: number };
    err.statusCode = 503;
    throw err;
  }

  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function parseJsonSafe<T>(raw: string | undefined, fallbackMsg: string): T {
  if (!raw) {
    throw new Error(fallbackMsg);
  }
  const cleaned = raw.trim().replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
  return JSON.parse(cleaned) as T;
}

export function formatGeminiError(err: unknown): { status: number; message: string } {
  const statusCode = (err as { statusCode?: number; status?: number })?.statusCode
    ?? (err as { status?: number })?.status;
  const rawMessage = err instanceof Error ? err.message : 'Unexpected AI service error.';

  if (statusCode === 503) {
    return { status: 503, message: rawMessage };
  }
  if (rawMessage.includes('API_KEY_INVALID') || rawMessage.includes('403') || rawMessage.includes('PERMISSION_DENIED')) {
    return {
      status: 503,
      message: 'Gemini API key is invalid or unauthorized. Please verify GEMINI_API_KEY in Settings > Secrets.',
    };
  }
  if (rawMessage.includes('RESOURCE_EXHAUSTED') || rawMessage.includes('429')) {
    return {
      status: 429,
      message: 'Gemini API rate limit reached. Please wait a moment and try again.',
    };
  }
  return { status: 502, message: rawMessage };
}

export interface StudentContext {
  fullName?: string;
  educationLevel?: string;
  institutionName?: string;
  courseBranch?: string;
  currentYear?: string;
  careerInterests?: string[];
  targetCareer?: string;
  weeklyHoursAvailable?: number;
}

export async function analyzeCareerAssessment(
  profile: StudentContext,
  answers: Record<string, string>
) {
  const ai = getGeminiClient();

  const prompt = `
Analyze this student's career assessment responses and educational profile.
Note: Provide thoughtful, practical career guidance for a student. Do NOT claim this is a scientifically validated psychometric test.

Student Profile:
- Name: ${profile.fullName || 'Student'}
- Education Level: ${profile.educationLevel || 'Undergraduate'}
- Course/Branch: ${profile.courseBranch || 'General'}
- Year: ${profile.currentYear || 'Not specified'}
- Stated Interests: ${(profile.careerInterests || []).join(', ') || 'Exploring'}

Assessment Responses:
${Object.entries(answers)
  .map(([k, v]) => `- ${k}: ${v}`)
  .join('\n')}

Return structured JSON with:
- summaryNote: concise 2-3 sentence honest synthesis of the student's profile and assessment (explicitly helpful and practical).
- strengths: 4-5 clear strengths.
- areasForImprovement: 3-4 constructive growth areas.
- recommendations: 3-4 suitable career recommendations with careerTitle, category (choose from Software Engineering, Artificial Intelligence, Data Science, Cybersecurity, Cloud Computing, Web Development, Mobile App Development, Electronics and Embedded Systems, Business and Management, Design and Creative Careers, Research and Higher Education), matchScore (integer 60-98), matchReason (2 sentences explaining why based on their answers), and requiredSkills (4-6 strings).
- skillsToDevelop: 5-6 concrete skills to prioritize.
- suggestedNextSteps: 4-5 actionable next steps for the next 30 days.
`;

  const response = await ai.models.generateContent({
    model: GEMINI_MODEL,
    contents: prompt,
    config: {
      systemInstruction:
        'You are CareerOS Assessment Advisor. Be encouraging, concrete, realistic, and never claim psychometric clinical validation.',
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          summaryNote: { type: Type.STRING },
          strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
          areasForImprovement: { type: Type.ARRAY, items: { type: Type.STRING } },
          recommendations: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                careerTitle: { type: Type.STRING },
                category: { type: Type.STRING },
                matchScore: { type: Type.INTEGER },
                matchReason: { type: Type.STRING },
                requiredSkills: { type: Type.ARRAY, items: { type: Type.STRING } },
              },
              required: ['careerTitle', 'category', 'matchScore', 'matchReason', 'requiredSkills'],
            },
          },
          skillsToDevelop: { type: Type.ARRAY, items: { type: Type.STRING } },
          suggestedNextSteps: { type: Type.ARRAY, items: { type: Type.STRING } },
        },
        required: [
          'summaryNote',
          'strengths',
          'areasForImprovement',
          'recommendations',
          'skillsToDevelop',
          'suggestedNextSteps',
        ],
      },
    },
  });

  return parseJsonSafe<{
    summaryNote: string;
    strengths: string[];
    areasForImprovement: string[];
    recommendations: Array<{
      careerTitle: string;
      category: string;
      matchScore: number;
      matchReason: string;
      requiredSkills: string[];
    }>;
    skillsToDevelop: string[];
    suggestedNextSteps: string[];
  }>(response.text, 'Failed to parse assessment analysis from Gemini.');
}

export async function generatePersonalizedRoadmap(params: {
  profile: StudentContext;
  targetCareer: string;
  weeklyHours: number;
  currentSkills: string[];
  assessmentSummary?: string;
}) {
  const ai = getGeminiClient();

  const prompt = `
Create a personalized, step-by-step career roadmap for this student.

Target Career: ${params.targetCareer}
Education Level: ${params.profile.educationLevel || 'Undergraduate'}
Course/Branch: ${params.profile.courseBranch || 'General'}
Current Year: ${params.profile.currentYear || 'Not specified'}
Weekly Learning Hours Available: ${params.weeklyHours} hours/week
Current Skills: ${params.currentSkills.length > 0 ? params.currentSkills.join(', ') : 'Starting from fundamentals'}
Assessment Insights: ${params.assessmentSummary || 'Not completed yet'}

Build an actionable, realistic roadmap tailored to their education level and weekly time budget.
Include 8-12 interactive milestones distributed across Short-Term (Weeks 1-4), Medium-Term (Months 2-4), and Long-Term (Months 5-12) phases.
`;

  const response = await ai.models.generateContent({
    model: GEMINI_MODEL,
    contents: prompt,
    config: {
      systemInstruction:
        'You are CareerOS Roadmap Architect. Output realistic, industry-aligned student roadmaps with concrete technical skills, projects, and internship/placement steps.',
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          shortTermGoals: { type: Type.ARRAY, items: { type: Type.STRING } },
          mediumTermGoals: { type: Type.ARRAY, items: { type: Type.STRING } },
          longTermGoals: { type: Type.ARRAY, items: { type: Type.STRING } },
          technicalSkills: { type: Type.ARRAY, items: { type: Type.STRING } },
          programmingLanguages: { type: Type.ARRAY, items: { type: Type.STRING } },
          toolsAndTechnologies: { type: Type.ARRAY, items: { type: Type.STRING } },
          recommendedProjects: { type: Type.ARRAY, items: { type: Type.STRING } },
          coursesAndCertifications: { type: Type.ARRAY, items: { type: Type.STRING } },
          internshipPrep: { type: Type.ARRAY, items: { type: Type.STRING } },
          placementPrep: { type: Type.ARRAY, items: { type: Type.STRING } },
          milestones: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                title: { type: Type.STRING },
                phase: { type: Type.STRING },
                dueWeek: { type: Type.STRING },
              },
              required: ['id', 'title', 'phase', 'dueWeek'],
            },
          },
        },
        required: [
          'shortTermGoals',
          'mediumTermGoals',
          'longTermGoals',
          'technicalSkills',
          'programmingLanguages',
          'toolsAndTechnologies',
          'recommendedProjects',
          'coursesAndCertifications',
          'internshipPrep',
          'placementPrep',
          'milestones',
        ],
      },
    },
  });

  return parseJsonSafe<{
    shortTermGoals: string[];
    mediumTermGoals: string[];
    longTermGoals: string[];
    technicalSkills: string[];
    programmingLanguages: string[];
    toolsAndTechnologies: string[];
    recommendedProjects: string[];
    coursesAndCertifications: string[];
    internshipPrep: string[];
    placementPrep: string[];
    milestones: Array<{ id: string; title: string; phase: string; dueWeek: string }>;
  }>(response.text, 'Failed to parse roadmap from Gemini.');
}

export async function suggestLearningResources(params: {
  topic: string;
  level: string;
  targetCareer: string;
}) {
  const ai = getGeminiClient();

  const prompt = `
Suggest 4 high-quality, free learning resources for a student learning "${params.topic}" at the "${params.level}" level, aiming for "${params.targetCareer}".
Prioritize well-known free documentation, university open courseware, freeCodeCamp, Khan Academy, official docs, or reputable YouTube channels.
Return only real, standard top-level https:// URLs (such as https://developer.mozilla.org/, https://react.dev/, https://docs.python.org/3/, https://www.freecodecamp.org/, https://cs50.harvard.edu/, https://www.youtube.com/@freecodecamp, https://leetcode.com/, https://roadmap.sh/).
`;

  const response = await ai.models.generateContent({
    model: GEMINI_MODEL,
    contents: prompt,
    config: {
      systemInstruction:
        'You are CareerOS Learning Curator. Recommend free, reputable learning resources with valid https:// URLs.',
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          resources: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                category: { type: Type.STRING },
                level: { type: Type.STRING },
                resourceType: { type: Type.STRING },
                url: { type: Type.STRING },
                provider: { type: Type.STRING },
                reason: { type: Type.STRING },
              },
              required: ['title', 'category', 'level', 'resourceType', 'url', 'provider', 'reason'],
            },
          },
        },
        required: ['resources'],
      },
    },
  });

  return parseJsonSafe<{
    resources: Array<{
      title: string;
      category: string;
      level: string;
      resourceType: string;
      url: string;
      provider: string;
      reason: string;
    }>;
  }>(response.text, 'Failed to parse learning recommendations.');
}

export async function generateProjectIdeas(params: {
  targetCareer: string;
  educationLevel: string;
  currentSkills: string[];
}) {
  const ai = getGeminiClient();

  const prompt = `
Suggest 3 practical portfolio project ideas for a ${params.educationLevel} student targeting "${params.targetCareer}".
Their current skills: ${params.currentSkills.length > 0 ? params.currentSkills.join(', ') : 'Foundational programming'}.
Each project should be achievable, portfolio-worthy, and showcase measurable problem solving.
`;

  const response = await ai.models.generateContent({
    model: GEMINI_MODEL,
    contents: prompt,
    config: {
      systemInstruction: 'You are CareerOS Project Coach. Suggest concrete, buildable student portfolio projects.',
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          ideas: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                description: { type: Type.STRING },
                technologies: { type: Type.ARRAY, items: { type: Type.STRING } },
                difficulty: { type: Type.STRING },
                learningOutcome: { type: Type.STRING },
              },
              required: ['title', 'description', 'technologies', 'difficulty', 'learningOutcome'],
            },
          },
        },
        required: ['ideas'],
      },
    },
  });

  return parseJsonSafe<{
    ideas: Array<{
      title: string;
      description: string;
      technologies: string[];
      difficulty: string;
      learningOutcome: string;
    }>;
  }>(response.text, 'Failed to parse project ideas.');
}

export async function enhanceResumeWithAI(params: {
  targetCareer: string;
  careerObjective: string;
  educationSummary: string;
  technicalSkills: string;
  projectsSummary: string;
  internshipsSummary: string;
  certificationsSummary: string;
  achievementsSummary: string;
}) {
  const ai = getGeminiClient();

  const prompt = `
Review and improve this student's resume for their target career: "${params.targetCareer}".

Current Resume Content:
- Career Objective: ${params.careerObjective || '(empty)'}
- Education: ${params.educationSummary || '(empty)'}
- Technical Skills: ${params.technicalSkills || '(empty)'}
- Projects: ${params.projectsSummary || '(empty)'}
- Internships: ${params.internshipsSummary || '(empty)'}
- Certifications: ${params.certificationsSummary || '(empty)'}
- Achievements: ${params.achievementsSummary || '(empty)'}

Provide:
1. improvedObjective: A crisp, tailored 2-3 sentence professional summary / career objective without cliché fluff.
2. improvedProjectsSummary: Stronger action-verb bullet points for their projects (or a clean template if empty, without fabricating metrics they did not provide).
3. missingInformation: 3-5 specific missing details or sections that recruiters expect.
4. improvementSuggestions: 4-5 actionable resume polish tips.
`;

  const response = await ai.models.generateContent({
    model: GEMINI_MODEL,
    contents: prompt,
    config: {
      systemInstruction:
        'You are CareerOS Resume Reviewer. Improve clarity and impact without fabricating fake experience or fake metrics.',
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          improvedObjective: { type: Type.STRING },
          improvedProjectsSummary: { type: Type.STRING },
          missingInformation: { type: Type.ARRAY, items: { type: Type.STRING } },
          improvementSuggestions: { type: Type.ARRAY, items: { type: Type.STRING } },
        },
        required: [
          'improvedObjective',
          'improvedProjectsSummary',
          'missingInformation',
          'improvementSuggestions',
        ],
      },
    },
  });

  return parseJsonSafe<{
    improvedObjective: string;
    improvedProjectsSummary: string;
    missingInformation: string[];
    improvementSuggestions: string[];
  }>(response.text, 'Failed to parse resume review.');
}

export async function chatWithMentor(params: {
  message: string;
  history: Array<{ role: 'user' | 'assistant'; content: string }>;
  studentContext: {
    profile: StudentContext;
    skills: string[];
    roadmapTarget?: string;
    completedMilestonesCount?: number;
    totalMilestonesCount?: number;
  };
}) {
  const ai = getGeminiClient();

  const { profile, skills, roadmapTarget, completedMilestonesCount, totalMilestonesCount } =
    params.studentContext;

  const systemInstruction = `
You are the CareerOS AI Career Mentor — a friendly, encouraging, practical senior career advisor for school and college students.

Student Context (use when relevant):
- Name: ${profile.fullName || 'Student'}
- Education: ${profile.educationLevel || 'Student'} (${profile.courseBranch || 'General'}, ${profile.currentYear || ''}) at ${profile.institutionName || 'School/College'}
- Target Career: ${roadmapTarget || profile.targetCareer || 'Exploring options'}
- Interests: ${(profile.careerInterests || []).join(', ') || 'Not specified'}
- Tracked Skills: ${skills.length > 0 ? skills.join(', ') : 'None logged yet'}
- Roadmap Progress: ${completedMilestonesCount ?? 0} of ${totalMilestonesCount ?? 0} milestones completed

Guidelines:
- Give clear, structured, actionable advice tailored to students.
- Cover career exploration, technical concepts, project ideas, internships, placement preparation, and resume feedback.
- Keep responses concise, scannable, and realistic. Never invent guaranteed job outcomes.
`;

  const historyText = params.history
    .slice(-10)
    .map((m) => `${m.role === 'user' ? 'Student' : 'Mentor'}: ${m.content}`)
    .join('\n\n');

  const fullPrompt = historyText
    ? `Recent Conversation:\n${historyText}\n\nStudent: ${params.message}\n\nMentor:`
    : params.message;

  const response = await ai.models.generateContent({
    model: GEMINI_MODEL,
    contents: fullPrompt,
    config: {
      systemInstruction,
    },
  });

  if (!response.text) {
    throw new Error('The AI mentor returned an empty response. Please try again.');
  }

  return { reply: response.text.trim() };
}
