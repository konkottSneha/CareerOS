import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  BookmarkPlus,
  CheckCircle2,
  ExternalLink,
  Loader2,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { useCareerData } from '../context/CareerDataContext';
import { CURATED_LEARNING_CATALOG, LEARNING_CATEGORIES } from '../data/learningCatalog';
import { callServerApi } from '../lib/api';
import { isSafeHttpUrl } from '../lib/firebase';
import type { ResourceLevel, ResourceStatus, ResourceType } from '../types/career';

interface AISuggestedResource {
  title: string;
  category: string;
  level: string;
  resourceType: string;
  url: string;
  provider: string;
  reason: string;
}

export function LearnUpskillView() {
  const {
    profile,
    learningResources,
    addLearningResource,
    updateLearningResource,
    deleteLearningResource,
  } = useCareerData();

  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedLevel, setSelectedLevel] = useState<string>('All');
  const [selectedType, setSelectedType] = useState<string>('All');

  const [aiTopic, setAiTopic] = useState('React');
  const [aiLevel, setAiLevel] = useState<ResourceLevel>('Beginner');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState('');
  const [aiSuggestions, setAiSuggestions] = useState<AISuggestedResource[]>([]);

  const filteredCatalog = useMemo(() => {
    return CURATED_LEARNING_CATALOG.filter((item) => {
      const catOk = selectedCategory === 'All' || item.category === selectedCategory;
      const lvlOk = selectedLevel === 'All' || item.level === selectedLevel;
      const typeOk = selectedType === 'All' || item.resourceType === selectedType;
      return catOk && lvlOk && typeOk;
    });
  }, [selectedCategory, selectedLevel, selectedType]);

  const isTracked = (url: string) =>
    learningResources.find((r) => r.url.toLowerCase() === url.toLowerCase());

  const handleSaveResource = async (params: {
    title: string;
    category: string;
    level: ResourceLevel;
    resourceType: ResourceType;
    url: string;
    provider: string;
    isVerified: boolean;
    notes?: string;
  }) => {
    await addLearningResource({
      ...params,
      status: 'In Progress',
    });
  };

  const handleFetchAiResources = async (e: React.FormEvent) => {
    e.preventDefault();
    setAiError('');
    setAiLoading(true);
    try {
      const res = await callServerApi<{ resources: AISuggestedResource[] }>(
        '/api/ai/learn-recommendations',
        {
          topic: aiTopic,
          level: aiLevel,
          targetCareer: profile?.targetCareer || 'Software Engineering',
        }
      );
      setAiSuggestions(res.resources || []);
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'Unable to fetch AI recommendations.');
    } finally {
      setAiLoading(false);
    }
  };

  const completedCount = learningResources.filter((r) => r.status === 'Completed').length;

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-2xl p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-5">
          <div>
            <h1 className="text-xl font-bold text-slate-950">Learn & Upskill</h1>
            <p className="text-sm text-slate-600 mt-0.5">
              Free courses, official docs, YouTube series, and practice platforms across 12 core
              subjects.
            </p>
          </div>
          <div className="text-xs text-slate-600 font-mono tabular-nums">
            {completedCount} completed · {learningResources.length} tracked
          </div>
        </div>

        {/* Category Filter */}
        <div className="flex flex-wrap gap-1.5 mb-4">
          <button
            type="button"
            onClick={() => setSelectedCategory('All')}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors ${
              selectedCategory === 'All'
                ? 'bg-slate-900 text-white border-slate-900'
                : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
            }`}
          >
            All Subjects
          </button>
          {LEARNING_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors ${
                selectedCategory === cat
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Level & Type Filters */}
        <div className="flex flex-wrap items-center gap-4 pt-3 border-t border-slate-100 text-xs">
          <div className="flex items-center gap-1.5">
            <span className="text-slate-500 font-medium">Level:</span>
            {['All', 'Beginner', 'Intermediate', 'Advanced'].map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => setSelectedLevel(lvl)}
                className={`px-2.5 py-1 rounded-md font-medium ${
                  selectedLevel === lvl
                    ? 'bg-indigo-700 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {lvl}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5">
            <span className="text-slate-500 font-medium">Format:</span>
            {['All', 'Course', 'YouTube', 'Documentation', 'Practice'].map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setSelectedType(t)}
                className={`px-2.5 py-1 rounded-md font-medium ${
                  selectedType === t
                    ? 'bg-indigo-700 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Verified Curated Free Resources */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6">
        <div className="mb-4">
          <h2 className="text-base font-bold text-slate-950">Verified Free Learning Resources</h2>
          <p className="text-xs text-slate-500">
            Human-verified links to official documentation, university open courses, and practice
            sites
          </p>
        </div>

        {filteredCatalog.length === 0 ? (
          <p className="text-sm text-slate-500 py-6 text-center">
            No curated resources match the selected filters. Try selecting “All” for level or
            format.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredCatalog.map((item) => {
              const saved = isTracked(item.url);
              return (
                <div
                  key={item.id}
                  className="p-4 border border-slate-200 rounded-xl flex flex-col justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500 mb-1">
                      <span>
                        {item.category} · {item.level} · {item.resourceType}
                      </span>
                      <span className="font-semibold text-emerald-700">Verified Free Link</span>
                    </div>
                    <h3 className="text-sm font-bold text-slate-950">{item.title}</h3>
                    <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                      {item.description}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
                    <a
                      href={isSafeHttpUrl(item.url) ? item.url : '#'}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-700 hover:underline"
                    >
                      <span>Open {item.provider}</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>

                    {saved ? (
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>{saved.status}</span>
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() =>
                          void handleSaveResource({
                            title: item.title,
                            category: item.category,
                            level: item.level,
                            resourceType: item.resourceType,
                            url: item.url,
                            provider: item.provider,
                            isVerified: true,
                          })
                        }
                        className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium bg-slate-900 text-white rounded-lg hover:bg-slate-800"
                      >
                        <BookmarkPlus className="w-3.5 h-3.5" />
                        <span>Track</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* AI-Generated Recommendations Section (Explicitly Labeled) */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h2 className="text-base font-bold text-slate-950">
              AI-Generated Learning Recommendations
            </h2>
            <p className="text-xs text-slate-500">
              Suggestions generated by Gemini AI — clearly distinguished from verified links above;
              always verify external pages before enrolling.
            </p>
          </div>
          <form onSubmit={handleFetchAiResources} className="flex flex-wrap items-end gap-2.5">
            <select
              value={aiTopic}
              onChange={(e) => setAiTopic(e.target.value)}
              className="px-3 py-2 text-xs border border-slate-200 rounded-xl bg-white"
            >
              {LEARNING_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
            <select
              value={aiLevel}
              onChange={(e) => setAiLevel(e.target.value as ResourceLevel)}
              className="px-3 py-2 text-xs border border-slate-200 rounded-xl bg-white"
            >
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>
            <button
              type="submit"
              disabled={aiLoading}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-indigo-700 text-white text-xs font-semibold rounded-xl hover:bg-indigo-800 disabled:opacity-60"
            >
              {aiLoading ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Sparkles className="w-3.5 h-3.5" />
              )}
              <span>{aiLoading ? 'Searching...' : 'Suggest with AI'}</span>
            </button>
          </form>
        </div>

        {aiError && (
          <div className="p-3 rounded-xl bg-red-50 border border-red-200 flex items-center gap-2 text-xs text-red-800">
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
            <span>{aiError}</span>
          </div>
        )}

        {aiSuggestions.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
            {aiSuggestions.map((s, idx) => {
              const safeLevel: ResourceLevel =
                s.level === 'Intermediate' || s.level === 'Advanced' ? s.level : 'Beginner';
              const safeType: ResourceType =
                s.resourceType === 'YouTube' ||
                s.resourceType === 'Documentation' ||
                s.resourceType === 'Practice'
                  ? s.resourceType
                  : 'Course';
              const tracked = isTracked(s.url);

              return (
                <div
                  key={`${s.title}-${idx}`}
                  className="p-4 border border-purple-200 bg-purple-50/30 rounded-xl flex flex-col justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-[11px] mb-1">
                      <span className="text-slate-500">
                        {s.category} · {safeLevel} · {safeType}
                      </span>
                      <span className="font-semibold text-purple-800">AI-Generated Suggestion</span>
                    </div>
                    <h3 className="text-sm font-bold text-slate-950">{s.title}</h3>
                    <p className="text-xs text-slate-600 mt-1">{s.reason}</p>
                  </div>
                  <div className="pt-2 border-t border-purple-100 flex items-center justify-between gap-2">
                    <a
                      href={isSafeHttpUrl(s.url) ? s.url : '#'}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-700 hover:underline"
                    >
                      <span>Visit {s.provider || 'Resource'}</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                    {!tracked && isSafeHttpUrl(s.url) && (
                      <button
                        type="button"
                        onClick={() =>
                          void handleSaveResource({
                            title: s.title,
                            category: s.category || aiTopic,
                            level: safeLevel,
                            resourceType: safeType,
                            url: s.url,
                            provider: s.provider || 'AI Suggested',
                            isVerified: false,
                            notes: s.reason,
                          })
                        }
                        className="px-2.5 py-1 text-xs font-medium bg-slate-900 text-white rounded-lg hover:bg-slate-800"
                      >
                        Track
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* My Tracked Learning Progress */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6">
        <h2 className="text-base font-bold text-slate-950 mb-1">My Tracked Learning Resources</h2>
        <p className="text-xs text-slate-500 mb-4">
          Update completion status as you study
        </p>

        {learningResources.length === 0 ? (
          <p className="text-sm text-slate-500 py-4">
            Click “Track” on any resource above to monitor your learning progress here.
          </p>
        ) : (
          <div className="divide-y divide-slate-100">
            {learningResources.map((res) => (
              <div
                key={res.id}
                className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-900 truncate">{res.title}</p>
                  <p className="text-xs text-slate-500">
                    {res.category} · {res.level} · {res.resourceType} ·{' '}
                    <span className={res.isVerified ? 'text-emerald-700' : 'text-purple-700'}>
                      {res.isVerified ? 'Verified Link' : 'AI Suggested'}
                    </span>
                  </p>
                </div>

                <div className="flex items-center gap-2.5 shrink-0">
                  <select
                    value={res.status}
                    onChange={(e) =>
                      void updateLearningResource(res.id, {
                        status: e.target.value as ResourceStatus,
                      })
                    }
                    className="px-2.5 py-1.5 text-xs font-medium border border-slate-200 rounded-lg bg-white"
                  >
                    <option value="Not Started">Not Started</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Completed">Completed</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => void deleteLearningResource(res.id)}
                    className="p-1.5 text-slate-400 hover:text-red-600"
                    aria-label={`Delete ${res.title}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
