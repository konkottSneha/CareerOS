import type {
  AchievementRecord,
  LearningResourceRecord,
  ProgressEntryRecord,
  ProjectRecord,
  ResumeRecord,
  RoadmapRecord,
  SkillRecord,
  UserProfile,
} from '../types/career';

export interface ReadinessBreakdown {
  overallScore: number;
  profileCompletion: number;
  skillReadiness: { score: number; explanation: string };
  projectReadiness: { score: number; explanation: string };
  learningConsistency: { score: number; explanation: string };
  roadmapCompletion: { score: number; explanation: string };
  certificationReadiness: { score: number; explanation: string };
  resumeCompleteness: { score: number; explanation: string };
  areasToImprove: string[];
}

export function calculateProfileCompletion(profile: UserProfile | null): number {
  if (!profile) return 0;
  const checks = [
    Boolean(profile.fullName?.trim()),
    Boolean(profile.email?.trim()),
    Boolean(profile.educationLevel),
    Boolean(profile.institutionName?.trim()),
    Boolean(profile.courseBranch?.trim()),
    Boolean(profile.currentYear?.trim()),
    (profile.careerInterests?.length ?? 0) > 0,
    Boolean(profile.targetCareer?.trim()),
    (profile.weeklyHoursAvailable ?? 0) > 0,
    Boolean(profile.bio?.trim() || profile.githubUrl?.trim() || profile.linkedinUrl?.trim()),
  ];
  const passed = checks.filter(Boolean).length;
  return Math.round((passed / checks.length) * 100);
}

export function calculateReadinessAnalysis(params: {
  profile: UserProfile | null;
  skills: SkillRecord[];
  projects: ProjectRecord[];
  progressEntries: ProgressEntryRecord[];
  roadmaps: RoadmapRecord[];
  achievements: AchievementRecord[];
  resources: LearningResourceRecord[];
  resumes: ResumeRecord[];
}): ReadinessBreakdown {
  const { profile, skills, projects, progressEntries, roadmaps, achievements, resources, resumes } =
    params;

  const profileCompletion = calculateProfileCompletion(profile);

  // 1. Skill Readiness (0-100): up to 5 tracked skills + proficiency weighting
  const proficiencyPoints: Record<string, number> = {
    Beginner: 10,
    Intermediate: 16,
    Advanced: 22,
    Expert: 25,
  };
  const rawSkillPoints = skills.reduce(
    (acc, s) => acc + (proficiencyPoints[s.proficiency] ?? 10),
    0
  );
  const skillScore = Math.min(100, Math.round((rawSkillPoints / 90) * 100));
  const skillExplanation =
    skills.length === 0
      ? 'Calculated from tracked skills and proficiency levels (0 skills logged yet).'
      : `Calculated from ${skills.length} tracked skill${skills.length === 1 ? '' : 's'} weighted by proficiency (Beginner to Expert) up to a 4-5 core skill benchmark.`;

  // 2. Project Readiness (0-100): completed projects (35 pts each) + in-progress (15 pts each)
  const completedProjects = projects.filter((p) => p.status === 'Completed').length;
  const inProgressProjects = projects.filter((p) => p.status === 'In Progress').length;
  const projectScore = Math.min(100, completedProjects * 35 + inProgressProjects * 15);
  const projectExplanation = `Calculated from ${completedProjects} completed project${completedProjects === 1 ? '' : 's'} (35 pts each) and ${inProgressProjects} in-progress project${inProgressProjects === 1 ? '' : 's'} (15 pts each), targeting 3 portfolio-ready builds.`;

  // 3. Learning Consistency (0-100): weekly progress logs & completed learning resources
  const totalWeeks = progressEntries.length;
  const completedResources = resources.filter((r) => r.status === 'Completed').length;
  const totalLoggedHours = progressEntries.reduce((sum, e) => sum + (e.hoursStudied || 0), 0);
  const consistencyScore = Math.min(
    100,
    totalWeeks * 18 + completedResources * 12 + Math.min(20, Math.round(totalLoggedHours / 2))
  );
  const consistencyExplanation = `Calculated from ${totalWeeks} logged study week${totalWeeks === 1 ? '' : 's'}, ${totalLoggedHours} study hours, and ${completedResources} completed learning resource${completedResources === 1 ? '' : 's'}.`;

  // 4. Roadmap Completion (0-100)
  const activeRoadmap = roadmaps[0];
  const totalMilestones = activeRoadmap?.milestones?.length ?? 0;
  const doneMilestones =
    activeRoadmap?.milestones?.filter((m) => m.completed).length ?? 0;
  const roadmapScore =
    totalMilestones > 0 ? Math.round((doneMilestones / totalMilestones) * 100) : 0;
  const roadmapExplanation =
    totalMilestones > 0
      ? `Calculated from ${doneMilestones} of ${totalMilestones} completed milestones in your active "${activeRoadmap.targetCareer}" roadmap.`
      : 'Calculated from completed roadmap milestones (generate a personalized roadmap to track milestones).';

  // 5. Certifications & Achievements (0-100)
  const certCount = achievements.filter((a) => a.category === 'Certification').length;
  const otherBadges = achievements.length - certCount;
  const certScore = Math.min(100, certCount * 35 + otherBadges * 15);
  const certExplanation = `Calculated from ${certCount} earned certification${certCount === 1 ? '' : 's'} and ${otherBadges} verified learning milestone${otherBadges === 1 ? '' : 's'}.`;

  // 6. Resume Completeness (0-100)
  const latestResume = resumes[0];
  let resumeScore = 0;
  if (latestResume) {
    const resumeFields = [
      latestResume.careerObjective,
      latestResume.educationSummary,
      latestResume.technicalSkills,
      latestResume.projectsSummary,
      latestResume.internshipsSummary || latestResume.certificationsSummary,
      latestResume.achievementsSummary,
    ];
    const filled = resumeFields.filter((f) => f && f.trim().length > 10).length;
    resumeScore = Math.round((filled / resumeFields.length) * 100);
  }
  const resumeExplanation = latestResume
    ? `Calculated from the ${resumeScore}% completion of key resume sections (Objective, Education, Skills, Projects, Experience/Certifications, Achievements).`
    : 'Calculated from completed resume sections (create a resume in the Resume Builder to measure completeness).';

  // Weighted Overall Score: Skills 25%, Projects 25%, Consistency 15%, Roadmap 15%, Resume 15%, Certs 5%
  const overallScore = Math.round(
    skillScore * 0.25 +
      projectScore * 0.25 +
      consistencyScore * 0.15 +
      roadmapScore * 0.15 +
      resumeScore * 0.15 +
      certScore * 0.05
  );

  const areasToImprove: string[] = [];
  if (skillScore < 60) areasToImprove.push('Add and level up core technical skills in Skill Tracker.');
  if (projectScore < 60) areasToImprove.push('Complete at least 2–3 hands-on portfolio projects with GitHub links.');
  if (roadmapScore < 40) areasToImprove.push('Generate your AI roadmap and check off short-term milestones.');
  if (consistencyScore < 50) areasToImprove.push('Log weekly study hours and mark learning resources as completed.');
  if (resumeScore < 70) areasToImprove.push('Complete all sections in the AI Resume Builder and run an AI review.');
  if (certScore < 35) areasToImprove.push('Earn and record a relevant course certification or milestone badge.');

  return {
    overallScore,
    profileCompletion,
    skillReadiness: { score: skillScore, explanation: skillExplanation },
    projectReadiness: { score: projectScore, explanation: projectExplanation },
    learningConsistency: { score: consistencyScore, explanation: consistencyExplanation },
    roadmapCompletion: { score: roadmapScore, explanation: roadmapExplanation },
    certificationReadiness: { score: certScore, explanation: certExplanation },
    resumeCompleteness: { score: resumeScore, explanation: resumeExplanation },
    areasToImprove,
  };
}
