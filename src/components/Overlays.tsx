import React, { useEffect, useState } from 'react';
import { CheckCircle2, Info, AlertCircle, X } from 'lucide-react';
import { useAcademy } from '../context/AcademyContext';
import { Subscriber } from '../types';

export function SubscribeModal() {
  const {
    subscribeModalOpen,
    setSubscribeModalOpen,
    addSubscriber,
    mySubscription,
    user,
    state,
  } = useAcademy();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [trackPreference, setTrackPreference] =
    useState<Subscriber['trackPreference']>('Both Tracks');
  const [plan, setPlan] = useState<Subscriber['plan']>('Open Access');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (subscribeModalOpen) {
      setSubmitted(false);
      setError('');
      setName(mySubscription?.name || user?.displayName || '');
      setEmail(mySubscription?.email || user?.email || '');
      if (mySubscription) {
        setTrackPreference(mySubscription.trackPreference);
        setPlan(mySubscription.plan);
      }
    }
  }, [subscribeModalOpen, mySubscription, user]);

  useEffect(() => {
    if (!subscribeModalOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSubscribeModalOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [subscribeModalOpen, setSubscribeModalOpen]);

  if (!subscribeModalOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      const result = await addSubscriber({ name, email, trackPreference, plan });
      if (!result.ok) {
        setError(result.error || 'Please check your details.');
        return;
      }
      setSubmitted(true);
    } finally {
      setSaving(false);
    }
  };

  const handleClose = () => {
    setSubmitted(false);
    setError('');
    setSubscribeModalOpen(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="subscribe-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
    >
      <div className="w-full max-w-md rounded-xl border border-[#222935] bg-[#11151B] p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-4 mb-5">
          <div>
            <h2 id="subscribe-modal-title" className="font-display text-xl font-semibold text-[#F1F5F9]">
              {mySubscription ? 'Your Subscription' : `Subscribe to ${state.profile.schoolName}`}
            </h2>
            <p className="mt-1 text-sm text-[#94A3B8]">
              {user
                ? 'Choose your track preference and plan tier to sync with your account.'
                : 'Sign in with Google when submitting to save your spot across devices.'}
            </p>
          </div>
          <button
            type="button"
            aria-label="Close subscribe dialog"
            onClick={handleClose}
            className="rounded-lg p-2 text-[#94A3B8] hover:bg-[#171C24] hover:text-[#F1F5F9] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {submitted ? (
          <div className="rounded-lg border border-[#22A06B]/40 bg-[#22A06B]/10 p-5 text-center">
            <CheckCircle2 className="w-8 h-8 text-[#22A06B] mx-auto mb-2" />
            <p className="text-base font-semibold text-[#F1F5F9]">Subscription saved</p>
            <p className="mt-1 text-sm text-[#94A3B8]">
              Your preference is stored in Joat Wix cloud. You can update it anytime.
            </p>
            <button
              type="button"
              onClick={handleClose}
              className="mt-4 w-full rounded-lg bg-[#E5A93B] px-4 py-2.5 text-sm font-semibold text-[#090B0E] hover:bg-[#F0B94E] cursor-pointer"
            >
              Continue Learning
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="modal-sub-name" className="block text-xs font-medium text-[#94A3B8] mb-1.5">
                Full name
              </label>
              <input
                id="modal-sub-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Samuel Kato"
                className="w-full rounded-lg border border-[#222935] bg-[#090B0E] px-3.5 py-2.5 text-sm text-[#F1F5F9] placeholder-[#64748B] focus:border-[#E5A93B] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="modal-sub-email" className="block text-xs font-medium text-[#94A3B8] mb-1.5">
                Email address
              </label>
              <input
                id="modal-sub-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-lg border border-[#222935] bg-[#090B0E] px-3.5 py-2.5 text-sm text-[#F1F5F9] placeholder-[#64748B] focus:border-[#E5A93B] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="modal-sub-track" className="block text-xs font-medium text-[#94A3B8] mb-1.5">
                  Learning track
                </label>
                <select
                  id="modal-sub-track"
                  value={trackPreference}
                  onChange={(e) => setTrackPreference(e.target.value as Subscriber['trackPreference'])}
                  className="w-full rounded-lg border border-[#222935] bg-[#090B0E] px-3 py-2.5 text-sm text-[#F1F5F9] focus:border-[#E5A93B] focus:outline-none"
                >
                  <option value="Both Tracks">Both Tracks</option>
                  <option value="How to Program">How to Program</option>
                  <option value="Website Building">Website Building</option>
                </select>
              </div>
              <div>
                <label htmlFor="modal-sub-plan" className="block text-xs font-medium text-[#94A3B8] mb-1.5">
                  Subscription tier
                </label>
                <select
                  id="modal-sub-plan"
                  value={plan}
                  onChange={(e) => setPlan(e.target.value as Subscriber['plan'])}
                  className="w-full rounded-lg border border-[#222935] bg-[#090B0E] px-3 py-2.5 text-sm text-[#F1F5F9] focus:border-[#E5A93B] focus:outline-none"
                >
                  <option value="Open Access">Open Access (Free)</option>
                  <option value="Weekly Digest">Weekly Digest</option>
                  <option value="Cohort Waitlist">Cohort Waitlist</option>
                </select>
              </div>
            </div>

            {error && (
              <p role="alert" className="text-xs font-medium text-[#E05252]">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={saving}
              className="w-full rounded-lg bg-[#E5A93B] px-4 py-2.5 text-sm font-semibold text-[#090B0E] hover:bg-[#F0B94E] disabled:opacity-60 transition-colors duration-150 cursor-pointer"
            >
              {saving
                ? 'Saving...'
                : mySubscription
                ? 'Update Subscription'
                : user
                ? 'Save Subscription'
                : 'Sign In & Subscribe'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

export function ToastContainer() {
  const { toasts, dismissToast } = useAcademy();
  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="no-print fixed bottom-5 right-5 z-50 flex flex-col gap-2.5 max-w-sm w-[calc(100vw-2.5rem)]"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className="flex items-start gap-3 rounded-xl border border-[#222935] bg-[#11151B] px-4 py-3 shadow-xl"
        >
          {toast.tone === 'success' && <CheckCircle2 className="w-4 h-4 text-[#22A06B] mt-0.5 shrink-0" />}
          {toast.tone === 'info' && <Info className="w-4 h-4 text-[#E5A93B] mt-0.5 shrink-0" />}
          {toast.tone === 'error' && <AlertCircle className="w-4 h-4 text-[#E05252] mt-0.5 shrink-0" />}
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-[#F1F5F9]">{toast.title}</p>
            {toast.detail && <p className="text-xs text-[#94A3B8] mt-0.5">{toast.detail}</p>}
          </div>
          <button
            type="button"
            aria-label="Dismiss notification"
            onClick={() => dismissToast(toast.id)}
            className="text-[#64748B] hover:text-[#F1F5F9] p-0.5 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
}

export function Footer() {
  const { state, navigate, setSubscribeModalOpen } = useAcademy();
  return (
    <footer className="no-print border-t border-[#222935] bg-[#090B0E] mt-16 md:mt-20">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 py-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <span className="font-display text-lg font-semibold text-[#F1F5F9]">
            {state.profile.schoolName}
          </span>
          <p className="mt-1 text-xs text-[#94A3B8]">
            Led by {state.profile.instructorName} · {state.profile.schoolNotice}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-6 text-sm text-[#94A3B8]">
          <button
            type="button"
            onClick={() => navigate('courses', { trackFilter: 'programming' })}
            className="hover:text-[#F1F5F9] transition-colors cursor-pointer whitespace-nowrap"
          >
            Programming Track
          </button>
          <button
            type="button"
            onClick={() => navigate('courses', { trackFilter: 'websites' })}
            className="hover:text-[#F1F5F9] transition-colors cursor-pointer whitespace-nowrap"
          >
            Website Track
          </button>
          <button
            type="button"
            onClick={() => navigate('playground')}
            className="hover:text-[#F1F5F9] transition-colors cursor-pointer whitespace-nowrap"
          >
            Code Playground
          </button>
          <button
            type="button"
            onClick={() => navigate('studio')}
            className="hover:text-[#F1F5F9] transition-colors cursor-pointer whitespace-nowrap"
          >
            Instructor Studio
          </button>
          <button
            type="button"
            onClick={() => setSubscribeModalOpen(true)}
            className="text-[#E5A93B] hover:text-[#F0B94E] font-medium cursor-pointer whitespace-nowrap"
          >
            Subscribe
          </button>
        </div>
      </div>
    </footer>
  );
}
