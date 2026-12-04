import React, { useState } from 'react';
import { Award, CheckCircle2, Flame, Plus, Trash2 } from 'lucide-react';
import { useCareerData } from '../context/CareerDataContext';
import type { AchievementCategory } from '../types/career';

export function AchievementsView() {
  const {
    skills,
    projects,
    roadmaps,
    progressEntries,
    achievements,
    addAchievement,
    deleteAchievement,
  } = useCareerData();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<AchievementCategory>('Certification');
  const [earnedAtLabel, setEarnedAtLabel] = useState(new Date().toISOString().slice(0, 10));
  const [submitting, setSubmitting] = useState(false);

  const activeRoadmap = roadmaps[0];
  const completedMilestones =
    activeRoadmap?.milestones.filter((m) => m.completed) ?? [];
  const completedProjects = projects.filter((p) => p.status === 'Completed');
  const weeklyStreak = progressEntries.length;

  // Automatic computed badge status based on real student data
  const systemBadges = [
    {
      code: 'FIRST_SKILL',
      title: 'Skill Builder',
      criteria: 'Track 3 or more technical skills',
      unlocked: skills.length >= 3,
    },
    {
      code: 'FIRST_PROJECT',
      title: 'Portfolio Shipper',
      criteria: 'Mark 1 project as Completed',
      unlocked: completedProjects.length >= 1,
    },
    {
      code: 'ROADMAP_STARTED',
      title: 'Pathfinder',
      criteria: 'Complete 3 roadmap milestones',
      unlocked: completedMilestones.length >= 3,
    },
    {
      code: 'WEEKLY_STREAK',
      title: 'Consistent Learner',
      criteria: 'Log 3 or more study weeks',
      unlocked: weeklyStreak >= 3,
    },
  ];

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) return;
    setSubmitting(true);
    try {
      await addAchievement({
        title: title.trim(),
        description: description.trim(),
        category,
        badgeCode: category.toUpperCase(),
        earnedAtLabel: earnedAtLabel.trim() || 'Recorded',
      });
      setTitle('');
      setDescription('');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-950">Achievements & Progress</h1>
          <p className="text-sm text-slate-600 mt-0.5">
            Track completed milestones, projects, certifications, skills, and your weekly study
            streak.
          </p>
        </div>
        <div className="flex items-center gap-2 px-3.5 py-2 bg-slate-900 text-white rounded-xl text-xs font-semibold">
          <Flame className="w-4 h-4 text-amber-400" />
          <span className="font-mono tabular-nums">{weeklyStreak} Week Study Logs</span>
        </div>
      </div>

      {/* Quantitative Summary */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <p className="text-xs text-slate-500">Milestones Completed</p>
          <p className="text-2xl font-bold text-slate-950 font-mono tabular-nums mt-1">
            {completedMilestones.length}
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <p className="text-xs text-slate-500">Projects Completed</p>
          <p className="text-2xl font-bold text-slate-950 font-mono tabular-nums mt-1">
            {completedProjects.length}
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <p className="text-xs text-slate-500">Certifications & Records</p>
          <p className="text-2xl font-bold text-slate-950 font-mono tabular-nums mt-1">
            {achievements.length}
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <p className="text-xs text-slate-500">Skills Acquired</p>
          <p className="text-2xl font-bold text-slate-950 font-mono tabular-nums mt-1">
            {skills.length}
          </p>
        </div>
      </div>

      {/* Achievement Badges */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6">
        <h2 className="text-base font-bold text-slate-950 mb-4">CareerOS Achievement Badges</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {systemBadges.map((b) => (
            <div
              key={b.code}
              className={`p-4 rounded-xl border ${
                b.unlocked
                  ? 'border-indigo-200 bg-indigo-50/50'
                  : 'border-slate-200 bg-slate-50 opacity-75'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <Award
                  className={`w-5 h-5 ${b.unlocked ? 'text-indigo-700' : 'text-slate-400'}`}
                />
                <span className="text-[11px] font-semibold">
                  {b.unlocked ? 'Unlocked' : 'Locked'}
                </span>
              </div>
              <h3 className="text-sm font-bold text-slate-950">{b.title}</h3>
              <p className="text-xs text-slate-600 mt-1">{b.criteria}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Add Certification / Milestone Form */}
      <form
        onSubmit={handleAdd}
        className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4"
      >
        <h2 className="text-base font-bold text-slate-950">
          Record Certification or Achievement
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Title</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Google Cloud Digital Leader"
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as AchievementCategory)}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white"
            >
              <option value="Certification">Certification</option>
              <option value="Milestone">Milestone</option>
              <option value="Project">Project</option>
              <option value="Skill">Skill</option>
              <option value="Streak">Streak</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Date</label>
            <input
              type="text"
              value={earnedAtLabel}
              onChange={(e) => setEarnedAtLabel(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl font-mono tabular-nums"
            />
          </div>
          <div className="sm:col-span-3">
            <label className="block text-xs font-medium text-slate-700 mb-1">Description</label>
            <input
              type="text"
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Issued by / key accomplishment details"
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
            />
          </div>
        </div>
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-900 text-white text-xs font-semibold rounded-xl hover:bg-indigo-800"
          >
            <Plus className="w-4 h-4" />
            <span>{submitting ? 'Saving...' : 'Add Achievement'}</span>
          </button>
        </div>
      </form>

      {/* Chronological Progress Timeline */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6">
        <h2 className="text-base font-bold text-slate-950 mb-4">Student Progress Timeline</h2>
        {achievements.length === 0 &&
        completedMilestones.length === 0 &&
        completedProjects.length === 0 ? (
          <p className="text-sm text-slate-500 py-6 text-center">
            Your progress timeline will populate as you complete projects, check off roadmap
            milestones, and record certifications.
          </p>
        ) : (
          <div className="space-y-3 divide-y divide-slate-100">
            {achievements.map((a) => (
              <div key={a.id} className="pt-3 first:pt-0 flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-4 h-4 text-indigo-700 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      {a.title}
                      <span className="text-xs font-normal text-slate-500 ml-2">
                        · {a.category} · {a.earnedAtLabel}
                      </span>
                    </p>
                    <p className="text-xs text-slate-600 mt-0.5">{a.description}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => void deleteAchievement(a.id)}
                  className="text-slate-400 hover:text-red-600"
                  aria-label={`Delete ${a.title}`}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}

            {completedProjects.map((p) => (
              <div key={p.id} className="pt-3 flex items-start gap-3">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-semibold text-slate-900">
                    Completed Project: {p.title}
                  </p>
                  <p className="text-xs text-slate-600 mt-0.5">
                    {p.technologies.join(' · ') || 'Portfolio Build'}
                  </p>
                </div>
              </div>
            ))}

            {completedMilestones.map((m) => (
              <div key={m.id} className="pt-3 flex items-start gap-3">
                <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-semibold text-slate-900">
                    Roadmap Milestone: {m.title}
                  </p>
                  <p className="text-xs text-slate-600 mt-0.5">
                    {m.phase} · {m.dueWeek}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
