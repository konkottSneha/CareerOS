export type EducationLevel = 'High School' | 'Diploma' | 'Undergraduate' | 'Postgraduate';
export type ProficiencyLevel = 'Beginner' | 'Intermediate' | 'Advanced' | 'Expert';
export type ResourceLevel = 'Beginner' | 'Intermediate' | 'Advanced';
export type ResourceType = 'Course' | 'YouTube' | 'Documentation' | 'Practice';
export type ResourceStatus = 'Not Started' | 'In Progress' | 'Completed';
export type ProjectStatus = 'Planned' | 'In Progress' | 'Completed';
export type AchievementCategory = 'Milestone' | 'Project' | 'Certification' | 'Skill' | 'Streak';

export type NavTab =
  | 'dashboard'
  | 'discover'
  | 'assessment'
  | 'roadmap'
  | 'learn'
  | 'skills'
  | 'projects'
  | 'resume'
  | 'mentor'
  | 'achievements'
  | 'settings';

export interface UserProfile {
  userId: string;
  fullName: string;
  email: string;
  educationLevel: EducationLevel;
  institutionName: string;
  courseBranch: string;
  currentYear: string;
  careerInterests: string[];
  targetCareer: string;
  weeklyHoursAvailable: number;
  bio?: string;
  linkedinUrl?: string;
  githubUrl?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface AssessmentRecord {
  id: string;
  userId: string;
  answers: Record<string, string>;
  strengths: string[];
  areasForImprovement: string[];
  skillsToDevelop: string[];
  suggestedNextSteps: string[];
  summaryNote?: string;
  disclaimerAccepted: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface CareerRecommendationRecord {
  id: string;
  userId: string;
  careerTitle: string;
  category: string;
  source: 'ai_assessment' | 'career_discovery';
  matchReason: string;
  matchScore?: number;
  requiredSkills?: string[];
  isSaved: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface RoadmapMilestone {
  id: string;
  title: string;
  phase: string;
  dueWeek: string;
  completed: boolean;
}

export interface RoadmapRecord {
  id: string;
  userId: string;
  targetCareer: string;
  educationLevel: string;
  weeklyHours: number;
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
  milestones: RoadmapMilestone[];
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface SkillRecord {
  id: string;
  userId: string;
  name: string;
  category: string;
  proficiency: ProficiencyLevel;
  hoursLogged: number;
  targetHours: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface LearningResourceRecord {
  id: string;
  userId: string;
  title: string;
  category: string;
  level: ResourceLevel;
  resourceType: ResourceType;
  url: string;
  provider?: string;
  isVerified: boolean;
  status: ResourceStatus;
  notes?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ProjectRecord {
  id: string;
  userId: string;
  title: string;
  description: string;
  technologies: string[];
  githubUrl?: string;
  liveDemoUrl?: string;
  imageUrl?: string;
  status: ProjectStatus;
  isShowcased?: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ResumeRecord {
  id: string;
  userId: string;
  title: string;
  fullName: string;
  email: string;
  phone?: string;
  location?: string;
  portfolioUrl?: string;
  careerObjective: string;
  educationSummary: string;
  technicalSkills: string;
  projectsSummary: string;
  internshipsSummary: string;
  certificationsSummary: string;
  achievementsSummary: string;
  aiFeedback?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ChatMessageRecord {
  id: string;
  userId: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface AchievementRecord {
  id: string;
  userId: string;
  title: string;
  description: string;
  category: AchievementCategory;
  badgeCode: string;
  earnedAtLabel: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ProgressEntryRecord {
  id: string;
  userId: string;
  weekLabel: string;
  hoursStudied: number;
  tasksCompleted: number;
  notes: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface CareerCatalogItem {
  id: string;
  title: string;
  category: string;
  description: string;
  requiredSkills: string[];
  educationalQualifications: string[];
  toolsAndTechnologies: string[];
  jobRoles: string[];
  careerOpportunities: string[];
  beginnerLearningPath: string[];
  futureGrowth: string;
}

export interface CuratedLearningItem {
  id: string;
  title: string;
  category: string;
  level: ResourceLevel;
  resourceType: ResourceType;
  url: string;
  provider: string;
  description: string;
}
