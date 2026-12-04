import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Circle,
  Edit3,
  Loader2,
  RefreshCw,
  Save,
  Trash2,
} from 'lucide-react';
import { useCareerData } from '../context/CareerDataContext';
import { callServerApi } from '../lib/api';
import type { RoadmapMilestone } from '../types/career';

interface RoadmapAIResponse {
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
}

export function RoadmapView() {
  const {
    profile,
    assessments,
    skills,
    roadmaps,
    saveRoadmap,
    updateRoadmap,
    deleteRoadmap,
    saveProfile,
  } = useCareerData();

  const activeRoadmap = roadmaps[0];
  const [targetCareer, setTargetCareer] = useState(
    activeRoadmap?.targetCareer || profile?.targetCareer || 'Full-Stack Web Developer'
  );
  const [weeklyHours, setWeeklyHours] = useState(
    activeRoadmap?.weeklyHours || profile?.weeklyHoursAvailable || 10
  );
  const [generating, setGenerating] = useState(false);
  const [savingGoals, setSavingGoals] = useState(false);
  const [editingGoals, setEditingGoals] = useState(false);
  const [error, setError] = useState('');
  const [statusMessage, setStatusMessage] = useState('');

  const [shortGoalsText, setShortGoalsText] = useState('');
  const [mediumGoalsText, setMediumGoalsText] = useState('');
  const [longGoalsText, setLongGoalsText] = useState('');

  useEffect(() => {
    if (profile?.targetCareer && !activeRoadmap) {
      setTargetCareer(profile.targetCareer);
    }
    if (activeRoadmap) {
      setShortGoalsText(activeRoadmap.shortTermGoals.join('\n'));
      setMediumGoalsText(activeRoadmap.mediumTermGoals.join('\n'));
      setLongGoalsText(activeRoadmap.longTermGoals.join('\n'));
    }
  }, [activeRoadmap, profile?.targetCareer]);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setStatusMessage('');
    if (!targetCareer.trim()) {
      setError('Please enter a target career role.');
      return;
    }

    setGenerating(true);
    try {
      const latestAssessment = assessments[0];
      const generated = await callServerApi<RoadmapAIResponse>('/api/ai/roadmap', {
        profile: {
          fullName: profile?.fullName,
          educationLevel: profile?.educationLevel,
          courseBranch: profile?.courseBranch,
          currentYear: profile?.currentYear,
          careerInterests: profile?.careerInterests,
        },
        targetCareer: targetCareer.trim(),
        weeklyHours: Number(weeklyHours) || 10,
        currentSkills: skills.map((s) => `${s.name} (${s.proficiency})`),
        assessmentSummary: latestAssessment?.summaryNote || '',
      });

      const normalizedMilestones: RoadmapMilestone[] = (generated.milestones || [])
        .slice(0, 30)
        .map((m, idx) => ({
          id: m.id || `m-${idx + 1}`,
          title: m.title,
          phase: m.phase || 'Short-Term',
          dueWeek: m.dueWeek || `Week ${idx + 1}`,
          completed: false,
        }));

      await saveRoadmap({
        targetCareer: targetCareer.trim(),
        educationLevel: profile?.educationLevel || 'Undergraduate',
        weeklyHours: Number(weeklyHours) || 10,
        shortTermGoals: generated.shortTermGoals || [],
        mediumTermGoals: generated.mediumTermGoals || [],
        longTermGoals: generated.longTermGoals || [],
        technicalSkills: generated.technicalSkills || [],
        programmingLanguages: generated.programmingLanguages || [],
        toolsAndTechnologies: generated.toolsAndTechnologies || [],
        recommendedProjects: generated.recommendedProjects || [],
        coursesAndCertifications: generated.coursesAndCertifications || [],
        internshipPrep: generated.internshipPrep || [],
        placementPrep: generated.placementPrep || [],
        milestones: normalizedMilestones,
      });

      if (profile?.targetCareer !== targetCareer.trim()) {
        await saveProfile({ targetCareer: targetCareer.trim(), weeklyHoursAvailable: Number(weeklyHours) || 10 });
      }
      setStatusMessage('Personalized AI roadmap generated and saved.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate roadmap.');
    } finally {
      setGenerating(false);
    }
  };

  const handleToggleMilestone = async (milestoneId: string) => {
    if (!activeRoadmap) return;
    const updated = activeRoadmap.milestones.map((m) =>
      m.id === milestoneId ? { ...m, completed: !m.completed } : m
    );
    await updateRoadmap(activeRoadmap.id, { milestones: updated });
  };

  const handleSaveEditedGoals = async () => {
    if (!activeRoadmap) return;
    setSavingGoals(true);
    setStatusMessage('');
    try {
      const splitLines = (txt: string) =>
        txt
          .split('\n')
          .map((l) => l.trim())
          .filter(Boolean)
          .slice(0, 20);

      await updateRoadmap(activeRoadmap.id, {
        shortTermGoals: splitLines(shortGoalsText),
        mediumTermGoals: splitLines(mediumGoalsText),
        longTermGoals: splitLines(longGoalsText),
      });
      setEditingGoals(false);
      setStatusMessage('Roadmap goals updated and saved.');
    } finally {
      setSavingGoals(false);
    }
  };

  const completedCount = activeRoadmap?.milestones.filter((m) => m.completed).length ?? 0;
  const totalCount = activeRoadmap?.milestones.length ?? 0;
  const progressPct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* Generator Bar */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <h1 className="text-xl font-bold text-slate-950">My Career Roadmap</h1>
            <p className="text-sm text-slate-600 mt-0.5">
              Generated with Gemini AI using your education level, assessment insights, skills, and
              weekly study time.
            </p>
          </div>
          <form onSubmit={handleGenerate} className="flex flex-wrap items-end gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Target Career
              </label>
              <input
                type="text"
                required
                value={targetCareer}
                onChange={(e) => setTargetCareer(e.target.value)}
                placeholder="e.g., AI Engineer"
                className="px-3.5 py-2 text-sm border border-slate-200 rounded-xl w-56 focus:outline-none focus:border-indigo-600"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Hours / Week
              </label>
              <input
                type="number"
                min={1}
                max={80}
                value={weeklyHours}
                onChange={(e) => setWeeklyHours(Number(e.target.value) || 8)}
                className="px-3 py-2 text-sm border border-slate-200 rounded-xl w-24 tabular-nums focus:outline-none focus:border-indigo-600"
              />
            </div>
            <button
              type="submit"
              disabled={generating}
              className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-700 text-white text-sm font-semibold rounded-xl hover:bg-indigo-800 transition-colors disabled:opacity-60 whitespace-nowrap shrink-0"
            >
              {generating ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <RefreshCw className="w-4 h-4" />
              )}
              <span>
                {generating
                  ? 'Building Roadmap...'
                  : activeRoadmap
                  ? 'Regenerate Roadmap'
                  : 'Generate Roadmap'}
              </span>
            </button>
          </form>
        </div>

        {error && (
          <div className="mt-4 p-3.5 rounded-xl bg-red-50 border border-red-200 flex items-start gap-2 text-xs text-red-800">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
            <span>{error}</span>
          </div>
        )}
        {statusMessage && (
          <p className="mt-3 text-xs font-medium text-emerald-700">{statusMessage}</p>
        )}
      </div>

      {!activeRoadmap ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center">
          <h2 className="text-lg font-bold text-slate-950">No career roadmap generated yet</h2>
          <p className="text-sm text-slate-600 max-w-lg mx-auto mt-2">
            Confirm your target career and available weekly study hours above, then click{' '}
            <span className="font-semibold text-slate-900">Generate Roadmap</span> to create your
            personalized visual timeline.
          </p>
        </div>
      ) : (
        <>
          {/* Progress Header */}
          <div className="bg-slate-900 text-white rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <p className="text-xs text-blue-300 font-medium">
                Active Roadmap · {activeRoadmap.educationLevel} ·{' '}
                <span className="font-mono tabular-nums">{activeRoadmap.weeklyHours} hrs/week</span>
              </p>
              <h2 className="text-2xl font-bold mt-1">{activeRoadmap.targetCareer}</h2>
            </div>
            <div className="flex items-center gap-6">
              <div>
                <p className="text-xs text-slate-300">Milestone Completion</p>
                <p className="text-2xl font-bold font-mono tabular-nums">
                  {completedCount}/{totalCount} ({progressPct}%)
                </p>
              </div>
              <button
                type="button"
                onClick={() => void deleteRoadmap(activeRoadmap.id)}
                className="p-2 rounded-lg text-slate-400 hover:text-red-300 hover:bg-slate-800 transition-colors"
                title="Delete current roadmap"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Visual Timeline */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6">
            <h3 className="text-base font-bold text-slate-950 mb-1">
              Interactive Milestone Timeline
            </h3>
            <p className="text-xs text-slate-500 mb-6">
              Check off milestones as you complete them — your progress saves automatically
            </p>

            <div className="relative pl-6 space-y-4 before:content-[''] before:absolute before:left-[11px] before:top-2 before:bottom-2 before:w-px before:bg-slate-200">
              {activeRoadmap.milestones.map((m) => (
                <div key={m.id} className="relative flex items-start gap-4">
                  <button
                    type="button"
                    onClick={() => void handleToggleMilestone(m.id)}
                    className="absolute -left-6 top-0.5 bg-white text-indigo-700 hover:text-indigo-900"
                    aria-label={`Toggle milestone ${m.title}`}
                  >
                    {m.completed ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                    ) : (
                      <Circle className="w-5 h-5 text-slate-300" />
                    )}
                  </button>
                  <div className="flex-1 pb-4 border-b border-slate-100 last:border-b-0 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <p
                        className={`text-sm font-semibold ${
                          m.completed ? 'line-through text-slate-400' : 'text-slate-900'
                        }`}
                      >
                        {m.title}
                      </p>
                      <p className="text-xs text-slate-500">
                        {m.phase} · {m.dueWeek}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => void handleToggleMilestone(m.id)}
                      className={`px-3 py-1 text-xs font-medium rounded-lg border transition-colors self-start sm:self-center ${
                        m.completed
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                          : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      {m.completed ? 'Completed' : 'Mark Complete'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Editable Goals Section (1, 2, 3) */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h3 className="text-base font-bold text-slate-950">
                  Short, Medium & Long-Term Goals
                </h3>
                <p className="text-xs text-slate-500">Customize your goals anytime</p>
              </div>
              {editingGoals ? (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setEditingGoals(false)}
                    className="px-3 py-1.5 text-xs text-slate-600 hover:text-slate-900"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    disabled={savingGoals}
                    onClick={() => void handleSaveEditedGoals()}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-indigo-700 text-white text-xs font-semibold rounded-lg hover:bg-indigo-800"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>{savingGoals ? 'Saving...' : 'Save Goals'}</span>
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setEditingGoals(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-slate-200 text-xs font-semibold rounded-lg hover:bg-slate-50"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Edit Goals</span>
                </button>
              )}
            </div>

            {editingGoals ? (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-800 mb-1">
                    Short-Term Goals (one per line)
                  </label>
                  <textarea
                    rows={5}
                    value={shortGoalsText}
                    onChange={(e) => setShortGoalsText(e.target.value)}
                    className="w-full p-3 text-xs border border-slate-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-800 mb-1">
                    Medium-Term Goals (one per line)
                  </label>
                  <textarea
                    rows={5}
                    value={mediumGoalsText}
                    onChange={(e) => setMediumGoalsText(e.target.value)}
                    className="w-full p-3 text-xs border border-slate-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-800 mb-1">
                    Long-Term Goals (one per line)
                  </label>
                  <textarea
                    rows={5}
                    value={longGoalsText}
                    onChange={(e) => setLongGoalsText(e.target.value)}
                    className="w-full p-3 text-xs border border-slate-200 rounded-xl"
                  />
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <h4 className="text-xs font-semibold text-indigo-700 mb-2">
                    01. Short-Term Goals
                  </h4>
                  <ul className="space-y-1.5 text-sm text-slate-700">
                    {activeRoadmap.shortTermGoals.map((g) => (
                      <li key={g}>• {g}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h4 className="text-xs font-semibold text-blue-700 mb-2">
                    02. Medium-Term Goals
                  </h4>
                  <ul className="space-y-1.5 text-sm text-slate-700">
                    {activeRoadmap.mediumTermGoals.map((g) => (
                      <li key={g}>• {g}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h4 className="text-xs font-semibold text-purple-700 mb-2">
                    03. Long-Term Goals
                  </h4>
                  <ul className="space-y-1.5 text-sm text-slate-700">
                    {activeRoadmap.longTermGoals.map((g) => (
                      <li key={g}>• {g}</li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
          </div>

          {/* All Remaining Roadmap Pillars (4-10) */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              { title: '04. Technical Skills', items: activeRoadmap.technicalSkills },
              { title: '05. Programming Languages', items: activeRoadmap.programmingLanguages },
              { title: '06. Tools & Technologies', items: activeRoadmap.toolsAndTechnologies },
              { title: '07. Recommended Projects', items: activeRoadmap.recommendedProjects },
              { title: '08. Courses & Certifications', items: activeRoadmap.coursesAndCertifications },
              { title: '09. Internship Preparation', items: activeRoadmap.internshipPrep },
              { title: '10. Placement Preparation', items: activeRoadmap.placementPrep },
            ].map((section) => (
              <div
                key={section.title}
                className="bg-white border border-slate-200 rounded-2xl p-5"
              >
                <h3 className="text-sm font-bold text-slate-950 mb-3">{section.title}</h3>
                <ul className="space-y-1.5 text-xs text-slate-700 leading-relaxed">
                  {section.items.map((item) => (
                    <li key={item}>• {item}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
