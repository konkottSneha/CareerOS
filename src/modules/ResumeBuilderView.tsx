import React, { useEffect, useState } from 'react';
import { jsPDF } from 'jspdf';
import {
  AlertCircle,
  Download,
  Loader2,
  RefreshCw,
  Save,
  Sparkles,
} from 'lucide-react';
import { useCareerData } from '../context/CareerDataContext';
import { callServerApi } from '../lib/api';

interface ResumeEnhanceAI {
  improvedObjective: string;
  improvedProjectsSummary: string;
  missingInformation: string[];
  improvementSuggestions: string[];
}

export function ResumeBuilderView() {
  const { profile, skills, projects, achievements, resumes, saveResume } = useCareerData();

  const existingResume = resumes[0];
  const [title, setTitle] = useState(existingResume?.title || 'Primary Student Resume');
  const [fullName, setFullName] = useState(existingResume?.fullName || profile?.fullName || '');
  const [email, setEmail] = useState(existingResume?.email || profile?.email || '');
  const [phone, setPhone] = useState(existingResume?.phone || '');
  const [location, setLocation] = useState(existingResume?.location || '');
  const [portfolioUrl, setPortfolioUrl] = useState(
    existingResume?.portfolioUrl || profile?.githubUrl || ''
  );
  const [careerObjective, setCareerObjective] = useState(existingResume?.careerObjective || '');
  const [educationSummary, setEducationSummary] = useState(
    existingResume?.educationSummary ||
      (profile
        ? `${profile.educationLevel} in ${profile.courseBranch || 'General Studies'}\n${profile.institutionName || 'Institution'} (${profile.currentYear || 'Current'})`
        : '')
  );
  const [technicalSkills, setTechnicalSkills] = useState(
    existingResume?.technicalSkills || skills.map((s) => s.name).join(', ')
  );
  const [projectsSummary, setProjectsSummary] = useState(
    existingResume?.projectsSummary ||
      projects
        .slice(0, 3)
        .map((p) => `${p.title} (${p.technologies.join(', ')}): ${p.description}`)
        .join('\n\n')
  );
  const [internshipsSummary, setInternshipsSummary] = useState(
    existingResume?.internshipsSummary || ''
  );
  const [certificationsSummary, setCertificationsSummary] = useState(
    existingResume?.certificationsSummary ||
      achievements
        .filter((a) => a.category === 'Certification')
        .map((a) => `${a.title} — ${a.earnedAtLabel}`)
        .join('\n')
  );
  const [achievementsSummary, setAchievementsSummary] = useState(
    existingResume?.achievementsSummary || ''
  );

  const [aiAnalysis, setAiAnalysis] = useState<ResumeEnhanceAI | null>(null);
  const [saving, setSaving] = useState(false);
  const [enhancing, setEnhancing] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (existingResume) {
      setTitle(existingResume.title);
      setFullName(existingResume.fullName);
      setEmail(existingResume.email);
      setPhone(existingResume.phone || '');
      setLocation(existingResume.location || '');
      setPortfolioUrl(existingResume.portfolioUrl || '');
      setCareerObjective(existingResume.careerObjective);
      setEducationSummary(existingResume.educationSummary);
      setTechnicalSkills(existingResume.technicalSkills);
      setProjectsSummary(existingResume.projectsSummary);
      setInternshipsSummary(existingResume.internshipsSummary);
      setCertificationsSummary(existingResume.certificationsSummary);
      setAchievementsSummary(existingResume.achievementsSummary);
    }
  }, [existingResume]);

  const handleSyncFromWorkspace = () => {
    if (profile) {
      if (!fullName) setFullName(profile.fullName);
      if (!email) setEmail(profile.email);
      setEducationSummary(
        `${profile.educationLevel}${profile.courseBranch ? ` — ${profile.courseBranch}` : ''}\n${profile.institutionName || ''} ${profile.currentYear ? `(${profile.currentYear})` : ''}`.trim()
      );
      if (profile.githubUrl && !portfolioUrl) setPortfolioUrl(profile.githubUrl);
    }
    if (skills.length > 0) {
      setTechnicalSkills(skills.map((s) => `${s.name} (${s.proficiency})`).join(', '));
    }
    if (projects.length > 0) {
      setProjectsSummary(
        projects
          .slice(0, 4)
          .map((p) => `• ${p.title} [${p.technologies.join(', ')}]: ${p.description}`)
          .join('\n\n')
      );
    }
    setStatusMsg('Synced profile, skills, and projects into your resume draft.');
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setStatusMsg('');
    if (!fullName.trim() || !email.trim()) {
      setError('Full name and email are required on your resume.');
      return;
    }
    setSaving(true);
    try {
      await saveResume(
        {
          title,
          fullName,
          email,
          phone,
          location,
          portfolioUrl,
          careerObjective,
          educationSummary,
          technicalSkills,
          projectsSummary,
          internshipsSummary,
          certificationsSummary,
          achievementsSummary,
          aiFeedback: aiAnalysis
            ? [...aiAnalysis.missingInformation, ...aiAnalysis.improvementSuggestions].join('\n')
            : existingResume?.aiFeedback || '',
        },
        existingResume?.id
      );
      setStatusMsg('Resume saved to your account.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save resume.');
    } finally {
      setSaving(false);
    }
  };

  const handleEnhanceWithAI = async () => {
    setError('');
    setStatusMsg('');
    setEnhancing(true);
    try {
      const result = await callServerApi<ResumeEnhanceAI>('/api/ai/resume-enhance', {
        targetCareer: profile?.targetCareer || 'Entry-Level Role',
        careerObjective,
        educationSummary,
        technicalSkills,
        projectsSummary,
        internshipsSummary,
        certificationsSummary,
        achievementsSummary,
      });
      setAiAnalysis(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to enhance resume with Gemini AI.');
    } finally {
      setEnhancing(false);
    }
  };

  const handleDownloadPdf = () => {
    const doc = new jsPDF({ unit: 'pt', format: 'a4' });
    const pageWidth = doc.internal.pageSize.getWidth();
    const margin = 44;
    const maxWidth = pageWidth - margin * 2;
    let y = 52;

    const addWrappedSection = (heading: string, content: string) => {
      if (!content.trim()) return;
      if (y > 740) {
        doc.addPage();
        y = 52;
      }
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(11);
      doc.setTextColor(15, 23, 42);
      doc.text(heading.toUpperCase(), margin, y);
      y += 5;
      doc.setDrawColor(203, 213, 225);
      doc.line(margin, y, pageWidth - margin, y);
      y += 15;

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);
      doc.setTextColor(51, 65, 85);
      const lines = doc.splitTextToSize(content.trim(), maxWidth) as string[];
      for (const line of lines) {
        if (y > 780) {
          doc.addPage();
          y = 52;
        }
        doc.text(line, margin, y);
        y += 14;
      }
      y += 10;
    };

    // Header
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(20);
    doc.setTextColor(15, 23, 42);
    doc.text(fullName || 'Student Resume', margin, y);
    y += 18;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(71, 85, 105);
    const contactLine = [email, phone, location, portfolioUrl].filter(Boolean).join('  |  ');
    const contactLines = doc.splitTextToSize(contactLine, maxWidth) as string[];
    for (const line of contactLines) {
      doc.text(line, margin, y);
      y += 13;
    }
    y += 12;

    addWrappedSection('Career Objective', careerObjective);
    addWrappedSection('Education', educationSummary);
    addWrappedSection('Technical Skills', technicalSkills);
    addWrappedSection('Projects', projectsSummary);
    addWrappedSection('Internships & Experience', internshipsSummary);
    addWrappedSection('Certifications', certificationsSummary);
    addWrappedSection('Achievements', achievementsSummary);

    const safeFileName = (fullName || 'careeros-resume')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-');
    doc.save(`${safeFileName}-resume.pdf`);
  };

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-950">AI Resume Builder</h1>
          <p className="text-sm text-slate-600 mt-0.5">
            Draft your student resume, improve descriptions with Gemini AI, and export a clean PDF.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleSyncFromWorkspace}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-slate-200 text-xs font-semibold rounded-xl hover:bg-slate-50"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Import Profile & Projects</span>
          </button>

          <button
            type="button"
            disabled={enhancing}
            onClick={() => void handleEnhanceWithAI()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-indigo-700 text-white text-xs font-semibold rounded-xl hover:bg-indigo-800 disabled:opacity-60"
          >
            {enhancing ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Sparkles className="w-3.5 h-3.5" />
            )}
            <span>{enhancing ? 'Reviewing...' : 'Review & Improve with AI'}</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadPdf}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-slate-900 text-white text-xs font-semibold rounded-xl hover:bg-slate-800"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download PDF</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 flex items-center gap-2 text-xs text-red-800">
          <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
          <span>{error}</span>
        </div>
      )}
      {statusMsg && <p className="text-xs font-semibold text-emerald-700">{statusMsg}</p>}

      {/* AI Review Suggestions */}
      {aiAnalysis && (
        <div className="bg-indigo-50/60 border border-indigo-200 rounded-2xl p-6 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-950">Gemini AI Resume Review</h2>
            <button
              type="button"
              onClick={() => setAiAnalysis(null)}
              className="text-xs text-slate-500 hover:text-slate-900"
            >
              Dismiss
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="bg-white border border-indigo-100 rounded-xl p-4 space-y-2">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold text-slate-900">Suggested Career Objective</h3>
                <button
                  type="button"
                  onClick={() => setCareerObjective(aiAnalysis.improvedObjective)}
                  className="text-xs font-semibold text-indigo-700 hover:underline"
                >
                  Apply to Resume
                </button>
              </div>
              <p className="text-xs text-slate-700 leading-relaxed">
                {aiAnalysis.improvedObjective}
              </p>
            </div>

            <div className="bg-white border border-indigo-100 rounded-xl p-4 space-y-2">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold text-slate-900">Improved Project Descriptions</h3>
                <button
                  type="button"
                  onClick={() => setProjectsSummary(aiAnalysis.improvedProjectsSummary)}
                  className="text-xs font-semibold text-indigo-700 hover:underline"
                >
                  Apply to Resume
                </button>
              </div>
              <p className="text-xs text-slate-700 leading-relaxed whitespace-pre-line">
                {aiAnalysis.improvedProjectsSummary}
              </p>
            </div>

            <div className="bg-white border border-indigo-100 rounded-xl p-4">
              <h3 className="text-xs font-bold text-slate-900 mb-2">Missing Information</h3>
              <ul className="space-y-1 text-xs text-slate-700">
                {aiAnalysis.missingInformation.map((item) => (
                  <li key={item}>• {item}</li>
                ))}
              </ul>
            </div>

            <div className="bg-white border border-indigo-100 rounded-xl p-4">
              <h3 className="text-xs font-bold text-slate-900 mb-2">Improvement Suggestions</h3>
              <ul className="space-y-1 text-xs text-slate-700">
                {aiAnalysis.improvementSuggestions.map((item) => (
                  <li key={item}>• {item}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* Editor + Live Preview */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <form
          onSubmit={handleSave}
          className="xl:col-span-6 bg-white border border-slate-200 rounded-2xl p-6 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-950">Resume Content Editor</h2>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-indigo-700 text-white text-xs font-semibold rounded-lg hover:bg-indigo-800"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{saving ? 'Saving...' : 'Save Draft'}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Full Name</label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Phone</label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+1 (555) 000-0000"
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                City / Location
              </label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Bengaluru, IN"
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-700 mb-1">
                GitHub / Portfolio / LinkedIn URL
              </label>
              <input
                type="text"
                value={portfolioUrl}
                onChange={(e) => setPortfolioUrl(e.target.value)}
                placeholder="https://github.com/username"
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl"
              />
            </div>
          </div>

          {[
            { label: 'Career Objective', val: careerObjective, set: setCareerObjective, rows: 3 },
            { label: 'Education', val: educationSummary, set: setEducationSummary, rows: 3 },
            { label: 'Technical Skills', val: technicalSkills, set: setTechnicalSkills, rows: 2 },
            { label: 'Projects', val: projectsSummary, set: setProjectsSummary, rows: 4 },
            {
              label: 'Internships & Experience',
              val: internshipsSummary,
              set: setInternshipsSummary,
              rows: 3,
            },
            {
              label: 'Certifications',
              val: certificationsSummary,
              set: setCertificationsSummary,
              rows: 2,
            },
            {
              label: 'Achievements & Leadership',
              val: achievementsSummary,
              set: setAchievementsSummary,
              rows: 2,
            },
          ].map((field) => (
            <div key={field.label}>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                {field.label}
              </label>
              <textarea
                rows={field.rows}
                value={field.val}
                onChange={(e) => field.set(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl leading-relaxed"
              />
            </div>
          ))}
        </form>

        {/* Live Document Preview */}
        <div className="xl:col-span-6 bg-white border border-slate-200 rounded-2xl p-8 space-y-5">
          <div className="pb-4 border-b border-slate-200">
            <h2 className="text-2xl font-bold text-slate-950">{fullName || 'Your Name'}</h2>
            <p className="text-xs text-slate-600 mt-1">
              {[email, phone, location, portfolioUrl].filter(Boolean).join(' · ')}
            </p>
          </div>

          {[
            { title: 'Career Objective', body: careerObjective },
            { title: 'Education', body: educationSummary },
            { title: 'Technical Skills', body: technicalSkills },
            { title: 'Projects', body: projectsSummary },
            { title: 'Internships & Experience', body: internshipsSummary },
            { title: 'Certifications', body: certificationsSummary },
            { title: 'Achievements', body: achievementsSummary },
          ].map(
            (sec) =>
              sec.body.trim() && (
                <div key={sec.title}>
                  <h3 className="text-xs font-bold tracking-wider uppercase text-slate-900 border-b border-slate-200 pb-1 mb-2">
                    {sec.title}
                  </h3>
                  <p className="text-xs text-slate-700 whitespace-pre-line leading-relaxed">
                    {sec.body}
                  </p>
                </div>
              )
          )}
        </div>
      </div>
    </div>
  );
}
