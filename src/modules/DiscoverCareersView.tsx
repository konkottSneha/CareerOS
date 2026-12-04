import React, { useMemo, useState } from 'react';
import { Bookmark, BookmarkCheck, Check, Search, Target, Trash2 } from 'lucide-react';
import { useCareerData } from '../context/CareerDataContext';
import { CAREER_CATALOG, CAREER_CATEGORIES } from '../data/careers';
import type { CareerCatalogItem, NavTab } from '../types/career';

interface DiscoverCareersViewProps {
  onNavigate: (tab: NavTab) => void;
}

export function DiscoverCareersView({ onNavigate }: DiscoverCareersViewProps) {
  const { profile, recommendations, saveCareerRecommendation, deleteCareerRecommendation, saveProfile } =
    useCareerData();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedCareer, setSelectedCareer] = useState<CareerCatalogItem>(CAREER_CATALOG[0]);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState('');

  const filteredCareers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return CAREER_CATALOG.filter((career) => {
      const matchesCat = selectedCategory === 'All' || career.category === selectedCategory;
      const matchesQuery =
        !q ||
        career.title.toLowerCase().includes(q) ||
        career.category.toLowerCase().includes(q) ||
        career.description.toLowerCase().includes(q) ||
        career.requiredSkills.some((s) => s.toLowerCase().includes(q)) ||
        career.toolsAndTechnologies.some((t) => t.toLowerCase().includes(q));
      return matchesCat && matchesQuery;
    });
  }, [searchQuery, selectedCategory]);

  const savedCareers = recommendations.filter((r) => r.isSaved);
  const isSavedInFirestore = (careerTitle: string) =>
    savedCareers.find((r) => r.careerTitle.toLowerCase() === careerTitle.toLowerCase());

  const handleToggleSave = async (career: CareerCatalogItem) => {
    setSavingId(career.id);
    setStatusMessage('');
    try {
      const existing = isSavedInFirestore(career.title);
      if (existing) {
        await deleteCareerRecommendation(existing.id);
        setStatusMessage(`Removed "${career.title}" from saved careers.`);
      } else {
        await saveCareerRecommendation({
          careerTitle: career.title,
          category: career.category,
          source: 'career_discovery',
          matchReason: career.description,
          requiredSkills: career.requiredSkills,
          isSaved: true,
        });
        setStatusMessage(`Saved "${career.title}" to your career list.`);
      }
    } finally {
      setSavingId(null);
    }
  };

  const handleSetTargetCareer = async (careerTitle: string) => {
    setSavingId('target');
    setStatusMessage('');
    try {
      await saveProfile({ targetCareer: careerTitle });
      setStatusMessage(`Set "${careerTitle}" as your primary Target Career.`);
    } finally {
      setSavingId(null);
    }
  };

  const currentSavedMatch = isSavedInFirestore(selectedCareer.title);
  const isCurrentTarget = profile?.targetCareer?.toLowerCase() === selectedCareer.title.toLowerCase();

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-2xl p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-5">
          <div>
            <h1 className="text-xl font-bold text-slate-950">Discover My Career</h1>
            <p className="text-sm text-slate-600 mt-0.5">
              Explore 11 core career disciplines, inspect skill requirements, and save paths to
              build your roadmap.
            </p>
          </div>
          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search skills, roles, tools..."
              className="w-full pl-9 pr-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-600"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setSelectedCategory('All')}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors ${
              selectedCategory === 'All'
                ? 'bg-slate-900 text-white border-slate-900'
                : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
            }`}
          >
            All ({CAREER_CATALOG.length})
          </button>
          {CAREER_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => {
                setSelectedCategory(cat);
                const first = CAREER_CATALOG.find((c) => c.category === cat);
                if (first) setSelectedCareer(first);
              }}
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

        {statusMessage && (
          <p className="mt-4 text-xs font-medium text-indigo-700">{statusMessage}</p>
        )}
      </div>

      {/* Career List + Detail Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-4 space-y-2.5">
          {filteredCareers.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-2xl p-6 text-center text-sm text-slate-500">
              No careers match “{searchQuery}”. Clear the search filter to browse all tracks.
            </div>
          ) : (
            filteredCareers.map((career) => {
              const active = selectedCareer.id === career.id;
              const saved = Boolean(isSavedInFirestore(career.title));
              return (
                <button
                  key={career.id}
                  type="button"
                  onClick={() => setSelectedCareer(career)}
                  className={`w-full text-left p-4 rounded-2xl border transition-colors flex items-start justify-between gap-3 ${
                    active
                      ? 'bg-indigo-50/80 border-indigo-300 text-slate-950'
                      : 'bg-white border-slate-200 text-slate-800 hover:bg-slate-50'
                  }`}
                >
                  <div>
                    <p className="text-sm font-bold">{career.title}</p>
                    <p className="text-xs text-slate-500 mt-0.5">{career.category}</p>
                  </div>
                  {saved && <BookmarkCheck className="w-4 h-4 text-indigo-700 shrink-0 mt-0.5" />}
                </button>
              );
            })
          )}
        </div>

        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b border-slate-200">
            <div>
              <p className="text-xs font-medium text-indigo-700">{selectedCareer.category}</p>
              <h2 className="text-2xl font-bold text-slate-950 mt-0.5">{selectedCareer.title}</h2>
            </div>
            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <button
                type="button"
                disabled={savingId === selectedCareer.id}
                onClick={() => void handleToggleSave(selectedCareer)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl border transition-colors ${
                  currentSavedMatch
                    ? 'bg-indigo-50 border-indigo-200 text-indigo-800'
                    : 'bg-white border-slate-200 text-slate-800 hover:bg-slate-50'
                }`}
              >
                {currentSavedMatch ? (
                  <>
                    <BookmarkCheck className="w-3.5 h-3.5" />
                    <span>Saved</span>
                  </>
                ) : (
                  <>
                    <Bookmark className="w-3.5 h-3.5" />
                    <span>Save Career</span>
                  </>
                )}
              </button>

              <button
                type="button"
                disabled={savingId === 'target'}
                onClick={() => void handleSetTargetCareer(selectedCareer.title)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl transition-colors ${
                  isCurrentTarget
                    ? 'bg-emerald-700 text-white'
                    : 'bg-slate-900 text-white hover:bg-indigo-800'
                }`}
              >
                {isCurrentTarget ? <Check className="w-3.5 h-3.5" /> : <Target className="w-3.5 h-3.5" />}
                <span>{isCurrentTarget ? 'Current Target' : 'Set as Target'}</span>
              </button>
            </div>
          </div>

          <div>
            <h3 className="text-xs font-semibold text-slate-900 mb-1.5">Career Description</h3>
            <p className="text-sm text-slate-700 leading-relaxed">{selectedCareer.description}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h3 className="text-xs font-semibold text-slate-900 mb-2">Required Skills</h3>
              <ul className="space-y-1.5 text-sm text-slate-700">
                {selectedCareer.requiredSkills.map((skill) => (
                  <li key={skill}>• {skill}</li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold text-slate-900 mb-2">
                Educational Qualifications
              </h3>
              <ul className="space-y-1.5 text-sm text-slate-700">
                {selectedCareer.educationalQualifications.map((edu) => (
                  <li key={edu}>• {edu}</li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold text-slate-900 mb-2">Tools & Technologies</h3>
              <p className="text-sm text-slate-700 leading-relaxed">
                {selectedCareer.toolsAndTechnologies.join(' · ')}
              </p>
            </div>

            <div>
              <h3 className="text-xs font-semibold text-slate-900 mb-2">Job Roles</h3>
              <ul className="space-y-1.5 text-sm text-slate-700">
                {selectedCareer.jobRoles.map((role) => (
                  <li key={role}>• {role}</li>
                ))}
              </ul>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-slate-100">
            <div>
              <h3 className="text-xs font-semibold text-slate-900 mb-2">Beginner Learning Path</h3>
              <ol className="space-y-1.5 text-sm text-slate-700 list-decimal list-inside">
                {selectedCareer.beginnerLearningPath.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ol>
            </div>
            <div className="space-y-4">
              <div>
                <h3 className="text-xs font-semibold text-slate-900 mb-1.5">Career Opportunities</h3>
                <ul className="space-y-1.5 text-sm text-slate-700">
                  {selectedCareer.careerOpportunities.map((opp) => (
                    <li key={opp}>• {opp}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="text-xs font-semibold text-slate-900 mb-1">
                  Future Growth Opportunities
                </h3>
                <p className="text-sm text-slate-700">{selectedCareer.futureGrowth}</p>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs text-slate-500">
              Want a customized semester plan for {selectedCareer.title}?
            </span>
            <button
              type="button"
              onClick={async () => {
                await handleSetTargetCareer(selectedCareer.title);
                onNavigate('roadmap');
              }}
              className="px-4 py-2 bg-indigo-700 text-white text-xs font-semibold rounded-xl hover:bg-indigo-800 transition-colors"
            >
              Generate Roadmap for This Career
            </button>
          </div>
        </div>
      </div>

      {/* Saved Careers & AI Recommendations List */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6">
        <h2 className="text-base font-bold text-slate-950 mb-1">My Saved Careers & AI Matches</h2>
        <p className="text-xs text-slate-500 mb-4">
          Careers you saved from Discovery or matched via the AI Career Assessment
        </p>
        {savedCareers.length === 0 ? (
          <p className="text-sm text-slate-500 py-4">
            No saved careers yet. Click “Save Career” on any track above or complete the AI Career
            Assessment.
          </p>
        ) : (
          <div className="divide-y divide-slate-100">
            {savedCareers.map((item) => (
              <div
                key={item.id}
                className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <p className="text-sm font-semibold text-slate-900">
                    {item.careerTitle}
                    <span className="text-xs font-normal text-slate-500 ml-2">
                      · {item.category} ·{' '}
                      {item.source === 'ai_assessment' ? 'AI Assessment Match' : 'Saved from Discovery'}
                      {item.matchScore ? ` · ${item.matchScore}% match` : ''}
                    </span>
                  </p>
                  <p className="text-xs text-slate-600 mt-1">{item.matchReason}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => void handleSetTargetCareer(item.careerTitle)}
                    className="px-3 py-1.5 text-xs font-medium border border-slate-200 rounded-lg hover:bg-slate-50"
                  >
                    Set Target
                  </button>
                  <button
                    type="button"
                    onClick={() => void deleteCareerRecommendation(item.id)}
                    className="p-1.5 text-slate-400 hover:text-red-600"
                    aria-label={`Remove ${item.careerTitle}`}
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
