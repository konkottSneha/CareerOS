import React, { useState } from 'react';
import { ArrowRight, BookOpen, Compass, FileText, Map, ShieldCheck, Target } from 'lucide-react';
import { CAREER_CATALOG, CAREER_CATEGORIES } from '../data/careers';
import type { CareerCatalogItem } from '../types/career';
import { AuthModal } from './AuthModal';

export function LandingPage() {
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState<'signin' | 'register'>('register');
  const [preselectedCareer, setPreselectedCareer] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [activeCareer, setActiveCareer] = useState<CareerCatalogItem>(CAREER_CATALOG[0]);
  const [heroImgError, setHeroImgError] = useState(false);
  const [featureImgError, setFeatureImgError] = useState(false);

  const openAuth = (mode: 'signin' | 'register', careerTitle = '') => {
    setAuthMode(mode);
    setPreselectedCareer(careerTitle);
    setAuthModalOpen(true);
  };

  const filteredCareers =
    selectedCategory === 'All'
      ? CAREER_CATALOG
      : CAREER_CATALOG.filter((c) => c.category === selectedCategory);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Top Bar: 3-zone contract */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="text-xl font-extrabold tracking-tight text-slate-950 whitespace-nowrap shrink-0"
          >
            CareerOS
          </a>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
            <a
              href="#features"
              className="hover:text-slate-950 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Features
            </a>
            <a
              href="#how-it-works"
              className="hover:text-slate-950 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              How It Works
            </a>
            <a
              href="#explore-careers"
              className="hover:text-slate-950 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Careers
            </a>
            <a
              href="#benefits"
              className="hover:text-slate-950 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              For Students
            </a>
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => openAuth('signin')}
              className="hidden sm:inline-flex px-3.5 py-2 text-sm font-medium text-slate-700 hover:text-slate-950 transition-colors whitespace-nowrap shrink-0"
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => openAuth('register')}
              className="px-4 py-2 text-sm font-semibold text-white bg-slate-900 rounded-xl hover:bg-indigo-800 transition-colors whitespace-nowrap shrink-0"
            >
              Get Started
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section id="top" className="max-w-7xl mx-auto px-6 pt-14 pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center">
            <p className="text-sm font-semibold text-indigo-700 mb-3">
              CareerOS — From Career Confusion to Career Clarity
            </p>
            <h1
              className="font-extrabold tracking-tight text-slate-950 leading-[1.08] mb-5"
              style={{ fontSize: 'clamp(2.25rem, 4vw, 3.75rem)', textWrap: 'balance' }}
            >
              Your Career. Your Roadmap. Your Future.
            </h1>
            <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl mb-8">
              An AI-powered career mentor built for school and college students. Discover aligned
              career paths, generate personalized semester-by-semester roadmaps, track skills and
              projects, and build placement-ready resumes in one workspace.
            </p>
            <div className="flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={() => openAuth('register')}
                className="inline-flex items-center gap-2 px-6 py-3 bg-indigo-700 text-white text-sm font-semibold rounded-xl hover:bg-indigo-800 transition-colors whitespace-nowrap shrink-0"
              >
                <span>Get Started</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <a
                href="#explore-careers"
                className="inline-flex items-center gap-2 px-6 py-3 bg-white border border-slate-200 text-slate-900 text-sm font-semibold rounded-xl hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0"
              >
                <Compass className="w-4 h-4 text-indigo-700" />
                <span>Explore Careers</span>
              </a>
            </div>
            <div className="mt-8 pt-6 border-t border-slate-200 flex flex-wrap items-center gap-4 text-xs text-slate-500">
              <span>11 Career Disciplines</span>
              <span aria-hidden="true">·</span>
              <span>Gemini AI Roadmap & Mentor</span>
              <span aria-hidden="true">·</span>
              <span>Free Curated Learning Paths</span>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="h-full min-h-[320px] rounded-2xl overflow-hidden border border-slate-200 bg-slate-900">
              {!heroImgError ? (
                <img
                  src="/src/assets/images/hero_careeros_studio_1796360423219.jpg"
                  alt="Students collaborating on engineering roadmaps and career projects in a modern innovation studio"
                  referrerPolicy="no-referrer"
                  onError={() => setHeroImgError(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full min-h-[320px] bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-800 p-8 flex flex-col justify-end text-white">
                  <Compass className="w-10 h-10 text-blue-300 mb-3" />
                  <p className="text-lg font-semibold">CareerOS Student Workspace</p>
                  <p className="text-sm text-slate-300">
                    Personalized career guidance, roadmaps, and readiness tracking.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Key Features Bento */}
      <section id="features" className="bg-white border-y border-slate-200 py-20">
        <div className="max-w-7xl mx-auto px-6">
          <div className="max-w-2xl mb-12">
            <p className="text-sm font-semibold text-indigo-700 mb-2">Platform Capabilities</p>
            <h2 className="text-3xl font-bold text-slate-950 tracking-tight mb-3">
              Everything required to move from exploration to placement readiness
            </h2>
            <p className="text-slate-600 text-base">
              Built as a connected career system where your assessment, skills, projects, and
              resume inform each other.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-2 bg-slate-900 text-white rounded-2xl p-8 flex flex-col justify-between">
              <div>
                <Map className="w-6 h-6 text-blue-300 mb-4" />
                <h3 className="text-xl font-bold mb-2">
                  Personalized AI Career Roadmaps
                </h3>
                <p className="text-slate-300 text-sm leading-relaxed max-w-xl">
                  Generate a structured timeline tailored to your current year of study, weekly
                  available hours, and target role — complete with short-term goals, languages,
                  recommended projects, internship prep, and interactive milestones.
                </p>
              </div>
              <div className="mt-6 pt-5 border-t border-slate-800 flex flex-wrap gap-6 text-xs text-blue-200">
                <span>Short, Medium & Long-Term Phases</span>
                <span>Interactive Milestone Tracking</span>
                <span>Editable Goals & Regeneration</span>
              </div>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-7 flex flex-col justify-between">
              <div>
                <Target className="w-6 h-6 text-indigo-700 mb-4" />
                <h3 className="text-lg font-bold text-slate-950 mb-2">
                  AI Career Assessment
                </h3>
                <p className="text-slate-600 text-sm leading-relaxed">
                  Reflect on your interests, technical preferences, creativity, and problem-solving
                  style to receive grounded career matches and skill recommendations.
                </p>
              </div>
              <p className="text-xs text-slate-500 mt-5">Retake anytime as interests evolve</p>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-7">
              <BookOpen className="w-6 h-6 text-blue-700 mb-4" />
              <h3 className="text-lg font-bold text-slate-950 mb-2">
                Curated Free Learning Hub
              </h3>
              <p className="text-slate-600 text-sm leading-relaxed">
                Verified official docs, university MOOCs, YouTube series, and coding practice
                across 12 core subjects — clearly separated from AI suggestions.
              </p>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-7">
              <FileText className="w-6 h-6 text-purple-700 mb-4" />
              <h3 className="text-lg font-bold text-slate-950 mb-2">
                AI Resume Builder & PDF Export
              </h3>
              <p className="text-slate-600 text-sm leading-relaxed">
                Auto-pull your tracked skills and projects, polish bullet points with Gemini AI,
                spot missing sections, and download a clean PDF resume.
              </p>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-7">
              <ShieldCheck className="w-6 h-6 text-indigo-700 mb-4" />
              <h3 className="text-lg font-bold text-slate-950 mb-2">
                Transparent Readiness & Mentor
              </h3>
              <p className="text-slate-600 text-sm leading-relaxed">
                Understand your readiness across skills, projects, consistency, and resume quality,
                backed by a context-aware 24/7 AI Career Mentor.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="max-w-7xl mx-auto px-6 py-20">
        <div className="max-w-2xl mb-12">
          <p className="text-sm font-semibold text-indigo-700 mb-2">How It Works</p>
          <h2 className="text-3xl font-bold text-slate-950 tracking-tight">
            Four deliberate steps to career clarity
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            {
              step: '01. Profile & Discovery',
              desc: 'Create your student profile with your education tier and explore 11 structured career fields.',
            },
            {
              step: '02. AI Assessment',
              desc: 'Complete the guided self-reflection to surface strengths, growth areas, and aligned roles.',
            },
            {
              step: '03. Custom Roadmap',
              desc: 'Generate a realistic timeline calibrated to your weekly study hours and skill gaps.',
            },
            {
              step: '04. Build & Apply',
              desc: 'Log skills, ship portfolio projects, earn milestones, and export your AI-reviewed resume.',
            },
          ].map((item) => (
            <div
              key={item.step}
              className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between"
            >
              <div>
                <h3 className="text-base font-bold text-slate-950 mb-2.5">{item.step}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Interactive Career Explorer Preview */}
      <section id="explore-careers" className="bg-white border-y border-slate-200 py-20">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-sm font-semibold text-indigo-700 mb-2">Career Discovery Preview</p>
              <h2 className="text-3xl font-bold text-slate-950 tracking-tight">
                Explore 11 modern career tracks
              </h2>
            </div>
            <button
              type="button"
              onClick={() => openAuth('register', activeCareer.title)}
              className="px-4 py-2.5 bg-slate-900 text-white text-sm font-medium rounded-xl hover:bg-indigo-800 transition-colors whitespace-nowrap shrink-0 self-start"
            >
              Build Roadmap for {activeCareer.title}
            </button>
          </div>

          <div className="flex flex-wrap gap-1.5 mb-8">
            <button
              type="button"
              onClick={() => setSelectedCategory('All')}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors ${
                selectedCategory === 'All'
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              All Categories
            </button>
            {CAREER_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setSelectedCategory(cat);
                  const found = CAREER_CATALOG.find((c) => c.category === cat);
                  if (found) setActiveCareer(found);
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

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-4 space-y-2">
              {filteredCareers.map((career) => {
                const isSelected = career.id === activeCareer.id;
                return (
                  <button
                    key={career.id}
                    type="button"
                    onClick={() => setActiveCareer(career)}
                    className={`w-full text-left px-4 py-3.5 rounded-xl border transition-colors ${
                      isSelected
                        ? 'bg-indigo-50/80 border-indigo-300 text-slate-950'
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <p className="text-sm font-semibold">{career.title}</p>
                    <p className="text-xs text-slate-500 mt-0.5">{career.category}</p>
                  </button>
                );
              })}
            </div>

            <div className="lg:col-span-8 bg-slate-50 border border-slate-200 rounded-2xl p-7">
              <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-slate-200">
                <div>
                  <p className="text-xs font-medium text-indigo-700">{activeCareer.category}</p>
                  <h3 className="text-2xl font-bold text-slate-950 mt-0.5">{activeCareer.title}</h3>
                </div>
                <button
                  type="button"
                  onClick={() => openAuth('register', activeCareer.title)}
                  className="px-4 py-2 bg-indigo-700 text-white text-xs font-semibold rounded-lg hover:bg-indigo-800 transition-colors whitespace-nowrap shrink-0"
                >
                  Save & Start Path
                </button>
              </div>

              <p className="text-sm text-slate-700 leading-relaxed mt-5">
                {activeCareer.description}
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
                <div>
                  <h4 className="text-xs font-semibold text-slate-900 mb-2">Required Skills</h4>
                  <ul className="space-y-1.5 text-sm text-slate-600">
                    {activeCareer.requiredSkills.map((s) => (
                      <li key={s}>• {s}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h4 className="text-xs font-semibold text-slate-900 mb-2">
                    Beginner Learning Path
                  </h4>
                  <ol className="space-y-1.5 text-sm text-slate-600 list-decimal list-inside">
                    {activeCareer.beginnerLearningPath.map((step) => (
                      <li key={step}>{step}</li>
                    ))}
                  </ol>
                </div>
              </div>

              <div className="mt-6 pt-5 border-t border-slate-200 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-slate-600">
                <div>
                  <span className="font-semibold text-slate-900">Tools & Tech: </span>
                  {activeCareer.toolsAndTechnologies.join(' · ')}
                </div>
                <div>
                  <span className="font-semibold text-slate-900">Common Roles: </span>
                  {activeCareer.jobRoles.join(' · ')}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Benefits for Students */}
      <section id="benefits" className="max-w-7xl mx-auto px-6 py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6">
            <div className="rounded-2xl overflow-hidden border border-slate-200 bg-slate-100 aspect-[4/3]">
              {!featureImgError ? (
                <img
                  src="/src/assets/images/feature_roadmap_preview_1796360424632.jpg"
                  alt="Student planning their learning roadmap and projects at a sunlit desk"
                  referrerPolicy="no-referrer"
                  onError={() => setFeatureImgError(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full bg-slate-900 text-white p-8 flex items-end">
                  <p className="text-lg font-semibold">Built for School & College Students</p>
                </div>
              )}
            </div>
          </div>

          <div className="lg:col-span-6 space-y-6">
            <div>
              <p className="text-sm font-semibold text-indigo-700 mb-2">Benefits for Students</p>
              <h2 className="text-3xl font-bold text-slate-950 tracking-tight mb-3">
                Designed around real academic schedules and placement timelines
              </h2>
              <p className="text-slate-600 text-base leading-relaxed">
                Whether you are choosing a college stream in high school or preparing for campus
                internships in your third year, CareerOS adapts to your exact stage.
              </p>
            </div>

            <div className="space-y-4">
              {[
                {
                  title: 'Eliminate tutorial overload',
                  body: 'Follow verified free learning paths mapped directly to the skills missing from your target role.',
                },
                {
                  title: 'Turn coursework into portfolio proof',
                  body: 'Get AI project ideas tuned to your current skill level and showcase completed builds with GitHub links.',
                },
                {
                  title: 'Honest, transparent guidance',
                  body: 'Every readiness metric explains exactly how it is calculated, with no inflated promises.',
                },
              ].map((b) => (
                <div key={b.title} className="pb-4 border-b border-slate-200 last:border-b-0">
                  <h3 className="text-base font-bold text-slate-950">{b.title}</h3>
                  <p className="text-sm text-slate-600 mt-1">{b.body}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="max-w-7xl mx-auto px-6 pb-20">
        <div className="bg-slate-900 text-white rounded-2xl p-10 md:p-14 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="max-w-xl">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight mb-2">
              Ready to build your personalized career plan?
            </h2>
            <p className="text-slate-300 text-sm sm:text-base">
              Create your free student account in seconds and start tracking your roadmap, skills,
              projects, and resume in one place.
            </p>
          </div>
          <button
            type="button"
            onClick={() => openAuth('register')}
            className="inline-flex items-center gap-2 px-6 py-3.5 bg-indigo-600 text-white text-sm font-semibold rounded-xl hover:bg-indigo-500 transition-colors whitespace-nowrap shrink-0"
          >
            <span>Start Free Workspace</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* Quiet Footer */}
      <footer className="border-t border-slate-200 bg-white">
        <div className="max-w-7xl mx-auto px-6 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div className="flex items-center gap-3">
            <span className="font-bold text-slate-900 text-sm">CareerOS</span>
            <span aria-hidden="true">·</span>
            <span>From Career Confusion to Career Clarity</span>
          </div>
          <div className="flex items-center gap-6">
            <a href="#features" className="hover:text-slate-900">
              Features
            </a>
            <a href="#explore-careers" className="hover:text-slate-900">
              Careers
            </a>
            <button
              type="button"
              onClick={() => openAuth('signin')}
              className="hover:text-slate-900"
            >
              Student Sign In
            </button>
          </div>
        </div>
      </footer>

      <AuthModal
        isOpen={authModalOpen}
        initialMode={authMode}
        preselectedCareer={preselectedCareer}
        onClose={() => setAuthModalOpen(false)}
      />
    </div>
  );
}
