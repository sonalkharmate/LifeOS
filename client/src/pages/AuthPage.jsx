import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function AuthPage() {
  const { login, register, loginDemo } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSubmitting(true);
    try {
      if (mode === 'login') {
        await login(email, password);
        showToast('Welcome back to your LifeOS sanctuary.');
      } else {
        await register(name, email, password);
        showToast('Workspace created. Welcome to LifeOS.');
      }
      navigate('/dashboard');
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemo = async () => {
    setErrorMsg('');
    setSubmitting(true);
    try {
      await loginDemo();
      showToast('Entered Sophia Vance editorial demo workspace.');
      navigate('/dashboard');
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-surface text-on-surface flex items-center justify-center p-6 relative overflow-hidden">
      {/* Ambient Radial Orbs */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute -top-[10%] right-[10%] w-[520px] h-[520px] rounded-full bg-secondary-container/40 blur-[120px]" />
        <div className="absolute bottom-[5%] left-[5%] w-[500px] h-[500px] rounded-full bg-primary-fixed/30 blur-[130px]" />
      </div>

      <div className="relative z-10 w-full max-w-4xl grid grid-cols-1 lg:grid-cols-12 rounded-2xl overflow-hidden glass-panel shadow-xl">
        {/* Left Editorial Column */}
        <div className="lg:col-span-5 bg-primary text-on-primary p-8 flex flex-col justify-between gap-8">
          <div>
            <div className="flex items-center gap-3 mb-8">
              <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center">
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <path d="M12 3C7 3 4 8 4 13c0 4 3 8 8 8s8-4 8-8c0-5-3-10-8-10Z" strokeLinecap="round" />
                  <path d="M12 7v11M12 12c2.5-2 4.5-2 6-2" strokeLinecap="round" />
                </svg>
              </div>
              <div>
                <span className="font-headline-sm text-headline-sm tracking-tight block leading-none">LifeOS</span>
                <span className="font-label-sm text-label-sm uppercase tracking-widest opacity-75">Personal OS</span>
              </div>
            </div>

            <span className="inline-flex px-2.5 py-0.5 rounded-full bg-white/15 font-label-sm text-label-sm uppercase tracking-wider mb-4">
              Editorial Minimalism
            </span>
            <h1 className="font-headline-lg text-headline-lg leading-tight">
              A calm operating system for deliberate days.
            </h1>
            <p className="font-body-md text-body-md opacity-80 mt-3 leading-relaxed">
              Unify your tasks, daily rituals, strategic goals, mindful finances, and deep focus blocks in one serene paper-inspired sanctuary.
            </p>
          </div>

          <blockquote className="border-l-2 border-secondary-container/60 pl-4 font-meta-italic text-meta-italic italic opacity-90">
            “Restraint is not the absence of energy, but the mastery of its direction.”
          </blockquote>
        </div>

        {/* Right Form Column */}
        <div className="lg:col-span-7 bg-surface-container-lowest/90 p-8 md:p-10 flex flex-col justify-center">
          <div className="flex items-center gap-2 p-1 rounded-xl bg-surface-container mb-6 w-fit">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setErrorMsg('');
              }}
              className={`px-4 py-1.5 rounded-lg font-label-md text-label-md transition-all ${
                mode === 'login' ? 'bg-primary text-on-primary shadow-sm' : 'text-on-surface-variant hover:text-primary'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setErrorMsg('');
              }}
              className={`px-4 py-1.5 rounded-lg font-label-md text-label-md transition-all ${
                mode === 'register' ? 'bg-primary text-on-primary shadow-sm' : 'text-on-surface-variant hover:text-primary'
              }`}
            >
              Create Account
            </button>
          </div>

          <h2 className="font-headline-md text-headline-md text-primary">
            {mode === 'login' ? 'Enter Your Workspace' : 'Initialize Personal OS'}
          </h2>
          <p className="font-body-sm text-body-sm text-on-surface-variant mt-1 mb-6">
            {mode === 'login'
              ? 'Sign in with your account credentials to restore your persisted workspace.'
              : 'Create a private account. Every record is isolated to your profile.'}
          </p>

          {errorMsg && (
            <div className="mb-4 p-3 rounded-lg bg-error-container text-tertiary font-body-sm text-body-sm">
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            {mode === 'register' && (
              <div>
                <label className="block font-label-md text-label-md text-primary mb-1">Full Name</label>
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Sophia Vance"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-surface border border-outline-variant/60 text-primary focus:outline-none focus:border-primary"
                />
              </div>
            )}

            <div>
              <label className="block font-label-md text-label-md text-primary mb-1">Email Address</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@domain.com"
                className="w-full px-3.5 py-2.5 rounded-lg bg-surface border border-outline-variant/60 text-primary focus:outline-none focus:border-primary"
              />
            </div>

            <div>
              <label className="block font-label-md text-label-md text-primary mb-1">Password</label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                className="w-full px-3.5 py-2.5 rounded-lg bg-surface border border-outline-variant/60 text-primary focus:outline-none focus:border-primary"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="mt-2 w-full py-3 rounded-xl bg-primary text-on-primary font-label-md text-label-md hover:bg-primary-container transition-all shadow-sm disabled:opacity-60"
            >
              {submitting ? 'Authenticating...' : mode === 'login' ? 'Sign In to LifeOS' : 'Create Workspace'}
            </button>
          </form>

          <div className="mt-6 pt-6 border-t border-outline-variant/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <span className="font-meta-italic text-meta-italic text-on-surface-variant">
              Want to explore with curated starter data?
            </span>
            <button
              type="button"
              onClick={handleDemo}
              disabled={submitting}
              className="px-4 py-2 rounded-lg bg-secondary-container text-on-secondary-container font-label-md text-label-md hover:opacity-90 transition-opacity"
            >
              Try Demo Sanctuary
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
