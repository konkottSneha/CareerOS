import React, { useEffect, useRef, useState } from 'react';
import { AlertCircle, Loader2, Send, Trash2 } from 'lucide-react';
import { useCareerData } from '../context/CareerDataContext';
import { callServerApi } from '../lib/api';

const SUGGESTED_QUESTIONS = [
  'What projects should I build this semester for my target career?',
  'How should I structure my internship preparation over the next 8 weeks?',
  'Which skills from my roadmap should I prioritize first?',
  'Can you explain how to improve my resume for entry-level technical roles?',
];

export function MentorChatView() {
  const {
    profile,
    skills,
    roadmaps,
    chatMessages,
    appendChatMessage,
    clearChatHistory,
  } = useCareerData();

  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [clearing, setClearing] = useState(false);
  const [error, setError] = useState('');
  const [avatarErr, setAvatarErr] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages, sending]);

  const activeRoadmap = roadmaps[0];

  const sendMessage = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || sending) return;
    setError('');
    setInput('');
    setSending(true);

    try {
      await appendChatMessage('user', trimmed);
      const historyPayload = chatMessages.slice(-10).map((m) => ({
        role: m.role,
        content: m.content,
      }));

      const res = await callServerApi<{ reply: string }>('/api/ai/mentor-chat', {
        message: trimmed,
        history: historyPayload,
        studentContext: {
          profile: {
            fullName: profile?.fullName,
            educationLevel: profile?.educationLevel,
            institutionName: profile?.institutionName,
            courseBranch: profile?.courseBranch,
            currentYear: profile?.currentYear,
            careerInterests: profile?.careerInterests,
            targetCareer: profile?.targetCareer,
          },
          skills: skills.map((s) => `${s.name} (${s.proficiency})`),
          roadmapTarget: activeRoadmap?.targetCareer,
          completedMilestonesCount:
            activeRoadmap?.milestones.filter((m) => m.completed).length ?? 0,
          totalMilestonesCount: activeRoadmap?.milestones.length ?? 0,
        },
      });

      await appendChatMessage('assistant', res.reply);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to reach AI Career Mentor.');
    } finally {
      setSending(false);
    }
  };

  const handleClearChat = async () => {
    setClearing(true);
    setError('');
    try {
      await clearChatHistory();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to clear chat history.');
    } finally {
      setClearing(false);
    }
  };

  return (
    <div className="bg-white border border-slate-200 rounded-2xl flex flex-col h-[calc(100vh-140px)] min-h-[540px] overflow-hidden">
      {/* Mentor Header */}
      <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-full overflow-hidden bg-slate-200 shrink-0">
            {!avatarErr ? (
              <img
                src="/src/assets/images/avatar_career_mentor_1796360424170.jpg"
                alt="CareerOS AI Mentor"
                referrerPolicy="no-referrer"
                onError={() => setAvatarErr(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full bg-slate-900 text-white flex items-center justify-center text-xs font-bold">
                CM
              </div>
            )}
          </div>
          <div>
            <h1 className="text-base font-bold text-slate-950">AI Career Mentor</h1>
            <p className="text-xs text-slate-500">
              Aware of your profile, skills ({skills.length}), and target role (
              {activeRoadmap?.targetCareer || profile?.targetCareer || 'Exploring'})
            </p>
          </div>
        </div>

        {chatMessages.length > 0 && (
          <button
            type="button"
            disabled={clearing}
            onClick={() => void handleClearChat()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-600 border border-slate-200 rounded-lg hover:bg-slate-50 hover:text-red-700"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>{clearing ? 'Clearing...' : 'Clear Chat'}</span>
          </button>
        )}
      </div>

      {/* Message Stream */}
      <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-slate-50/50">
        {chatMessages.length === 0 ? (
          <div className="max-w-xl mx-auto py-8 space-y-6">
            <div className="text-center">
              <h2 className="text-lg font-bold text-slate-950">
                Ask your personal AI Career Mentor
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                Get tailored guidance on careers, technical topics, projects, internships,
                placements, and your roadmap.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {SUGGESTED_QUESTIONS.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => void sendMessage(q)}
                  className="text-left p-3.5 bg-white border border-slate-200 rounded-xl text-xs font-medium text-slate-800 hover:border-indigo-300 hover:bg-indigo-50/40 transition-colors"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        ) : (
          chatMessages.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[82%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                  msg.role === 'user'
                    ? 'bg-slate-900 text-white'
                    : 'bg-white border border-slate-200 text-slate-800'
                }`}
              >
                {msg.content}
              </div>
            </div>
          ))
        )}

        {sending && (
          <div className="flex justify-start">
            <div className="bg-white border border-slate-200 rounded-2xl px-4 py-3 text-xs text-slate-500 flex items-center gap-2">
              <Loader2 className="w-3.5 h-3.5 animate-spin text-indigo-700" />
              <span>Mentor is thinking...</span>
            </div>
          </div>
        )}
        <div ref={endRef} />
      </div>

      {/* Error + Input Bar */}
      <div className="p-4 border-t border-slate-200 bg-white space-y-2.5">
        {error && (
          <div className="p-2.5 rounded-xl bg-red-50 border border-red-200 flex items-center gap-2 text-xs text-red-800">
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form
          onSubmit={(e) => {
            e.preventDefault();
            void sendMessage(input);
          }}
          className="flex items-center gap-2.5"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about skills, projects, internships, or your roadmap..."
            className="flex-1 px-4 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-600"
          />
          <button
            type="submit"
            disabled={sending || !input.trim()}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-indigo-700 text-white text-sm font-semibold rounded-xl hover:bg-indigo-800 disabled:opacity-50 whitespace-nowrap shrink-0"
          >
            <Send className="w-4 h-4" />
            <span>Send</span>
          </button>
        </form>
      </div>
    </div>
  );
}
