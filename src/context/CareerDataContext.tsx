import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile as updateFirebaseAuthProfile,
  type User,
} from 'firebase/auth';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
  testConnection,
} from '../lib/firebase';
import { calculateReadinessAnalysis, type ReadinessBreakdown } from '../lib/readiness';
import type {
  AchievementRecord,
  AssessmentRecord,
  CareerRecommendationRecord,
  ChatMessageRecord,
  EducationLevel,
  LearningResourceRecord,
  ProgressEntryRecord,
  ProjectRecord,
  ResumeRecord,
  RoadmapRecord,
  SkillRecord,
  UserProfile,
} from '../types/career';

export interface RegistrationDetails {
  fullName: string;
  email: string;
  password: string;
  educationLevel: EducationLevel;
  institutionName: string;
  courseBranch: string;
  currentYear: string;
  careerInterests: string[];
  targetCareer: string;
  weeklyHoursAvailable: number;
}

interface CareerDataContextValue {
  user: User | null;
  authReady: boolean;
  profile: UserProfile | null;
  profileLoading: boolean;
  assessments: AssessmentRecord[];
  recommendations: CareerRecommendationRecord[];
  roadmaps: RoadmapRecord[];
  skills: SkillRecord[];
  learningResources: LearningResourceRecord[];
  projects: ProjectRecord[];
  resumes: ResumeRecord[];
  chatMessages: ChatMessageRecord[];
  achievements: AchievementRecord[];
  progressEntries: ProgressEntryRecord[];
  readiness: ReadinessBreakdown;
  signInWithGoogle: () => Promise<void>;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  registerWithEmail: (details: RegistrationDetails) => Promise<void>;
  requestPasswordReset: (email: string) => Promise<void>;
  logout: () => Promise<void>;
  saveProfile: (updates: Partial<UserProfile>) => Promise<void>;
  saveAssessmentResult: (data: Omit<AssessmentRecord, 'id' | 'userId' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  saveCareerRecommendation: (
    data: Omit<CareerRecommendationRecord, 'id' | 'userId' | 'createdAt' | 'updatedAt'>
  ) => Promise<void>;
  toggleSaveCareer: (id: string, isSaved: boolean) => Promise<void>;
  deleteCareerRecommendation: (id: string) => Promise<void>;
  saveRoadmap: (data: Omit<RoadmapRecord, 'id' | 'userId' | 'createdAt' | 'updatedAt'>) => Promise<string>;
  updateRoadmap: (id: string, updates: Partial<RoadmapRecord>) => Promise<void>;
  deleteRoadmap: (id: string) => Promise<void>;
  addSkill: (data: Omit<SkillRecord, 'id' | 'userId' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  updateSkill: (id: string, updates: Partial<SkillRecord>) => Promise<void>;
  deleteSkill: (id: string) => Promise<void>;
  addLearningResource: (
    data: Omit<LearningResourceRecord, 'id' | 'userId' | 'createdAt' | 'updatedAt'>
  ) => Promise<void>;
  updateLearningResource: (id: string, updates: Partial<LearningResourceRecord>) => Promise<void>;
  deleteLearningResource: (id: string) => Promise<void>;
  addProject: (data: Omit<ProjectRecord, 'id' | 'userId' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  updateProject: (id: string, updates: Partial<ProjectRecord>) => Promise<void>;
  deleteProject: (id: string) => Promise<void>;
  saveResume: (
    data: Omit<ResumeRecord, 'id' | 'userId' | 'createdAt' | 'updatedAt'>,
    existingId?: string
  ) => Promise<string>;
  deleteResume: (id: string) => Promise<void>;
  appendChatMessage: (role: 'user' | 'assistant', content: string) => Promise<void>;
  clearChatHistory: () => Promise<void>;
  addAchievement: (
    data: Omit<AchievementRecord, 'id' | 'userId' | 'createdAt' | 'updatedAt'>
  ) => Promise<void>;
  deleteAchievement: (id: string) => Promise<void>;
  addProgressEntry: (
    data: Omit<ProgressEntryRecord, 'id' | 'userId' | 'createdAt' | 'updatedAt'>
  ) => Promise<void>;
  deleteProgressEntry: (id: string) => Promise<void>;
}

const CareerDataContext = createContext<CareerDataContextValue | null>(null);

function toMillis(ts: unknown): number {
  if (!ts) return 0;
  if (typeof ts === 'object' && ts !== null && 'toMillis' in ts && typeof (ts as { toMillis: () => number }).toMillis === 'function') {
    return (ts as { toMillis: () => number }).toMillis();
  }
  return 0;
}

export function CareerDataProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [profileLoading, setProfileLoading] = useState(true);

  const [assessments, setAssessments] = useState<AssessmentRecord[]>([]);
  const [recommendations, setRecommendations] = useState<CareerRecommendationRecord[]>([]);
  const [roadmaps, setRoadmaps] = useState<RoadmapRecord[]>([]);
  const [skills, setSkills] = useState<SkillRecord[]>([]);
  const [learningResources, setLearningResources] = useState<LearningResourceRecord[]>([]);
  const [projects, setProjects] = useState<ProjectRecord[]>([]);
  const [resumes, setResumes] = useState<ResumeRecord[]>([]);
  const [chatMessages, setChatMessages] = useState<ChatMessageRecord[]>([]);
  const [achievements, setAchievements] = useState<AchievementRecord[]>([]);
  const [progressEntries, setProgressEntries] = useState<ProgressEntryRecord[]>([]);

  useEffect(() => {
    void testConnection();
    const unsub = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setAuthReady(true);
      if (!firebaseUser) {
        setProfile(null);
        setProfileLoading(false);
        setAssessments([]);
        setRecommendations([]);
        setRoadmaps([]);
        setSkills([]);
        setLearningResources([]);
        setProjects([]);
        setResumes([]);
        setChatMessages([]);
        setAchievements([]);
        setProgressEntries([]);
      }
    });
    return () => unsub();
  }, []);

  const ensureUserProfileExists = useCallback(async (firebaseUser: User, overrides?: Partial<UserProfile>) => {
    const userRef = doc(db, 'users', firebaseUser.uid);
    try {
      const snap = await getDoc(userRef);
      if (!snap.exists()) {
        const newProfile: UserProfile = {
          userId: firebaseUser.uid,
          fullName: (overrides?.fullName || firebaseUser.displayName || 'Student').slice(0, 120),
          email: (overrides?.email || firebaseUser.email || 'student@example.com').slice(0, 200),
          educationLevel: overrides?.educationLevel || 'Undergraduate',
          institutionName: (overrides?.institutionName || '').slice(0, 160),
          courseBranch: (overrides?.courseBranch || '').slice(0, 120),
          currentYear: (overrides?.currentYear || '').slice(0, 40),
          careerInterests: (overrides?.careerInterests || []).slice(0, 12),
          targetCareer: (overrides?.targetCareer || '').slice(0, 120),
          weeklyHoursAvailable: Math.min(168, Math.max(0, Number(overrides?.weeklyHoursAvailable ?? 8))),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        };
        await setDoc(userRef, newProfile);
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `users/${firebaseUser.uid}`);
    }
  }, []);

  useEffect(() => {
    if (!authReady || !user) return;

    const uid = user.uid;
    setProfileLoading(true);
    void ensureUserProfileExists(user);

    const unsubProfile = onSnapshot(
      doc(db, 'users', uid),
      (snap) => {
        if (snap.exists()) {
          setProfile(snap.data() as UserProfile);
        } else {
          setProfile(null);
        }
        setProfileLoading(false);
      },
      (error) => {
        setProfileLoading(false);
        handleFirestoreError(error, OperationType.GET, `users/${uid}`);
      }
    );

    const listenCollection = <T extends { id: string; createdAt?: unknown }>(
      colName: string,
      setter: React.Dispatch<React.SetStateAction<T[]>>,
      sortAsc = false
    ) => {
      const q = query(collection(db, colName), where('userId', '==', uid));
      return onSnapshot(
        q,
        (snapshot) => {
          const rows = snapshot.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<T, 'id'>),
          })) as T[];
          rows.sort((a, b) =>
            sortAsc
              ? toMillis(a.createdAt) - toMillis(b.createdAt)
              : toMillis(b.createdAt) - toMillis(a.createdAt)
          );
          setter(rows);
        },
        (error) => {
          handleFirestoreError(error, OperationType.LIST, colName);
        }
      );
    };

    const unsubs = [
      unsubProfile,
      listenCollection<AssessmentRecord>('assessments', setAssessments),
      listenCollection<CareerRecommendationRecord>('career_recommendations', setRecommendations),
      listenCollection<RoadmapRecord>('roadmaps', setRoadmaps),
      listenCollection<SkillRecord>('skills', setSkills),
      listenCollection<LearningResourceRecord>('learning_resources', setLearningResources),
      listenCollection<ProjectRecord>('projects', setProjects),
      listenCollection<ResumeRecord>('resumes', setResumes),
      listenCollection<ChatMessageRecord>('chat_history', setChatMessages, true),
      listenCollection<AchievementRecord>('achievements', setAchievements),
      listenCollection<ProgressEntryRecord>('progress', setProgressEntries),
    ];

    return () => {
      unsubs.forEach((u) => u());
    };
  }, [authReady, user, ensureUserProfileExists]);

  const signInWithGoogle = useCallback(async () => {
    const cred = await signInWithPopup(auth, googleProvider);
    await ensureUserProfileExists(cred.user);
  }, [ensureUserProfileExists]);

  const signInWithEmail = useCallback(async (email: string, password: string) => {
    await signInWithEmailAndPassword(auth, email.trim(), password);
  }, []);

  const registerWithEmail = useCallback(
    async (details: RegistrationDetails) => {
      const cred = await createUserWithEmailAndPassword(auth, details.email.trim(), details.password);
      await updateFirebaseAuthProfile(cred.user, {
        displayName: details.fullName.trim().slice(0, 120),
      });
      await ensureUserProfileExists(cred.user, {
        fullName: details.fullName.trim(),
        email: details.email.trim(),
        educationLevel: details.educationLevel,
        institutionName: details.institutionName.trim(),
        courseBranch: details.courseBranch.trim(),
        currentYear: details.currentYear.trim(),
        careerInterests: details.careerInterests,
        targetCareer: details.targetCareer.trim(),
        weeklyHoursAvailable: details.weeklyHoursAvailable,
      });
    },
    [ensureUserProfileExists]
  );

  const requestPasswordReset = useCallback(async (email: string) => {
    await sendPasswordResetEmail(auth, email.trim());
  }, []);

  const logout = useCallback(async () => {
    await signOut(auth);
  }, []);

  const saveProfile = useCallback(
    async (updates: Partial<UserProfile>) => {
      if (!user) throw new Error('Not authenticated.');
      const userRef = doc(db, 'users', user.uid);
      try {
        const sanitized: Record<string, unknown> = { updatedAt: serverTimestamp() };
        if (updates.fullName !== undefined) sanitized.fullName = updates.fullName.trim().slice(0, 120);
        if (updates.email !== undefined) sanitized.email = updates.email.trim().slice(0, 200);
        if (updates.educationLevel !== undefined) sanitized.educationLevel = updates.educationLevel;
        if (updates.institutionName !== undefined)
          sanitized.institutionName = updates.institutionName.trim().slice(0, 160);
        if (updates.courseBranch !== undefined)
          sanitized.courseBranch = updates.courseBranch.trim().slice(0, 120);
        if (updates.currentYear !== undefined)
          sanitized.currentYear = updates.currentYear.trim().slice(0, 40);
        if (updates.careerInterests !== undefined)
          sanitized.careerInterests = updates.careerInterests.slice(0, 12);
        if (updates.targetCareer !== undefined)
          sanitized.targetCareer = updates.targetCareer.trim().slice(0, 120);
        if (updates.weeklyHoursAvailable !== undefined)
          sanitized.weeklyHoursAvailable = Math.min(168, Math.max(0, Number(updates.weeklyHoursAvailable)));
        if (updates.bio !== undefined) sanitized.bio = updates.bio.trim().slice(0, 500);
        if (updates.linkedinUrl !== undefined)
          sanitized.linkedinUrl = updates.linkedinUrl.trim().slice(0, 300);
        if (updates.githubUrl !== undefined)
          sanitized.githubUrl = updates.githubUrl.trim().slice(0, 300);

        await updateDoc(userRef, sanitized);
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `users/${user.uid}`);
      }
    },
    [user]
  );

  const saveAssessmentResult = useCallback(
    async (data: Omit<AssessmentRecord, 'id' | 'userId' | 'createdAt' | 'updatedAt'>) => {
      if (!user) throw new Error('Not authenticated.');
      try {
        await addDoc(collection(db, 'assessments'), {
          userId: user.uid,
          answers: data.answers,
          strengths: data.strengths.slice(0, 15),
          areasForImprovement: data.areasForImprovement.slice(0, 15),
          skillsToDevelop: data.skillsToDevelop.slice(0, 15),
          suggestedNextSteps: data.suggestedNextSteps.slice(0, 15),
          summaryNote: (data.summaryNote || '').slice(0, 2000),
          disclaimerAccepted: Boolean(data.disclaimerAccepted),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, 'assessments');
      }
    },
    [user]
  );

  const saveCareerRecommendation = useCallback(
    async (data: Omit<CareerRecommendationRecord, 'id' | 'userId' | 'createdAt' | 'updatedAt'>) => {
      if (!user) throw new Error('Not authenticated.');
      try {
        const payload: Record<string, unknown> = {
          userId: user.uid,
          careerTitle: data.careerTitle.trim().slice(0, 140),
          category: data.category.trim().slice(0, 100),
          source: data.source,
          matchReason: data.matchReason.trim().slice(0, 1500),
          isSaved: Boolean(data.isSaved),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        };
        if (data.matchScore !== undefined) {
          payload.matchScore = Math.min(100, Math.max(0, Math.round(data.matchScore)));
        }
        if (data.requiredSkills !== undefined) {
          payload.requiredSkills = data.requiredSkills.slice(0, 20);
        }
        await addDoc(collection(db, 'career_recommendations'), payload);
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, 'career_recommendations');
      }
    },
    [user]
  );

  const toggleSaveCareer = useCallback(
    async (id: string, isSaved: boolean) => {
      if (!user) throw new Error('Not authenticated.');
      try {
        await updateDoc(doc(db, 'career_recommendations', id), {
          isSaved,
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `career_recommendations/${id}`);
      }
    },
    [user]
  );

  const deleteCareerRecommendation = useCallback(
    async (id: string) => {
      if (!user) throw new Error('Not authenticated.');
      try {
        await deleteDoc(doc(db, 'career_recommendations', id));
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `career_recommendations/${id}`);
      }
    },
    [user]
  );

  const saveRoadmap = useCallback(
    async (data: Omit<RoadmapRecord, 'id' | 'userId' | 'createdAt' | 'updatedAt'>) => {
      if (!user) throw new Error('Not authenticated.');
      try {
        const ref = await addDoc(collection(db, 'roadmaps'), {
          userId: user.uid,
          targetCareer: data.targetCareer.trim().slice(0, 140),
          educationLevel: data.educationLevel.trim().slice(0, 60),
          weeklyHours: Math.min(168, Math.max(1, Number(data.weeklyHours))),
          shortTermGoals: data.shortTermGoals.slice(0, 20),
          mediumTermGoals: data.mediumTermGoals.slice(0, 20),
          longTermGoals: data.longTermGoals.slice(0, 20),
          technicalSkills: data.technicalSkills.slice(0, 20),
          programmingLanguages: data.programmingLanguages.slice(0, 20),
          toolsAndTechnologies: data.toolsAndTechnologies.slice(0, 20),
          recommendedProjects: data.recommendedProjects.slice(0, 20),
          coursesAndCertifications: data.coursesAndCertifications.slice(0, 20),
          internshipPrep: data.internshipPrep.slice(0, 20),
          placementPrep: data.placementPrep.slice(0, 20),
          milestones: data.milestones.slice(0, 40),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        return ref.id;
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, 'roadmaps');
      }
    },
    [user]
  );

  const updateRoadmap = useCallback(
    async (id: string, updates: Partial<RoadmapRecord>) => {
      if (!user) throw new Error('Not authenticated.');
      try {
        const sanitized: Record<string, unknown> = { updatedAt: serverTimestamp() };
        if (updates.targetCareer !== undefined)
          sanitized.targetCareer = updates.targetCareer.trim().slice(0, 140);
        if (updates.shortTermGoals !== undefined)
          sanitized.shortTermGoals = updates.shortTermGoals.slice(0, 20);
        if (updates.mediumTermGoals !== undefined)
          sanitized.mediumTermGoals = updates.mediumTermGoals.slice(0, 20);
        if (updates.longTermGoals !== undefined)
          sanitized.longTermGoals = updates.longTermGoals.slice(0, 20);
        if (updates.milestones !== undefined) sanitized.milestones = updates.milestones.slice(0, 40);
        await updateDoc(doc(db, 'roadmaps', id), sanitized);
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `roadmaps/${id}`);
      }
    },
    [user]
  );

  const deleteRoadmap = useCallback(
    async (id: string) => {
      if (!user) throw new Error('Not authenticated.');
      try {
        await deleteDoc(doc(db, 'roadmaps', id));
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `roadmaps/${id}`);
      }
    },
    [user]
  );

  const addSkill = useCallback(
    async (data: Omit<SkillRecord, 'id' | 'userId' | 'createdAt' | 'updatedAt'>) => {
      if (!user) throw new Error('Not authenticated.');
      try {
        await addDoc(collection(db, 'skills'), {
          userId: user.uid,
          name: data.name.trim().slice(0, 100),
          category: data.category.trim().slice(0, 80),
          proficiency: data.proficiency,
          hoursLogged: Math.min(10000, Math.max(0, Number(data.hoursLogged))),
          targetHours: Math.min(10000, Math.max(1, Number(data.targetHours))),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, 'skills');
      }
    },
    [user]
  );

  const updateSkill = useCallback(
    async (id: string, updates: Partial<SkillRecord>) => {
      if (!user) throw new Error('Not authenticated.');
      try {
        const sanitized: Record<string, unknown> = { updatedAt: serverTimestamp() };
        if (updates.name !== undefined) sanitized.name = updates.name.trim().slice(0, 100);
        if (updates.category !== undefined) sanitized.category = updates.category.trim().slice(0, 80);
        if (updates.proficiency !== undefined) sanitized.proficiency = updates.proficiency;
        if (updates.hoursLogged !== undefined)
          sanitized.hoursLogged = Math.min(10000, Math.max(0, Number(updates.hoursLogged)));
        if (updates.targetHours !== undefined)
          sanitized.targetHours = Math.min(10000, Math.max(1, Number(updates.targetHours)));
        await updateDoc(doc(db, 'skills', id), sanitized);
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `skills/${id}`);
      }
    },
    [user]
  );

  const deleteSkill = useCallback(
    async (id: string) => {
      if (!user) throw new Error('Not authenticated.');
      try {
        await deleteDoc(doc(db, 'skills', id));
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `skills/${id}`);
      }
    },
    [user]
  );

  const addLearningResource = useCallback(
    async (data: Omit<LearningResourceRecord, 'id' | 'userId' | 'createdAt' | 'updatedAt'>) => {
      if (!user) throw new Error('Not authenticated.');
      try {
        const safeUrl = data.url.trim().startsWith('http')
          ? data.url.trim().slice(0, 500)
          : `https://${data.url.trim()}`.slice(0, 500);
        await addDoc(collection(db, 'learning_resources'), {
          userId: user.uid,
          title: data.title.trim().slice(0, 180),
          category: data.category.trim().slice(0, 80),
          level: data.level,
          resourceType: data.resourceType,
          url: safeUrl,
          provider: (data.provider || '').trim().slice(0, 100),
          isVerified: Boolean(data.isVerified),
          status: data.status,
          notes: (data.notes || '').trim().slice(0, 1000),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, 'learning_resources');
      }
    },
    [user]
  );

  const updateLearningResource = useCallback(
    async (id: string, updates: Partial<LearningResourceRecord>) => {
      if (!user) throw new Error('Not authenticated.');
      try {
        const sanitized: Record<string, unknown> = { updatedAt: serverTimestamp() };
        if (updates.status !== undefined) sanitized.status = updates.status;
        if (updates.notes !== undefined) sanitized.notes = updates.notes.trim().slice(0, 1000);
        await updateDoc(doc(db, 'learning_resources', id), sanitized);
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `learning_resources/${id}`);
      }
    },
    [user]
  );

  const deleteLearningResource = useCallback(
    async (id: string) => {
      if (!user) throw new Error('Not authenticated.');
      try {
        await deleteDoc(doc(db, 'learning_resources', id));
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `learning_resources/${id}`);
      }
    },
    [user]
  );

  const addProject = useCallback(
    async (data: Omit<ProjectRecord, 'id' | 'userId' | 'createdAt' | 'updatedAt'>) => {
      if (!user) throw new Error('Not authenticated.');
      try {
        await addDoc(collection(db, 'projects'), {
          userId: user.uid,
          title: data.title.trim().slice(0, 140),
          description: data.description.trim().slice(0, 2500),
          technologies: data.technologies.slice(0, 15),
          githubUrl: (data.githubUrl || '').trim().slice(0, 350),
          liveDemoUrl: (data.liveDemoUrl || '').trim().slice(0, 350),
          imageUrl: (data.imageUrl || '').trim().slice(0, 400),
          status: data.status,
          isShowcased: Boolean(data.isShowcased),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, 'projects');
      }
    },
    [user]
  );

  const updateProject = useCallback(
    async (id: string, updates: Partial<ProjectRecord>) => {
      if (!user) throw new Error('Not authenticated.');
      try {
        const sanitized: Record<string, unknown> = { updatedAt: serverTimestamp() };
        if (updates.title !== undefined) sanitized.title = updates.title.trim().slice(0, 140);
        if (updates.description !== undefined)
          sanitized.description = updates.description.trim().slice(0, 2500);
        if (updates.technologies !== undefined)
          sanitized.technologies = updates.technologies.slice(0, 15);
        if (updates.githubUrl !== undefined)
          sanitized.githubUrl = updates.githubUrl.trim().slice(0, 350);
        if (updates.liveDemoUrl !== undefined)
          sanitized.liveDemoUrl = updates.liveDemoUrl.trim().slice(0, 350);
        if (updates.imageUrl !== undefined)
          sanitized.imageUrl = updates.imageUrl.trim().slice(0, 400);
        if (updates.status !== undefined) sanitized.status = updates.status;
        if (updates.isShowcased !== undefined) sanitized.isShowcased = Boolean(updates.isShowcased);
        await updateDoc(doc(db, 'projects', id), sanitized);
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `projects/${id}`);
      }
    },
    [user]
  );

  const deleteProject = useCallback(
    async (id: string) => {
      if (!user) throw new Error('Not authenticated.');
      try {
        await deleteDoc(doc(db, 'projects', id));
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `projects/${id}`);
      }
    },
    [user]
  );

  const saveResume = useCallback(
    async (
      data: Omit<ResumeRecord, 'id' | 'userId' | 'createdAt' | 'updatedAt'>,
      existingId?: string
    ) => {
      if (!user) throw new Error('Not authenticated.');
      try {
        const payload = {
          title: data.title.trim().slice(0, 120) || 'Primary Student Resume',
          fullName: data.fullName.trim().slice(0, 120),
          email: data.email.trim().slice(0, 200),
          phone: (data.phone || '').trim().slice(0, 40),
          location: (data.location || '').trim().slice(0, 120),
          portfolioUrl: (data.portfolioUrl || '').trim().slice(0, 300),
          careerObjective: data.careerObjective.trim().slice(0, 2000),
          educationSummary: data.educationSummary.trim().slice(0, 3000),
          technicalSkills: data.technicalSkills.trim().slice(0, 2000),
          projectsSummary: data.projectsSummary.trim().slice(0, 4000),
          internshipsSummary: data.internshipsSummary.trim().slice(0, 3000),
          certificationsSummary: data.certificationsSummary.trim().slice(0, 2000),
          achievementsSummary: data.achievementsSummary.trim().slice(0, 2000),
          aiFeedback: (data.aiFeedback || '').trim().slice(0, 6000),
        };

        if (existingId) {
          await updateDoc(doc(db, 'resumes', existingId), {
            ...payload,
            updatedAt: serverTimestamp(),
          });
          return existingId;
        }
        const ref = await addDoc(collection(db, 'resumes'), {
          userId: user.uid,
          ...payload,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        return ref.id;
      } catch (error) {
        handleFirestoreError(
          error,
          existingId ? OperationType.UPDATE : OperationType.CREATE,
          existingId ? `resumes/${existingId}` : 'resumes'
        );
      }
    },
    [user]
  );

  const deleteResume = useCallback(
    async (id: string) => {
      if (!user) throw new Error('Not authenticated.');
      try {
        await deleteDoc(doc(db, 'resumes', id));
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `resumes/${id}`);
      }
    },
    [user]
  );

  const appendChatMessage = useCallback(
    async (role: 'user' | 'assistant', content: string) => {
      if (!user) throw new Error('Not authenticated.');
      try {
        await addDoc(collection(db, 'chat_history'), {
          userId: user.uid,
          role,
          content: content.trim().slice(0, 12000),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, 'chat_history');
      }
    },
    [user]
  );

  const clearChatHistory = useCallback(async () => {
    if (!user) throw new Error('Not authenticated.');
    try {
      const batch = writeBatch(db);
      chatMessages.forEach((msg) => {
        batch.delete(doc(db, 'chat_history', msg.id));
      });
      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, 'chat_history');
    }
  }, [user, chatMessages]);

  const addAchievement = useCallback(
    async (data: Omit<AchievementRecord, 'id' | 'userId' | 'createdAt' | 'updatedAt'>) => {
      if (!user) throw new Error('Not authenticated.');
      try {
        await addDoc(collection(db, 'achievements'), {
          userId: user.uid,
          title: data.title.trim().slice(0, 140),
          description: data.description.trim().slice(0, 600),
          category: data.category,
          badgeCode: data.badgeCode.trim().slice(0, 60),
          earnedAtLabel: data.earnedAtLabel.trim().slice(0, 60),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, 'achievements');
      }
    },
    [user]
  );

  const deleteAchievement = useCallback(
    async (id: string) => {
      if (!user) throw new Error('Not authenticated.');
      try {
        await deleteDoc(doc(db, 'achievements', id));
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `achievements/${id}`);
      }
    },
    [user]
  );

  const addProgressEntry = useCallback(
    async (data: Omit<ProgressEntryRecord, 'id' | 'userId' | 'createdAt' | 'updatedAt'>) => {
      if (!user) throw new Error('Not authenticated.');
      try {
        await addDoc(collection(db, 'progress'), {
          userId: user.uid,
          weekLabel: data.weekLabel.trim().slice(0, 40),
          hoursStudied: Math.min(168, Math.max(0, Number(data.hoursStudied))),
          tasksCompleted: Math.min(500, Math.max(0, Math.round(Number(data.tasksCompleted)))),
          notes: data.notes.trim().slice(0, 600),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, 'progress');
      }
    },
    [user]
  );

  const deleteProgressEntry = useCallback(
    async (id: string) => {
      if (!user) throw new Error('Not authenticated.');
      try {
        await deleteDoc(doc(db, 'progress', id));
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `progress/${id}`);
      }
    },
    [user]
  );

  const readiness = useMemo(
    () =>
      calculateReadinessAnalysis({
        profile,
        skills,
        projects,
        progressEntries,
        roadmaps,
        achievements,
        resources: learningResources,
        resumes,
      }),
    [profile, skills, projects, progressEntries, roadmaps, achievements, learningResources, resumes]
  );

  const value: CareerDataContextValue = {
    user,
    authReady,
    profile,
    profileLoading,
    assessments,
    recommendations,
    roadmaps,
    skills,
    learningResources,
    projects,
    resumes,
    chatMessages,
    achievements,
    progressEntries,
    readiness,
    signInWithGoogle,
    signInWithEmail,
    registerWithEmail,
    requestPasswordReset,
    logout,
    saveProfile,
    saveAssessmentResult,
    saveCareerRecommendation,
    toggleSaveCareer,
    deleteCareerRecommendation,
    saveRoadmap,
    updateRoadmap,
    deleteRoadmap,
    addSkill,
    updateSkill,
    deleteSkill,
    addLearningResource,
    updateLearningResource,
    deleteLearningResource,
    addProject,
    updateProject,
    deleteProject,
    saveResume,
    deleteResume,
    appendChatMessage,
    clearChatHistory,
    addAchievement,
    deleteAchievement,
    addProgressEntry,
    deleteProgressEntry,
  };

  return <CareerDataContext.Provider value={value}>{children}</CareerDataContext.Provider>;
}

export function useCareerData(): CareerDataContextValue {
  const ctx = useContext(CareerDataContext);
  if (!ctx) {
    throw new Error('useCareerData must be used inside CareerDataProvider.');
  }
  return ctx;
}
