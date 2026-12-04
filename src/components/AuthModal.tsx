import React, { useState } from 'react';
import { X, Loader2, ArrowLeft, CheckCircle2, AlertCircle } from 'lucide-react';
import { useCareerData } from '../context/CareerDataContext';
import { CAREER_CATEGORIES } from '../data/careers';
import type { EducationLevel } from '../types/career';

interface AuthModalProps {
  isOpen: boolean;
  initialMode?: 'signin' | 'register' | 'forgot';
  preselectedCareer?: string;
  onClose: () => void;
}

export function AuthModal({
  isOpen,
  initialMode = 'signin',
  preselectedCareer = '',
  onClose,
}: AuthModalProps) {
  const { signInWithGoogle, signInWithEmail, registerWithEmail, requestPasswordReset } =
    useCareerData();

  const [mode, setMode] = useState<'signin' | 'register' | 'forgot'>(initialMode);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [resetSent, setResetSent] = useState(false);

  // Sign-in / Forgot fields
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // Registration fields
  const [fullName, setFullName] = useState('');
  const [educationLevel, setEducationLevel] = useState<EducationLevel>('Undergraduate');
  const [institutionName, setInstitutionName] = useState('');
  const [courseBranch, setCourseBranch] = useState('');
  const [currentYear, setCurrentYear] = useState('2nd Year');
  const [careerInterests, setCareerInterests] = useState<string[]>(
    preselectedCareer ? [preselectedCareer] : ['Software Engineering']
  );
  const [targetCareer, setTargetCareer] = useState(preselectedCareer || 'Software Engineer');
  const [weeklyHoursAvailable, setWeeklyHoursAvailable] = useState(10);

  if (!isOpen) return null;

  const formatAuthError = (err: unknown): string => {
    const msg = err instanceof Error ? err.message : String(err);
    if (msg.includes('auth/operation-not-allowed')) {
      return 'Email/Password sign-in is not enabled in your Firebase Console yet. Enable Email/Password under Authentication > Sign-in method, or use Google Sign-In above for instant access.';
    }
    if (msg.includes('auth/invalid-credential') || msg.includes('auth/wrong-password')) {
      return 'Invalid email or password. Please check your credentials and try again.';
    }
    if (msg.includes('auth/email-already-in-use')) {
      return 'An account with this email already exists. Try signing in instead.';
    }
    if (msg.includes('auth/weak-password')) {
      return 'Password should be at least 6 characters long.';
    }
    if (msg.includes('auth/popup-closed-by-user')) {
      return 'Google sign-in popup was closed before completion.';
    }
    return msg;
  };

  const handleGoogleSignIn = async () => {
    setError('');
    setLoading(true);
    try {
      await signInWithGoogle();
      onClose();
    } catch (err) {
      setError(formatAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  const handleSignInSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !password) {
      setError('Please enter both your email and password.');
      return;
    }
    setLoading(true);
    try {
      await signInWithEmail(email, password);
      onClose();
    } catch (err) {
      setError(formatAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!fullName.trim() || !email.trim() || password.length < 6) {
      setError('Please fill your full name, a valid email, and a password of at least 6 characters.');
      return;
    }
    if (!institutionName.trim() || !courseBranch.trim()) {
      setError('Please enter your school/college name and course or branch.');
      return;
    }
    setLoading(true);
    try {
      await registerWithEmail({
        fullName,
        email,
        password,
        educationLevel,
        institutionName,
        courseBranch,
        currentYear,
        careerInterests,
        targetCareer,
        weeklyHoursAvailable,
      });
      onClose();
    } catch (err) {
      setError(formatAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  const handleForgotSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setResetSent(false);
    if (!email.trim()) {
      setError('Enter the email address associated with your account.');
      return;
    }
    setLoading(true);
    try {
      await requestPasswordReset(email);
      setResetSent(true);
    } catch (err) {
      setError(formatAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  const toggleInterest = (category: string) => {
    setCareerInterests((prev) =>
      prev.includes(category) ? prev.filter((c) => c !== category) : [...prev, category].slice(0, 8)
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
    >
      <div className="relative w-full max-w-xl bg-white border border-slate-200 rounded-2xl shadow-xl my-8 overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50/60">
          <div>
            <p className="text-xs font-medium text-indigo-700">CareerOS Student Account</p>
            <h2 id="auth-modal-title" className="text-lg font-bold text-slate-900">
              {mode === 'signin' && 'Sign in to your workspace'}
              {mode === 'register' && 'Create your student profile'}
              {mode === 'forgot' && 'Reset your password'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors"
            aria-label="Close authentication modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 max-h-[82vh] overflow-y-auto">
          {error && (
            <div className="mb-4 p-3.5 rounded-xl bg-red-50 border border-red-200 flex items-start gap-2.5 text-sm text-red-800">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
              <span>{error}</span>
            </div>
          )}

          {mode !== 'forgot' && (
            <>
              <button
                type="button"
                disabled={loading}
                onClick={handleGoogleSignIn}
                className="w-full flex items-center justify-center gap-3 px-4 py-2.5 bg-slate-900 text-white text-sm font-medium rounded-xl hover:bg-slate-800 transition-colors disabled:opacity-60"
              >
                {loading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      fill="currentColor"
                      d="M21.35 11.1h-9.17v2.73h6.51c-.33 3.81-3.5 5.44-6.5 5.44C8.36 19.27 5 16.25 5 12c0-4.1 3.2-7.27 7.2-7.27 3.09 0 4.9 1.97 4.9 1.97L19 4.72S16.56 2 12.1 2C6.42 2 2.03 6.8 2.03 12c0 5.05 4.13 10 10.22 10 5.35 0 9.25-3.67 9.25-9.09 0-1.15-.15-1.81-.15-1.81Z"
                    />
                  </svg>
                )}
                <span>Continue with Google</span>
              </button>

              <div className="relative my-5 flex items-center">
                <div className="flex-grow border-t border-slate-200" />
                <span className="mx-3 text-xs text-slate-400">or use email and password</span>
                <div className="flex-grow border-t border-slate-200" />
              </div>
            </>
          )}

          {mode === 'signin' && (
            <form onSubmit={handleSignInSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  Email address
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="student@university.edu"
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-600/20 focus:border-indigo-600"
                />
              </div>
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-medium text-slate-700">Password</label>
                  <button
                    type="button"
                    onClick={() => {
                      setError('');
                      setMode('forgot');
                    }}
                    className="text-xs font-medium text-indigo-700 hover:underline"
                  >
                    Forgot password?
                  </button>
                </div>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-600/20 focus:border-indigo-600"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 px-4 bg-indigo-700 text-white text-sm font-medium rounded-xl hover:bg-indigo-800 transition-colors disabled:opacity-60"
              >
                {loading ? 'Signing in...' : 'Sign In'}
              </button>
              <p className="text-center text-xs text-slate-600 pt-2">
                New to CareerOS?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setError('');
                    setMode('register');
                  }}
                  className="font-semibold text-indigo-700 hover:underline"
                >
                  Create a student account
                </button>
              </p>
            </form>
          )}

          {mode === 'register' && (
            <form onSubmit={handleRegisterSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Full Name</label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Aarav Sharma"
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Email</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="aarav@college.edu"
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Password</label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Min. 6 characters"
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Education Level
                  </label>
                  <select
                    value={educationLevel}
                    onChange={(e) => setEducationLevel(e.target.value as EducationLevel)}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white focus:outline-none focus:border-indigo-600"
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
                    required
                    value={institutionName}
                    onChange={(e) => setInstitutionName(e.target.value)}
                    placeholder="National Institute of Technology"
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Course or Branch
                  </label>
                  <input
                    type="text"
                    required
                    value={courseBranch}
                    onChange={(e) => setCourseBranch(e.target.value)}
                    placeholder="B.Tech Computer Science"
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Current Year of Study
                  </label>
                  <input
                    type="text"
                    required
                    value={currentYear}
                    onChange={(e) => setCurrentYear(e.target.value)}
                    placeholder="2nd Year / Class 12"
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Weekly Study Hours
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={80}
                    value={weeklyHoursAvailable}
                    onChange={(e) => setWeeklyHoursAvailable(Number(e.target.value) || 8)}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-600 tabular-nums"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Target Career Goal
                </label>
                <input
                  type="text"
                  value={targetCareer}
                  onChange={(e) => setTargetCareer(e.target.value)}
                  placeholder="e.g., Full-Stack Developer, AI Engineer"
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-600"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-2">
                  Career Interests (select any)
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {CAREER_CATEGORIES.map((cat) => {
                    const active = careerInterests.includes(cat);
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => toggleInterest(cat)}
                        className={`px-2.5 py-1.5 text-xs font-medium rounded-lg border transition-colors ${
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

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 px-4 bg-indigo-700 text-white text-sm font-medium rounded-xl hover:bg-indigo-800 transition-colors disabled:opacity-60"
              >
                {loading ? 'Creating Account...' : 'Create Student Account'}
              </button>

              <p className="text-center text-xs text-slate-600 pt-1">
                Already have an account?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setError('');
                    setMode('signin');
                  }}
                  className="font-semibold text-indigo-700 hover:underline"
                >
                  Sign in
                </button>
              </p>
            </form>
          )}

          {mode === 'forgot' && (
            <form onSubmit={handleForgotSubmit} className="space-y-4">
              {resetSent ? (
                <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 flex items-start gap-3 text-sm text-emerald-900">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold">Password reset link sent</p>
                    <p className="text-xs text-emerald-800 mt-1">
                      Check your inbox at {email} for instructions to reset your password.
                    </p>
                  </div>
                </div>
              ) : (
                <>
                  <p className="text-sm text-slate-600">
                    Enter the email address you registered with and we will send a password reset
                    link.
                  </p>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1.5">
                      Email address
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="student@university.edu"
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-600"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-2.5 px-4 bg-indigo-700 text-white text-sm font-medium rounded-xl hover:bg-indigo-800 transition-colors disabled:opacity-60"
                  >
                    {loading ? 'Sending Reset Email...' : 'Send Password Reset Link'}
                  </button>
                </>
              )}

              <button
                type="button"
                onClick={() => {
                  setError('');
                  setResetSent(false);
                  setMode('signin');
                }}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to sign in</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
