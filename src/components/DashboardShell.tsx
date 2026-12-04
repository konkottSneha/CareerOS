import React, { useState } from 'react';
import {
  Award,
  BarChart3,
  BookOpen,
  ClipboardCheck,
  Compass,
  FileText,
  FolderGit2,
  LayoutDashboard,
  LogOut,
  Map,
  Menu,
  MessageSquare,
  Settings,
  X,
} from 'lucide-react';
import { useCareerData } from '../context/CareerDataContext';
import { AchievementsView } from '../modules/AchievementsView';
import { AssessmentView } from '../modules/AssessmentView';
import { DashboardView } from '../modules/DashboardView';
import { DiscoverCareersView } from '../modules/DiscoverCareersView';
import { LearnUpskillView } from '../modules/LearnUpskillView';
import { MentorChatView } from '../modules/MentorChatView';
import { ProjectsPortfolioView } from '../modules/ProjectsPortfolioView';
import { ResumeBuilderView } from '../modules/ResumeBuilderView';
import { RoadmapView } from '../modules/RoadmapView';
import { SettingsView } from '../modules/SettingsView';
import { SkillTrackerView } from '../modules/SkillTrackerView';
import type { NavTab } from '../types/career';

const NAV_ITEMS: Array<{ id: NavTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'discover', label: 'Discover My Career', icon: Compass },
  { id: 'assessment', label: 'Career Assessment', icon: ClipboardCheck },
  { id: 'roadmap', label: 'My Career Roadmap', icon: Map },
  { id: 'learn', label: 'Learn & Upskill', icon: BookOpen },
  { id: 'skills', label: 'Skill Tracker', icon: BarChart3 },
  { id: 'projects', label: 'Projects & Portfolio', icon: FolderGit2 },
  { id: 'resume', label: 'Resume Builder', icon: FileText },
  { id: 'mentor', label: 'AI Career Mentor', icon: MessageSquare },
  { id: 'achievements', label: 'Achievements', icon: Award },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export function DashboardShell() {
  const { profile, readiness, logout } = useCareerData();
  const [activeTab, setActiveTab] = useState<NavTab>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const currentNav = NAV_ITEMS.find((item) => item.id === activeTab) || NAV_ITEMS[0];

  const handleSelectTab = (tab: NavTab) => {
    setActiveTab(tab);
    setMobileMenuOpen(false);
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <DashboardView onNavigate={handleSelectTab} />;
      case 'discover':
        return <DiscoverCareersView onNavigate={handleSelectTab} />;
      case 'assessment':
        return <AssessmentView onNavigate={handleSelectTab} />;
      case 'roadmap':
        return <RoadmapView />;
      case 'learn':
        return <LearnUpskillView />;
      case 'skills':
        return <SkillTrackerView />;
      case 'projects':
        return <ProjectsPortfolioView />;
      case 'resume':
        return <ResumeBuilderView />;
      case 'mentor':
        return <MentorChatView />;
      case 'achievements':
        return <AchievementsView />;
      case 'settings':
        return <SettingsView />;
      default:
        return <DashboardView onNavigate={handleSelectTab} />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 bg-slate-950 text-slate-200 border-r border-slate-800">
        <div className="px-6 py-5 border-b border-slate-800">
          <span className="text-xl font-extrabold tracking-tight text-white">CareerOS</span>
          <p className="text-[11px] text-slate-400 mt-0.5">Student Career Workspace</p>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto" aria-label="Sidebar Navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectTab(item.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-medium transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-indigo-700 text-white'
                    : 'text-slate-300 hover:bg-slate-900 hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-800 space-y-3">
          <div className="text-xs">
            <p className="font-semibold text-white truncate">
              {profile?.fullName || 'Student Account'}
            </p>
            <p className="text-[11px] text-slate-400 truncate">
              {profile?.email || ''}
            </p>
          </div>
          <button
            type="button"
            onClick={() => void logout()}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium text-slate-300 bg-slate-900 rounded-xl hover:bg-slate-800 hover:text-white transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/60"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative w-72 max-w-[85vw] bg-slate-950 text-slate-200 flex flex-col h-full z-10">
            <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between">
              <span className="text-lg font-extrabold text-white">CareerOS</span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="p-1.5 text-slate-400 hover:text-white"
                aria-label="Close navigation menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectTab(item.id)}
                    className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                      active
                        ? 'bg-indigo-700 text-white'
                        : 'text-slate-300 hover:bg-slate-900 hover:text-white'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
            <div className="p-4 border-t border-slate-800">
              <button
                type="button"
                onClick={() => void logout()}
                className="w-full flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium text-slate-300 bg-slate-900 rounded-xl hover:bg-slate-800"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-xs border-b border-slate-200 px-4 sm:px-8 py-3.5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 -ml-2 rounded-lg text-slate-700 hover:bg-slate-100"
              aria-label="Open navigation menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="text-xs sm:text-sm text-slate-500 truncate">
              <span>CareerOS</span>
              <span className="mx-2">/</span>
              <span className="font-semibold text-slate-950">{currentNav.label}</span>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <span className="hidden sm:inline text-xs text-slate-600 font-mono tabular-nums">
              Readiness: {readiness.overallScore}%
            </span>
            <button
              type="button"
              onClick={() => handleSelectTab('settings')}
              className="px-3 py-1.5 text-xs font-medium bg-slate-100 text-slate-800 rounded-lg hover:bg-slate-200 whitespace-nowrap shrink-0"
            >
              {profile?.fullName?.split(' ')[0] || 'Profile'}
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-8 max-w-7xl w-full mx-auto">
          {readiness.profileCompletion < 60 && activeTab !== 'settings' && (
            <div className="mb-6 bg-indigo-50 border border-indigo-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <p className="text-xs text-indigo-950">
                Your student profile is{' '}
                <span className="font-mono font-bold tabular-nums">
                  {readiness.profileCompletion}%
                </span>{' '}
                complete. Add your school/college, branch, and target career for more tailored AI
                roadmaps.
              </p>
              <button
                type="button"
                onClick={() => handleSelectTab('settings')}
                className="px-3 py-1.5 bg-indigo-700 text-white text-xs font-semibold rounded-lg hover:bg-indigo-800 whitespace-nowrap shrink-0 self-start sm:self-center"
              >
                Complete Profile
              </button>
            </div>
          )}

          {renderContent()}
        </main>
      </div>
    </div>
  );
}
