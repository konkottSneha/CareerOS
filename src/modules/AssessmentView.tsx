import React, { useState } from 'react';
import { AlertCircle, CheckCircle2, Loader2, RefreshCw } from 'lucide-react';
import { useCareerData } from '../context/CareerDataContext';
import { callServerApi } from '../lib/api';
import type { NavTab } from '../types/career';

interface AssessmentViewProps {
  onNavigate: (tab: NavTab) => void;
}

interface AssessmentAIResponse {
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
}

const QUESTIONS = [
  {
    key: 'interests',
    label: '1. Core Interests',
    prompt: 'Which topics or activities naturally hold your curiosity for hours?',
    placeholder: 'e.g., Building apps, understanding how algorithms work, visual design, solving business puzzles...',
  },
  {
    key: 'technicalPreference',
    label: '2. Technical Preferences',
    prompt: 'Do you prefer coding logic, working with data, hardware/circuits, or human-centered strategy?',
    placeholder: 'e.g., I enjoy writing backend logic and working with databases more than visual styling...',
  },
  {
    key: 'problemSolving',
    label: '3. Problem-Solving Approach',
    prompt: 'When faced with an unfamiliar challenge, how do you typically break it down?',
    placeholder: 'e.g., I like testing small hypotheses, reading documentation, or sketching diagrams first...',
  },
  {
    key: 'creativity',
    label: '4. Creativity & Building',
    prompt: 'What kind of things do you feel proudest creating or improving?',
    placeholder: 'e.g., Interactive tools, clean technical reports, hardware prototypes, helpful automations...',
  },
  {
    key: 'communication',
    label: '5. Communication & Teamwork',
    prompt: 'How comfortable are you presenting ideas, writing documentation, or leading group projects?',
    placeholder: 'e.g., Comfortable collaborating in small teams and explaining technical steps clearly...',
  },
  {
    key: 'analyticalThinking',
    label: '6. Analytical Thinking',
    prompt: 'How do you feel about math, statistics, debugging edge cases, or structured analysis?',
    placeholder: 'e.g., I enjoy logical debugging and structured problem solving, though I want to improve probability...',
  },
  {
    key: 'learningPreference',
    label: '7. Learning Preferences',
    prompt: 'How do you learn new subjects fastest?',
    placeholder: 'e.g., Building small projects immediately, structured video courses, or reading official guides...',
  },
  {
    key: 'careerExpectation',
    label: '8. Career Expectations',
    prompt: 'What matters most to you in your future work environment and next 2–3 years?',
    placeholder: 'e.g., Landing a solid software internship, working on impactful AI products, remote flexibility, or grad school...',
  },
];

export function AssessmentView({ onNavigate }: AssessmentViewProps) {
  const {
    profile,
    assessments,
    recommendations,
    saveAssessmentResult,
    saveCareerRecommendation,
    saveProfile,
  } = useCareerData();

  const latestAssessment = assessments[0];
  const [isRetaking, setIsRetaking] = useState(!latestAssessment);
  const [answers, setAnswers] = useState<Record<string, string>>(() => {
    if (latestAssessment?.answers) return { ...latestAssessment.answers };
    return {};
  });
  const [disclaimerAccepted, setDisclaimerAccepted] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const aiRecommendations = recommendations.filter((r) => r.source === 'ai_assessment');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const filledCount = QUESTIONS.filter((q) => (answers[q.key] || '').trim().length > 2).length;
    if (filledCount < 5) {
      setError('Please answer at least 5 assessment questions thoughtfully so Gemini can analyze your responses.');
      return;
    }
    if (!disclaimerAccepted) {
      setError('Please acknowledge the guidance disclaimer before submitting.');
      return;
    }

    setLoading(true);
    try {
      const result = await callServerApi<AssessmentAIResponse>('/api/ai/assessment', {
        profile: {
          fullName: profile?.fullName,
          educationLevel: profile?.educationLevel,
          courseBranch: profile?.courseBranch,
          currentYear: profile?.currentYear,
          careerInterests: profile?.careerInterests,
        },
        answers,
      });

      await saveAssessmentResult({
        answers,
        summaryNote: result.summaryNote,
        strengths: result.strengths,
        areasForImprovement: result.areasForImprovement,
        skillsToDevelop: result.skillsToDevelop,
        suggestedNextSteps: result.suggestedNextSteps,
        disclaimerAccepted: true,
      });

      for (const rec of result.recommendations.slice(0, 4)) {
        await saveCareerRecommendation({
          careerTitle: rec.careerTitle,
          category: rec.category,
          source: 'ai_assessment',
          matchScore: rec.matchScore,
          matchReason: rec.matchReason,
          requiredSkills: rec.requiredSkills,
          isSaved: true,
        });
      }

      if (result.recommendations[0] && !profile?.targetCareer) {
        await saveProfile({ targetCareer: result.recommendations[0].careerTitle });
      }

      setIsRetaking(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to complete AI assessment analysis.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-950">AI Career Assessment</h1>
          <p className="text-sm text-slate-600 mt-0.5">
            Reflect on your interests, strengths, and work preferences for Gemini-powered career
            recommendations.
          </p>
        </div>
        {latestAssessment && !isRetaking && (
          <button
            type="button"
            onClick={() => setIsRetaking(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-900 text-white text-xs font-semibold rounded-xl hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 self-start"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Retake Assessment</span>
          </button>
        )}
      </div>

      {/* Mandatory Non-Psychometric Disclaimer */}
      <div className="bg-blue-50/70 border border-blue-200 rounded-2xl p-4 text-xs text-slate-700 leading-relaxed">
        <span className="font-semibold text-slate-900">Guidance Note: </span>
        This assessment is an AI-assisted self-reflection and career exploration exercise. It is{' '}
        <span className="font-semibold">not</span> a scientifically validated psychometric or
        clinical diagnostic test. Use the suggestions alongside mentorship, academic advising, and
        hands-on experimentation.
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 flex items-start gap-2.5 text-sm text-red-800">
          <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {isRetaking || !latestAssessment ? (
        <form
          onSubmit={handleSubmit}
          className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-6"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {QUESTIONS.map((q) => (
              <div key={q.key} className="space-y-1.5">
                <label className="block text-sm font-semibold text-slate-900">{q.label}</label>
                <p className="text-xs text-slate-600">{q.prompt}</p>
                <textarea
                  rows={3}
                  value={answers[q.key] || ''}
                  onChange={(e) => setAnswers((prev) => ({ ...prev, [q.key]: e.target.value }))}
                  placeholder={q.placeholder}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-600"
                />
              </div>
            ))}
          </div>

          <label className="flex items-start gap-2.5 text-xs text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={disclaimerAccepted}
              onChange={(e) => setDisclaimerAccepted(e.target.checked)}
              className="mt-0.5 rounded border-slate-300 text-indigo-700"
            />
            <span>
              I understand this AI career assessment is for personal career exploration and is not a
              scientifically validated psychometric test.
            </span>
          </label>

          <div className="flex items-center justify-end gap-3 pt-2">
            {latestAssessment && (
              <button
                type="button"
                onClick={() => setIsRetaking(false)}
                className="px-4 py-2 text-xs font-medium text-slate-600 hover:text-slate-900"
              >
                Cancel
              </button>
            )}
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-indigo-700 text-white text-sm font-semibold rounded-xl hover:bg-indigo-800 transition-colors disabled:opacity-60"
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>{loading ? 'Analyzing with Gemini AI...' : 'Analyze My Responses'}</span>
            </button>
          </div>
        </form>
      ) : (
        <div className="space-y-6">
          {/* Summary */}
          {latestAssessment.summaryNote && (
            <div className="bg-slate-900 text-white rounded-2xl p-6">
              <p className="text-xs font-medium text-blue-300 mb-1">AI Assessment Synthesis</p>
              <p className="text-sm leading-relaxed text-slate-100">
                {latestAssessment.summaryNote}
              </p>
            </div>
          )}

          {/* Strengths & Areas for Improvement */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white border border-slate-200 rounded-2xl p-6">
              <h2 className="text-base font-bold text-slate-950 mb-3">Your Key Strengths</h2>
              <ul className="space-y-2 text-sm text-slate-700">
                {latestAssessment.strengths.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-6">
              <h2 className="text-base font-bold text-slate-950 mb-3">Areas for Improvement</h2>
              <ul className="space-y-2 text-sm text-slate-700">
                {latestAssessment.areasForImprovement.map((item) => (
                  <li key={item}>• {item}</li>
                ))}
              </ul>
            </div>
          </div>

          {/* Suitable Career Recommendations */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6">
            <h2 className="text-base font-bold text-slate-950 mb-1">
              Recommended Career Matches
            </h2>
            <p className="text-xs text-slate-500 mb-4">
              Saved automatically to your career recommendations
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {aiRecommendations.slice(0, 4).map((rec) => (
                <div
                  key={rec.id}
                  className="p-4 border border-slate-200 rounded-xl flex flex-col justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-sm font-bold text-slate-950">{rec.careerTitle}</h3>
                      {rec.matchScore !== undefined && (
                        <span className="text-xs font-mono tabular-nums font-semibold text-indigo-700">
                          {rec.matchScore}% fit
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">{rec.category}</p>
                    <p className="text-xs text-slate-700 mt-2 leading-relaxed">{rec.matchReason}</p>
                  </div>
                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
                    <span className="text-[11px] text-slate-500 truncate">
                      {(rec.requiredSkills || []).slice(0, 3).join(' · ')}
                    </span>
                    <button
                      type="button"
                      onClick={async () => {
                        await saveProfile({ targetCareer: rec.careerTitle });
                        onNavigate('roadmap');
                      }}
                      className="text-xs font-semibold text-indigo-700 hover:underline whitespace-nowrap shrink-0"
                    >
                      Build Roadmap
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Skills to Develop & Next Steps */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white border border-slate-200 rounded-2xl p-6">
              <h2 className="text-base font-bold text-slate-950 mb-3">Priority Skills to Develop</h2>
              <ul className="space-y-2 text-sm text-slate-700">
                {latestAssessment.skillsToDevelop.map((s) => (
                  <li key={s}>• {s}</li>
                ))}
              </ul>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-6">
              <h2 className="text-base font-bold text-slate-950 mb-3">
                Suggested Next Steps (Next 30 Days)
              </h2>
              <ol className="space-y-2 text-sm text-slate-700 list-decimal list-inside">
                {latestAssessment.suggestedNextSteps.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
