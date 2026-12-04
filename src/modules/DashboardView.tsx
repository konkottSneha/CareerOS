import React, { useState } from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  Clock,
  FolderGit2,
  Info,
  Plus,
  Target,
  Trash2,
} from 'lucide-react';
import { useCareerData } from '../context/CareerDataContext';
import type { NavTab } from '../types/career';

interface DashboardViewProps {
  onNavigate: (tab: NavTab) => void;
}

export function DashboardView({ onNavigate }: DashboardViewProps) {
  const {
    profile,
    skills,
    projects,
    roadmaps,
    recommendations,
    learningResources,
    progressEntries,
    readiness,
    addProgressEntry,
    deleteProgressEntry,
  } = useCareerData();

  const [showReadinessDetails, setShowReadinessDetails] = useState(false);
  const [showLogForm, setShowLogForm] = useState(false);
  const [weekLabel, setWeekLabel] = useState(`Week ${progressEntries.length + 1}`);
  const [hoursStudied, setHoursStudied] = useState(6);
  const [tasksCompleted, setTasksCompleted] = useState(3);
  const [notes, setNotes] = useState('');
  const [savingLog, setSavingLog] = useState(false);
  const [logError, setLogError] = useState('');

  const activeRoadmap = roadmaps[0];
  const milestones = activeRoadmap?.milestones || [];
  const completedMilestones = milestones.filter((m) => m.completed);
  const pendingMilestones = milestones.filter((m) => !m.completed);

  const completedProjectsCount = projects.filter((p) => p.status === 'Completed').length;
  const completedResourcesCount = learningResources.filter((r) => r.status === 'Completed').length;
  const totalResourcesCount = learningResources.length;
  const learningProgressPct =
    totalResourcesCount > 0
      ? Math.round((completedResourcesCount / totalResourcesCount) * 100)
      : milestones.length > 0
      ? Math.round((completedMilestones.length / milestones.length) * 100)
      : 0;

  const recentProgress = [...progressEntries].slice(0, 6).reverse();
  const maxHours = Math.max(10, ...recentProgress.map((p) => p.hoursStudied || 0));

  const mentorSuggestions = [
    !profile?.targetCareer
      ? {
          title: 'Choose a primary target career',
          action: 'Explore Careers',
          tab: 'discover' as NavTab,
        }
      : null,
    !activeRoadmap
      ? {
          title: `Generate your AI roadmap for ${profile?.targetCareer || 'your target role'}`,
          action: 'Create Roadmap',
          tab: 'roadmap' as NavTab,
        }
      : null,
    skills.length < 3
      ? {
          title: 'Log at least 3 core skills to reveal skill gaps',
          action: 'Open Skill Tracker',
          tab: 'skills' as NavTab,
        }
      : null,
    completedProjectsCount === 0
      ? {
          title: 'Add or generate a starter portfolio project idea',
          action: 'Open Projects',
          tab: 'projects' as NavTab,
        }
      : null,
    {
      title: 'Ask your AI Career Mentor for personalized internship prep tips',
      action: 'Open AI Mentor',
      tab: 'mentor' as NavTab,
    },
  ].filter(Boolean) as Array<{ title: string; action: string; tab: NavTab }>;

  const handleLogProgress = async (e: React.FormEvent) => {
    e.preventDefault();
    setLogError('');
    if (!weekLabel.trim()) {
      setLogError('Enter a week label (e.g., Week 1 or Dec W1).');
      return;
    }
    setSavingLog(true);
    try {
      await addProgressEntry({
        weekLabel: weekLabel.trim(),
        hoursStudied: Number(hoursStudied) || 0,
        tasksCompleted: Math.round(Number(tasksCompleted) || 0),
        notes: notes.trim(),
      });
      setNotes('');
      setShowLogForm(false);
    } catch (err) {
      setLogError(err instanceof Error ? err.message : 'Failed to log weekly activity.');
    } finally {
      setSavingLog(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Welcome & Goal Banner */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div>
          <p className="text-xs font-medium text-indigo-700 mb-1">
            {profile?.educationLevel || 'Student'} · {profile?.courseBranch || 'Career Workspace'}
            {profile?.currentYear ? ` · ${profile.currentYear}` : ''}
          </p>
          <h1 className="text-2xl font-bold text-slate-950 tracking-tight">
            Welcome back, {profile?.fullName?.split(' ')[0] || 'Student'}
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Current Career Goal:{' '}
            <span className="font-semibold text-slate-900">
              {profile?.targetCareer || 'Not set yet — explore careers or take the assessment'}
            </span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setShowReadinessDetails((v) => !v)}
            className="px-4 py-2.5 bg-slate-50 border border-slate-200 text-slate-900 text-xs font-semibold rounded-xl hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0"
          >
            {showReadinessDetails ? 'Hide Readiness Breakdown' : 'View Readiness Analysis'}
          </button>
          <button
            type="button"
            onClick={() => onNavigate('mentor')}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-indigo-700 text-white text-xs font-semibold rounded-xl hover:bg-indigo-800 transition-colors whitespace-nowrap shrink-0"
          >
            <span>Ask AI Mentor</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Top KPI Grid (Single Elevation, Tabular Numerals) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
            <span>Career Readiness Score</span>
            <Target className="w-4 h-4 text-indigo-700" />
          </div>
          <p className="text-3xl font-bold text-slate-950 font-mono tabular-nums">
            {readiness.overallScore}%
          </p>
          <p className="text-xs text-slate-500 mt-2">
            Self-tracking index ·{' '}
            <button
              type="button"
              onClick={() => setShowReadinessDetails(true)}
              className="text-indigo-700 font-medium hover:underline"
            >
              How it’s calculated
            </button>
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
            <span>Profile Completion</span>
            <CheckCircle2 className="w-4 h-4 text-blue-600" />
          </div>
          <p className="text-3xl font-bold text-slate-950 font-mono tabular-nums">
            {readiness.profileCompletion}%
          </p>
          <div className="mt-3 h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-blue-600 rounded-full transition-all"
              style={{ width: `${readiness.profileCompletion}%` }}
            />
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
            <span>Skills Acquired</span>
            <Award className="w-4 h-4 text-purple-700" />
          </div>
          <p className="text-3xl font-bold text-slate-950 font-mono tabular-nums">
            {skills.length}
          </p>
          <p className="text-xs text-slate-500 mt-2">
            {skills.filter((s) => s.proficiency === 'Advanced' || s.proficiency === 'Expert').length}{' '}
            Advanced/Expert ·{' '}
            <button
              type="button"
              onClick={() => onNavigate('skills')}
              className="text-indigo-700 font-medium hover:underline"
            >
              Manage skills
            </button>
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
            <span>Pending Roadmap Tasks</span>
            <Clock className="w-4 h-4 text-slate-600" />
          </div>
          <p className="text-3xl font-bold text-slate-950 font-mono tabular-nums">
            {pendingMilestones.length}
          </p>
          <p className="text-xs text-slate-500 mt-2">
            Learning progress: <span className="font-mono tabular-nums">{learningProgressPct}%</span>
          </p>
        </div>
      </div>

      {/* Transparent Career Readiness Analysis Panel */}
      {showReadinessDetails && (
        <div className="bg-white border border-indigo-200 rounded-2xl p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
            <div>
              <h2 className="text-lg font-bold text-slate-950">Career Readiness Analysis</h2>
              <p className="text-xs text-slate-600 mt-0.5 flex items-start gap-1.5">
                <Info className="w-3.5 h-3.5 text-indigo-700 shrink-0 mt-0.5" />
                <span>
                  This score summarizes your self-tracked progress across six pillars (Skills 25%,
                  Projects 25%, Learning Consistency 15%, Roadmap 15%, Resume 15%, Certifications
                  5%). It is a planning indicator, not a guaranteed measure of employability.
                </span>
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowReadinessDetails(false)}
              className="text-xs font-medium text-slate-500 hover:text-slate-900 self-start"
            >
              Close
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {[
              { label: 'Skill Readiness (25%)', data: readiness.skillReadiness, color: 'bg-indigo-700' },
              { label: 'Project Readiness (25%)', data: readiness.projectReadiness, color: 'bg-blue-600' },
              { label: 'Learning Consistency (15%)', data: readiness.learningConsistency, color: 'bg-purple-700' },
              { label: 'Roadmap Completion (15%)', data: readiness.roadmapCompletion, color: 'bg-slate-900' },
              { label: 'Resume Completeness (15%)', data: readiness.resumeCompleteness, color: 'bg-indigo-500' },
              { label: 'Certifications & Badges (5%)', data: readiness.certificationReadiness, color: 'bg-emerald-600' },
            ].map((item) => (
              <div key={item.label} className="pb-3 border-b border-slate-100">
                <div className="flex items-center justify-between text-sm font-semibold text-slate-900 mb-1.5">
                  <span>{item.label}</span>
                  <span className="font-mono tabular-nums">{item.data.score}%</span>
                </div>
                <div className="h-2 bg-slate-100 rounded-full overflow-hidden mb-2">
                  <div
                    className={`h-full rounded-full ${item.color}`}
                    style={{ width: `${item.data.score}%` }}
                  />
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">{item.data.explanation}</p>
              </div>
            ))}
          </div>

          {readiness.areasToImprove.length > 0 && (
            <div className="pt-2">
              <h3 className="text-xs font-semibold text-slate-900 mb-2">
                Highest-Impact Areas Requiring Improvement
              </h3>
              <ul className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs text-slate-700">
                {readiness.areasToImprove.map((tip) => (
                  <li key={tip}>• {tip}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {/* Main Content Split: Weekly Activity Chart + AI Mentor Suggestions */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Weekly Activity Summary */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-4 mb-5">
              <div>
                <h2 className="text-base font-bold text-slate-950">Weekly Activity Summary</h2>
                <p className="text-xs text-slate-500">
                  Track study hours and completed tasks across weeks
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowLogForm((v) => !v)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-900 text-white text-xs font-medium rounded-lg hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Log Week</span>
              </button>
            </div>

            {showLogForm && (
              <form
                onSubmit={handleLogProgress}
                className="mb-5 p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-3"
              >
                {logError && <p className="text-xs text-red-600">{logError}</p>}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Week Label
                    </label>
                    <input
                      type="text"
                      value={weekLabel}
                      onChange={(e) => setWeekLabel(e.target.value)}
                      placeholder="Week 1"
                      className="w-full px-3 py-1.5 text-xs border border-slate-200 rounded-lg bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Hours Studied
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={168}
                      step={0.5}
                      value={hoursStudied}
                      onChange={(e) => setHoursStudied(Number(e.target.value))}
                      className="w-full px-3 py-1.5 text-xs border border-slate-200 rounded-lg bg-white tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Tasks Done
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={500}
                      value={tasksCompleted}
                      onChange={(e) => setTasksCompleted(Number(e.target.value))}
                      className="w-full px-3 py-1.5 text-xs border border-slate-200 rounded-lg bg-white tabular-nums"
                    />
                  </div>
                </div>
                <div>
                  <input
                    type="text"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="What did you focus on this week? (optional)"
                    className="w-full px-3 py-1.5 text-xs border border-slate-200 rounded-lg bg-white"
                  />
                </div>
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowLogForm(false)}
                    className="px-3 py-1.5 text-xs text-slate-600 hover:text-slate-900"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={savingLog}
                    className="px-3.5 py-1.5 bg-indigo-700 text-white text-xs font-medium rounded-lg hover:bg-indigo-800"
                  >
                    {savingLog ? 'Saving...' : 'Save Activity'}
                  </button>
                </div>
              </form>
            )}

            {recentProgress.length === 0 ? (
              <div className="py-10 text-center border border-dashed border-slate-200 rounded-xl">
                <p className="text-sm font-medium text-slate-700">No weekly study logs yet</p>
                <p className="text-xs text-slate-500 mt-1 mb-3">
                  Log your study hours each week to visualize consistency and build your streak.
                </p>
                <button
                  type="button"
                  onClick={() => setShowLogForm(true)}
                  className="px-3.5 py-2 bg-slate-900 text-white text-xs font-medium rounded-lg hover:bg-slate-800"
                >
                  Log First Study Week
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Interactive Bar Chart */}
                <div className="h-44 flex items-end gap-3 pt-4 border-b border-slate-200 pb-2">
                  {recentProgress.map((entry) => {
                    const heightPct = Math.max(8, Math.round((entry.hoursStudied / maxHours) * 100));
                    return (
                      <div key={entry.id} className="flex-1 flex flex-col items-center gap-1.5">
                        <span className="text-[11px] font-mono tabular-nums text-slate-600">
                          {entry.hoursStudied}h
                        </span>
                        <div className="w-full max-w-[44px] h-28 bg-slate-100 rounded-t-lg flex items-end overflow-hidden">
                          <div
                            className="w-full bg-indigo-700 rounded-t-lg transition-all"
                            style={{ height: `${heightPct}%` }}
                            title={`${entry.weekLabel}: ${entry.hoursStudied} hrs, ${entry.tasksCompleted} tasks`}
                          />
                        </div>
                        <span className="text-[11px] text-slate-600 truncate max-w-full">
                          {entry.weekLabel}
                        </span>
                      </div>
                    );
                  })}
                </div>

                {/* Recent log rows */}
                <div className="divide-y divide-slate-100">
                  {progressEntries.slice(0, 3).map((entry) => (
                    <div
                      key={entry.id}
                      className="py-2 flex items-center justify-between text-xs text-slate-700 gap-3"
                    >
                      <div className="min-w-0">
                        <span className="font-semibold text-slate-900">{entry.weekLabel}</span>
                        <span className="mx-1.5 text-slate-400">·</span>
                        <span className="font-mono tabular-nums">{entry.hoursStudied} hrs</span>
                        <span className="mx-1.5 text-slate-400">·</span>
                        <span className="font-mono tabular-nums">{entry.tasksCompleted} tasks</span>
                        {entry.notes && (
                          <span className="text-slate-500 ml-2 truncate">— {entry.notes}</span>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => void deleteProgressEntry(entry.id)}
                        className="text-slate-400 hover:text-red-600 shrink-0"
                        aria-label={`Delete ${entry.weekLabel}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* AI Mentor Suggestions & Quick Actions */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-950 mb-1">Mentor Suggestions</h2>
            <p className="text-xs text-slate-500 mb-4">
              Recommended next actions based on your saved profile and progress
            </p>
            <div className="divide-y divide-slate-100">
              {mentorSuggestions.slice(0, 4).map((s) => (
                <div key={s.title} className="py-3 flex items-center justify-between gap-3">
                  <p className="text-sm text-slate-700">{s.title}</p>
                  <button
                    type="button"
                    onClick={() => onNavigate(s.tab)}
                    className="px-3 py-1.5 text-xs font-semibold text-indigo-700 bg-indigo-50 rounded-lg hover:bg-indigo-100 transition-colors whitespace-nowrap shrink-0"
                  >
                    {s.action}
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>Saved careers: {recommendations.filter((r) => r.isSaved).length}</span>
            <span>Projects: {projects.length}</span>
          </div>
        </div>
      </div>

      {/* Upcoming Milestones & Quick Portfolio Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-slate-950">Upcoming Milestones</h2>
            <button
              type="button"
              onClick={() => onNavigate('roadmap')}
              className="text-xs font-semibold text-indigo-700 hover:underline"
            >
              Open Full Roadmap
            </button>
          </div>
          {pendingMilestones.length === 0 ? (
            <div className="py-6 text-center text-sm text-slate-500">
              {activeRoadmap
                ? 'All milestones in your active roadmap are completed!'
                : 'No active roadmap yet. Generate a personalized AI career roadmap to track milestones.'}
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {pendingMilestones.slice(0, 5).map((m) => (
                <div key={m.id} className="py-3 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-medium text-slate-900">{m.title}</p>
                    <p className="text-xs text-slate-500">
                      {m.phase} · {m.dueWeek}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onNavigate('roadmap')}
                    className="text-xs font-medium text-slate-600 hover:text-slate-950 whitespace-nowrap shrink-0"
                  >
                    View
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-slate-950">Portfolio & Learning Snapshot</h2>
          </div>
          <div className="space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <FolderGit2 className="w-5 h-5 text-indigo-700" />
                <div>
                  <p className="text-sm font-semibold text-slate-900">Portfolio Projects</p>
                  <p className="text-xs text-slate-500">
                    {completedProjectsCount} completed · {projects.length} total
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('projects')}
                className="text-xs font-semibold text-indigo-700 hover:underline"
              >
                Open
              </button>
            </div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <BookOpen className="w-5 h-5 text-blue-600" />
                <div>
                  <p className="text-sm font-semibold text-slate-900">Tracked Courses & Docs</p>
                  <p className="text-xs text-slate-500">
                    {completedResourcesCount} completed · {totalResourcesCount} saved
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('learn')}
                className="text-xs font-semibold text-indigo-700 hover:underline"
              >
                Explore
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
