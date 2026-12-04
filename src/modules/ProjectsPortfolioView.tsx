import React, { useState } from 'react';
import {
  AlertCircle,
  ExternalLink,
  Eye,
  FolderGit2,
  Loader2,
  Plus,
  Sparkles,
  Star,
  Trash2,
} from 'lucide-react';
import { useCareerData } from '../context/CareerDataContext';
import { callServerApi } from '../lib/api';
import { isSafeHttpUrl } from '../lib/firebase';
import type { ProjectStatus } from '../types/career';

interface AIProjectIdea {
  title: string;
  description: string;
  technologies: string[];
  difficulty: string;
  learningOutcome: string;
}

const STUDIO_IMAGES = [
  {
    label: 'AI & Analytics Workspace',
    url: '/src/assets/images/project_ai_workspace_1796360423894.jpg',
  },
  {
    label: 'Cloud & Systems Architecture',
    url: '/src/assets/images/project_cloud_systems_1796360424472.jpg',
  },
  {
    label: 'Student Engineering Studio',
    url: '/src/assets/images/feature_roadmap_preview_1796360424632.jpg',
  },
];

export function ProjectsPortfolioView() {
  const { profile, skills, projects, addProject, updateProject, deleteProject } = useCareerData();

  const [viewMode, setViewMode] = useState<'manage' | 'showcase'>('manage');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [techInput, setTechInput] = useState('');
  const [githubUrl, setGithubUrl] = useState('');
  const [liveDemoUrl, setLiveDemoUrl] = useState('');
  const [imageUrl, setImageUrl] = useState(STUDIO_IMAGES[0].url);
  const [status, setStatus] = useState<ProjectStatus>('In Progress');
  const [isShowcased, setIsShowcased] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  const [ideasLoading, setIdeasLoading] = useState(false);
  const [ideasError, setIdeasError] = useState('');
  const [aiIdeas, setAiIdeas] = useState<AIProjectIdea[]>([]);

  const handleAddProject = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    if (!title.trim() || !description.trim()) {
      setFormError('Project title and description are required.');
      return;
    }

    const technologies = techInput
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean)
      .slice(0, 15);

    setSubmitting(true);
    try {
      await addProject({
        title: title.trim(),
        description: description.trim(),
        technologies,
        githubUrl: githubUrl.trim(),
        liveDemoUrl: liveDemoUrl.trim(),
        imageUrl: imageUrl.trim(),
        status,
        isShowcased,
      });
      setTitle('');
      setDescription('');
      setTechInput('');
      setGithubUrl('');
      setLiveDemoUrl('');
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Unable to save project.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleGenerateIdeas = async () => {
    setIdeasError('');
    setIdeasLoading(true);
    try {
      const res = await callServerApi<{ ideas: AIProjectIdea[] }>('/api/ai/project-ideas', {
        targetCareer: profile?.targetCareer || 'Software Engineering',
        educationLevel: profile?.educationLevel || 'Undergraduate',
        currentSkills: skills.map((s) => `${s.name} (${s.proficiency})`),
      });
      setAiIdeas(res.ideas || []);
    } catch (err) {
      setIdeasError(err instanceof Error ? err.message : 'Unable to generate project ideas.');
    } finally {
      setIdeasLoading(false);
    }
  };

  const handleAdoptIdea = async (idea: AIProjectIdea) => {
    await addProject({
      title: idea.title,
      description: `${idea.description}\n\nLearning outcome: ${idea.learningOutcome}`,
      technologies: idea.technologies.slice(0, 15),
      status: 'Planned',
      imageUrl: STUDIO_IMAGES[0].url,
      isShowcased: true,
    });
  };

  const showcasedProjects = projects.filter((p) => p.status === 'Completed' || p.isShowcased);

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-950">Projects & Portfolio</h1>
          <p className="text-sm text-slate-600 mt-0.5">
            Build tangible proof of your skills, manage repositories, and showcase completed work.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl self-start">
          <button
            type="button"
            onClick={() => setViewMode('manage')}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
              viewMode === 'manage' ? 'bg-white text-slate-950 shadow-xs' : 'text-slate-600'
            }`}
          >
            Manage Projects
          </button>
          <button
            type="button"
            onClick={() => setViewMode('showcase')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
              viewMode === 'showcase' ? 'bg-white text-slate-950 shadow-xs' : 'text-slate-600'
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Portfolio Showcase</span>
          </button>
        </div>
      </div>

      {viewMode === 'showcase' ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-6">
          <div className="pb-5 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <p className="text-xs font-medium text-indigo-700">Student Portfolio</p>
              <h2 className="text-2xl font-bold text-slate-950">
                {profile?.fullName || 'Student'} — {profile?.targetCareer || 'Engineering Portfolio'}
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                {profile?.institutionName || 'Academic Portfolio'} ·{' '}
                {profile?.courseBranch || 'Student Builder'}
              </p>
            </div>
            <span className="text-xs font-mono tabular-nums text-slate-600">
              {showcasedProjects.length} showcased build{showcasedProjects.length === 1 ? '' : 's'}
            </span>
          </div>

          {showcasedProjects.length === 0 ? (
            <p className="text-sm text-slate-500 py-8 text-center">
              No showcased or completed projects yet. Switch to “Manage Projects” to add your first
              project.
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {showcasedProjects.map((project) => (
                <div
                  key={project.id}
                  className="border border-slate-200 rounded-2xl overflow-hidden flex flex-col justify-between"
                >
                  <div>
                    {project.imageUrl && (
                      <div className="aspect-[16/9] bg-slate-100 overflow-hidden">
                        <img
                          src={project.imageUrl}
                          alt={project.title}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}
                    <div className="p-5">
                      <p className="text-xs text-slate-500 mb-1">
                        {project.status} · {project.technologies.join(' · ') || 'General'}
                      </p>
                      <h3 className="text-lg font-bold text-slate-950">{project.title}</h3>
                      <p className="text-sm text-slate-600 mt-2 whitespace-pre-line leading-relaxed">
                        {project.description}
                      </p>
                    </div>
                  </div>

                  <div className="px-5 py-3.5 border-t border-slate-100 flex items-center gap-4 text-xs font-semibold">
                    {project.githubUrl && isSafeHttpUrl(project.githubUrl) && (
                      <a
                        href={project.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-slate-900 hover:underline"
                      >
                        <span>GitHub Repo</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                    {project.liveDemoUrl && isSafeHttpUrl(project.liveDemoUrl) && (
                      <a
                        href={project.liveDemoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-indigo-700 hover:underline"
                      >
                        <span>Live Demo</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        <>
          {/* Gemini Project Idea Generator */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-base font-bold text-slate-950">AI Project Idea Generator</h2>
                <p className="text-xs text-slate-500">
                  Get personalized project ideas calibrated to your skill level and target role
                </p>
              </div>
              <button
                type="button"
                disabled={ideasLoading}
                onClick={() => void handleGenerateIdeas()}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-indigo-700 text-white text-xs font-semibold rounded-xl hover:bg-indigo-800 disabled:opacity-60 whitespace-nowrap shrink-0 self-start"
              >
                {ideasLoading ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Sparkles className="w-3.5 h-3.5" />
                )}
                <span>{ideasLoading ? 'Generating Ideas...' : 'Suggest Project Ideas'}</span>
              </button>
            </div>

            {ideasError && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 flex items-center gap-2 text-xs text-red-800">
                <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
                <span>{ideasError}</span>
              </div>
            )}

            {aiIdeas.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
                {aiIdeas.map((idea) => (
                  <div
                    key={idea.title}
                    className="p-4 border border-indigo-200 bg-indigo-50/30 rounded-xl flex flex-col justify-between gap-3"
                  >
                    <div>
                      <p className="text-[11px] font-medium text-indigo-700 mb-1">
                        {idea.difficulty} · {idea.technologies.slice(0, 3).join(' · ')}
                      </p>
                      <h3 className="text-sm font-bold text-slate-950">{idea.title}</h3>
                      <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                        {idea.description}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => void handleAdoptIdea(idea)}
                      className="w-full py-2 text-xs font-semibold bg-slate-900 text-white rounded-lg hover:bg-slate-800"
                    >
                      Add to My Projects
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Add New Project Form */}
          <form
            onSubmit={handleAddProject}
            className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4"
          >
            <h2 className="text-base font-bold text-slate-950">Add Portfolio Project</h2>
            {formError && <p className="text-xs text-red-600">{formError}</p>}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Project Title
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Campus Study Room Finder"
                  className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Technologies Used (comma-separated)
                </label>
                <input
                  type="text"
                  value={techInput}
                  onChange={(e) => setTechInput(e.target.value)}
                  placeholder="React, TypeScript, Express, Firestore"
                  className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Project Description
                </label>
                <textarea
                  rows={3}
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe the problem solved, architecture, and key features..."
                  className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  GitHub Repository URL
                </label>
                <input
                  type="url"
                  value={githubUrl}
                  onChange={(e) => setGithubUrl(e.target.value)}
                  placeholder="https://github.com/username/project"
                  className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Live Demo URL (optional)
                </label>
                <input
                  type="url"
                  value={liveDemoUrl}
                  onChange={(e) => setLiveDemoUrl(e.target.value)}
                  placeholder="https://my-project-demo.web.app"
                  className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Project Cover Image
                </label>
                <select
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl bg-white"
                >
                  {STUDIO_IMAGES.map((img) => (
                    <option key={img.url} value={img.url}>
                      {img.label}
                    </option>
                  ))}
                  <option value="">No Cover Image</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Completion Status
                </label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as ProjectStatus)}
                  className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl bg-white"
                >
                  <option value="Planned">Planned</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Completed">Completed</option>
                </select>
              </div>
            </div>

            <div className="flex items-center justify-between pt-2">
              <label className="inline-flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isShowcased}
                  onChange={(e) => setIsShowcased(e.target.checked)}
                  className="rounded border-slate-300 text-indigo-700"
                />
                <span>Include in Portfolio Showcase</span>
              </label>

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-900 text-white text-xs font-semibold rounded-xl hover:bg-indigo-800"
              >
                <Plus className="w-4 h-4" />
                <span>{submitting ? 'Saving...' : 'Save Project'}</span>
              </button>
            </div>
          </form>

          {/* Existing Projects List */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6">
            <h2 className="text-base font-bold text-slate-950 mb-4">Your Projects</h2>
            {projects.length === 0 ? (
              <div className="py-8 text-center text-sm text-slate-500">
                <FolderGit2 className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                <p>No projects added yet. Add a project above or generate an AI idea.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {projects.map((proj) => (
                  <div
                    key={proj.id}
                    className="p-4 border border-slate-200 rounded-xl flex flex-col md:flex-row md:items-start justify-between gap-4"
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2">
                        <h3 className="text-sm font-bold text-slate-950">{proj.title}</h3>
                        <span className="text-xs text-slate-500">
                          · {proj.technologies.join(' · ') || 'No tech tags'}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 leading-relaxed whitespace-pre-line">
                        {proj.description}
                      </p>
                      <div className="flex items-center gap-4 pt-1 text-xs">
                        {proj.githubUrl && isSafeHttpUrl(proj.githubUrl) && (
                          <a
                            href={proj.githubUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-indigo-700 font-medium hover:underline"
                          >
                            GitHub
                          </a>
                        )}
                        {proj.liveDemoUrl && isSafeHttpUrl(proj.liveDemoUrl) && (
                          <a
                            href={proj.liveDemoUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-indigo-700 font-medium hover:underline"
                          >
                            Live Demo
                          </a>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <select
                        value={proj.status}
                        onChange={(e) =>
                          void updateProject(proj.id, {
                            status: e.target.value as ProjectStatus,
                          })
                        }
                        className="px-2.5 py-1.5 text-xs font-medium border border-slate-200 rounded-lg bg-white"
                      >
                        <option value="Planned">Planned</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Completed">Completed</option>
                      </select>

                      <button
                        type="button"
                        onClick={() =>
                          void updateProject(proj.id, { isShowcased: !proj.isShowcased })
                        }
                        className={`p-1.5 rounded-lg border ${
                          proj.isShowcased
                            ? 'border-amber-200 bg-amber-50 text-amber-600'
                            : 'border-slate-200 text-slate-400 hover:text-slate-700'
                        }`}
                        title="Toggle showcase"
                      >
                        <Star className="w-4 h-4" />
                      </button>

                      <button
                        type="button"
                        onClick={() => void deleteProject(proj.id)}
                        className="p-1.5 text-slate-400 hover:text-red-600"
                        aria-label={`Delete ${proj.title}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
