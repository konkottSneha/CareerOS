import React, { useMemo, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { useCareerData } from '../context/CareerDataContext';
import { CAREER_CATALOG } from '../data/careers';
import type { ProficiencyLevel } from '../types/career';

const PROFICIENCY_PERCENT: Record<ProficiencyLevel, number> = {
  Beginner: 25,
  Intermediate: 55,
  Advanced: 80,
  Expert: 100,
};

export function SkillTrackerView() {
  const { profile, skills, roadmaps, addSkill, updateSkill, deleteSkill } = useCareerData();

  const [name, setName] = useState('');
  const [category, setCategory] = useState('Programming');
  const [proficiency, setProficiency] = useState<ProficiencyLevel>('Beginner');
  const [hoursLogged, setHoursLogged] = useState(5);
  const [targetHours, setTargetHours] = useState(40);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const activeRoadmap = roadmaps[0];

  // Determine expected skills from active roadmap or target career catalog
  const expectedSkills = useMemo(() => {
    if (activeRoadmap) {
      return Array.from(
        new Set([
          ...activeRoadmap.technicalSkills,
          ...activeRoadmap.programmingLanguages,
          ...activeRoadmap.toolsAndTechnologies,
        ])
      );
    }
    const targetName = (profile?.targetCareer || '').toLowerCase();
    const matchedCareer =
      CAREER_CATALOG.find(
        (c) =>
          c.title.toLowerCase().includes(targetName) ||
          targetName.includes(c.category.toLowerCase())
      ) || CAREER_CATALOG[0];
    return [...matchedCareer.requiredSkills, ...matchedCareer.toolsAndTechnologies.slice(0, 4)];
  }, [activeRoadmap, profile?.targetCareer]);

  const missingSkills = useMemo(() => {
    const ownedLower = skills.map((s) => s.name.toLowerCase());
    return expectedSkills.filter(
      (req) =>
        !ownedLower.some(
          (owned) => owned.includes(req.toLowerCase()) || req.toLowerCase().includes(owned)
        )
    );
  }, [expectedSkills, skills]);

  const handleAddSkill = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!name.trim()) {
      setError('Enter a skill name.');
      return;
    }
    setSubmitting(true);
    try {
      await addSkill({
        name: name.trim(),
        category,
        proficiency,
        hoursLogged: Number(hoursLogged) || 0,
        targetHours: Math.max(1, Number(targetHours) || 40),
      });
      setName('');
      setHoursLogged(5);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to add skill.');
    } finally {
      setSubmitting(false);
    }
  };

  const quickAddSkill = async (skillName: string) => {
    await addSkill({
      name: skillName,
      category: 'Career Requirement',
      proficiency: 'Beginner',
      hoursLogged: 0,
      targetHours: 30,
    });
  };

  const totalHours = skills.reduce((sum, s) => sum + (s.hoursLogged || 0), 0);

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-950">Skill Tracker & Gap Analysis</h1>
          <p className="text-sm text-slate-600 mt-0.5">
            Track proficiency levels, log study hours, and close gaps for{' '}
            <span className="font-semibold text-slate-900">
              {activeRoadmap?.targetCareer || profile?.targetCareer || 'your target career'}
            </span>
            .
          </p>
        </div>
        <div className="text-sm font-mono tabular-nums text-slate-700">
          {skills.length} skills · {totalHours} hrs logged
        </div>
      </div>

      {/* Add Skill Form */}
      <form
        onSubmit={handleAddSkill}
        className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4"
      >
        <h2 className="text-base font-bold text-slate-950">Add a New Skill</h2>
        {error && <p className="text-xs text-red-600">{error}</p>}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Skill Name</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., TypeScript, SQL"
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-600"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white"
            >
              <option value="Programming">Programming</option>
              <option value="Frameworks & Web">Frameworks & Web</option>
              <option value="Data & AI">Data & AI</option>
              <option value="Cloud & DevOps">Cloud & DevOps</option>
              <option value="Core CS">Core CS</option>
              <option value="Soft Skills & Design">Soft Skills & Design</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Proficiency</label>
            <select
              value={proficiency}
              onChange={(e) => setProficiency(e.target.value as ProficiencyLevel)}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white"
            >
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
              <option value="Expert">Expert</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Hours Logged</label>
            <input
              type="number"
              min={0}
              max={10000}
              value={hoursLogged}
              onChange={(e) => setHoursLogged(Number(e.target.value))}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl tabular-nums"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Target Hours</label>
            <input
              type="number"
              min={1}
              max={10000}
              value={targetHours}
              onChange={(e) => setTargetHours(Number(e.target.value))}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl tabular-nums"
            />
          </div>
        </div>
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-indigo-700 text-white text-xs font-semibold rounded-xl hover:bg-indigo-800 transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>{submitting ? 'Adding...' : 'Add Skill'}</span>
          </button>
        </div>
      </form>

      {/* Skills Overview & Gap Identifier */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-2xl p-6">
          <h2 className="text-base font-bold text-slate-950 mb-4">Visual Skills Overview</h2>
          {skills.length === 0 ? (
            <p className="text-sm text-slate-500 py-8 text-center">
              No skills added yet. Add your first skill above or select from the recommended skills
              on the right.
            </p>
          ) : (
            <div className="space-y-4">
              {skills.map((skill) => {
                const hourPct = Math.min(
                  100,
                  Math.round((skill.hoursLogged / Math.max(1, skill.targetHours)) * 100)
                );
                const levelPct = PROFICIENCY_PERCENT[skill.proficiency];
                return (
                  <div
                    key={skill.id}
                    className="p-4 border border-slate-200 rounded-xl space-y-3"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div>
                        <h3 className="text-sm font-bold text-slate-950">{skill.name}</h3>
                        <p className="text-xs text-slate-500">
                          {skill.category} ·{' '}
                          <span className="font-mono tabular-nums">
                            {skill.hoursLogged}/{skill.targetHours} hrs ({hourPct}%)
                          </span>
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        <select
                          value={skill.proficiency}
                          onChange={(e) =>
                            void updateSkill(skill.id, {
                              proficiency: e.target.value as ProficiencyLevel,
                            })
                          }
                          className="px-2.5 py-1.5 text-xs font-medium border border-slate-200 rounded-lg bg-white"
                        >
                          <option value="Beginner">Beginner</option>
                          <option value="Intermediate">Intermediate</option>
                          <option value="Advanced">Advanced</option>
                          <option value="Expert">Expert</option>
                        </select>

                        <button
                          type="button"
                          onClick={() =>
                            void updateSkill(skill.id, {
                              hoursLogged: skill.hoursLogged + 2,
                            })
                          }
                          className="px-2.5 py-1.5 text-xs font-semibold bg-slate-100 text-slate-800 rounded-lg hover:bg-slate-200 font-mono tabular-nums"
                        >
                          +2h
                        </button>

                        <button
                          type="button"
                          onClick={() => void deleteSkill(skill.id)}
                          className="p-1.5 text-slate-400 hover:text-red-600"
                          aria-label={`Delete ${skill.name}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-indigo-700 rounded-full transition-all"
                          style={{ width: `${Math.max(hourPct, levelPct)}%` }}
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Skill Gap & Recommended Next Skills */}
        <div className="lg:col-span-4 bg-white border border-slate-200 rounded-2xl p-6">
          <h2 className="text-base font-bold text-slate-950 mb-1">Identified Skill Gaps</h2>
          <p className="text-xs text-slate-500 mb-4">
            Recommended next skills based on your target career and roadmap
          </p>
          {missingSkills.length === 0 ? (
            <p className="text-sm text-emerald-700 font-medium py-4">
              Great alignment — you are already tracking all core skills for your target career!
            </p>
          ) : (
            <div className="divide-y divide-slate-100">
              {missingSkills.slice(0, 8).map((req) => (
                <div key={req} className="py-3 flex items-center justify-between gap-2">
                  <span className="text-sm text-slate-800">{req}</span>
                  <button
                    type="button"
                    onClick={() => void quickAddSkill(req)}
                    className="px-2.5 py-1 text-xs font-semibold text-indigo-700 bg-indigo-50 rounded-lg hover:bg-indigo-100 whitespace-nowrap shrink-0"
                  >
                    + Track
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
