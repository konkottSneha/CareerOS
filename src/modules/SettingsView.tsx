import React, { useEffect, useState } from 'react';
import { CheckCircle2, KeyRound, LogOut, Save } from 'lucide-react';
import { useCareerData } from '../context/CareerDataContext';
import { CAREER_CATEGORIES } from '../data/careers';
import type { EducationLevel } from '../types/career';

export function SettingsView() {
  const { user, profile, saveProfile, requestPasswordReset, logout } = useCareerData();

  const [fullName, setFullName] = useState(profile?.fullName || '');
  const [educationLevel, setEducationLevel] = useState<EducationLevel>(
    profile?.educationLevel || 'Undergraduate'
  );
  const [institutionName, setInstitutionName] = useState(profile?.institutionName || '');
  const [courseBranch, setCourseBranch] = useState(profile?.courseBranch || '');
  const [currentYear, setCurrentYear] = useState(profile?.currentYear || '');
  const [targetCareer, setTargetCareer] = useState(profile?.targetCareer || '');
  const [weeklyHoursAvailable, setWeeklyHoursAvailable] = useState(
    profile?.weeklyHoursAvailable ?? 8
  );
  const [careerInterests, setCareerInterests] = useState<string[]>(
    profile?.careerInterests || []
  );
  const [bio, setBio] = useState(profile?.bio || '');
  const [githubUrl, setGithubUrl] = useState(profile?.githubUrl || '');
  const [linkedinUrl, setLinkedinUrl] = useState(profile?.linkedinUrl || '');

  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState('');
  const [resetSent, setResetSent] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (profile) {
      setFullName(profile.fullName);
      setEducationLevel(profile.educationLevel);
      setInstitutionName(profile.institutionName);
      setCourseBranch(profile.courseBranch);
      setCurrentYear(profile.currentYear);
      setTargetCareer(profile.targetCareer);
      setWeeklyHoursAvailable(profile.weeklyHoursAvailable);
      setCareerInterests(profile.careerInterests || []);
      setBio(profile.bio || '');
      setGithubUrl(profile.githubUrl || '');
      setLinkedinUrl(profile.linkedinUrl || '');
    }
  }, [profile]);

  const toggleInterest = (cat: string) => {
    setCareerInterests((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat].slice(0, 12)
    );
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSavedNotice('');
    if (!fullName.trim()) {
      setError('Full name cannot be empty.');
      return;
    }
    setSaving(true);
    try {
      await saveProfile({
        fullName,
        educationLevel,
        institutionName,
        courseBranch,
        currentYear,
        targetCareer,
        weeklyHoursAvailable,
        careerInterests,
        bio,
        githubUrl,
        linkedinUrl,
      });
      setSavedNotice('Profile settings saved.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save profile.');
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordReset = async () => {
    if (!user?.email) return;
    setError('');
    try {
      await requestPasswordReset(user.email);
      setResetSent(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send password reset email.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-950">Profile & Account Settings</h1>
          <p className="text-sm text-slate-600 mt-0.5">
            Keep your academic details and career interests updated for accurate AI guidance.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void logout()}
          className="inline-flex items-center gap-1.5 px-4 py-2 border border-slate-200 text-xs font-semibold text-slate-800 rounded-xl hover:bg-slate-50 self-start"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Sign Out</span>
        </button>
      </div>

      <form
        onSubmit={handleSave}
        className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5"
      >
        {error && <p className="text-xs text-red-600">{error}</p>}
        {savedNotice && (
          <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center gap-2 text-xs text-emerald-800">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>{savedNotice}</span>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Full Name</label>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Email</label>
            <input
              type="email"
              disabled
              value={profile?.email || user?.email || ''}
              className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl bg-slate-50 text-slate-500"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Education Level
            </label>
            <select
              value={educationLevel}
              onChange={(e) => setEducationLevel(e.target.value as EducationLevel)}
              className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl bg-white"
            >
              <option value="High School">High School</option>
              <option value="Diploma">Diploma</option>
              <option value="Undergraduate">Undergraduate</option>
              <option value="Postgraduate">Postgraduate</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              College or School Name
            </label>
            <input
              type="text"
              value={institutionName}
              onChange={(e) => setInstitutionName(e.target.value)}
              placeholder="Your university or high school"
              className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Course or Branch
            </label>
            <input
              type="text"
              value={courseBranch}
              onChange={(e) => setCourseBranch(e.target.value)}
              placeholder="e.g., B.Tech Computer Science"
              className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Current Year of Study
            </label>
            <input
              type="text"
              value={currentYear}
              onChange={(e) => setCurrentYear(e.target.value)}
              placeholder="e.g., 3rd Year"
              className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Target Career Goal
            </label>
            <input
              type="text"
              value={targetCareer}
              onChange={(e) => setTargetCareer(e.target.value)}
              placeholder="e.g., Software Engineer"
              className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Weekly Study Hours Available
            </label>
            <input
              type="number"
              min={1}
              max={80}
              value={weeklyHoursAvailable}
              onChange={(e) => setWeeklyHoursAvailable(Number(e.target.value) || 8)}
              className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl tabular-nums"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">GitHub URL</label>
            <input
              type="url"
              value={githubUrl}
              onChange={(e) => setGithubUrl(e.target.value)}
              placeholder="https://github.com/username"
              className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">LinkedIn URL</label>
            <input
              type="url"
              value={linkedinUrl}
              onChange={(e) => setLinkedinUrl(e.target.value)}
              placeholder="https://linkedin.com/in/username"
              className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Short Bio</label>
          <textarea
            rows={2}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="Brief note about your learning goals..."
            className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-2">
            Career Interests
          </label>
          <div className="flex flex-wrap gap-1.5">
            {CAREER_CATEGORIES.map((cat) => {
              const active = careerInterests.includes(cat);
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => toggleInterest(cat)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors ${
                    active
                      ? 'bg-indigo-700 text-white border-indigo-700'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-indigo-700 text-white text-sm font-semibold rounded-xl hover:bg-indigo-800"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Saving...' : 'Save Profile'}</span>
          </button>
        </div>
      </form>

      {/* Password Management */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-slate-950">Password & Security</h2>
          <p className="text-xs text-slate-600 mt-0.5">
            {resetSent
              ? `Password reset instructions sent to ${user?.email}.`
              : 'Send a password reset link to your registered email address.'}
          </p>
        </div>
        <button
          type="button"
          onClick={() => void handlePasswordReset()}
          className="inline-flex items-center gap-1.5 px-4 py-2 border border-slate-200 text-xs font-semibold rounded-xl hover:bg-slate-50 self-start"
        >
          <KeyRound className="w-3.5 h-3.5" />
          <span>Send Password Reset Email</span>
        </button>
      </div>
    </div>
  );
}
