import React, { useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, X } from 'lucide-react';
import { ROLL_NUMBER } from './engine/seedData.js';
import {
  bookSession,
  cancelSession,
  completeSession,
  createOffer,
  getActiveLearnerBookings,
  getMentorBookings,
  loadState,
  rateSession,
  resetDemoState,
  saveState,
} from './engine/skillswap.js';
import Header from './components/Header.jsx';
import MarketplaceView from './components/MarketplaceView.jsx';
import BookingModal from './components/BookingModal.jsx';
import WalletView from './components/WalletView.jsx';
import MySessionsView from './components/MySessionsView.jsx';
import MentorDeskView from './components/MentorDeskView.jsx';
import LeaderboardModal from './components/LeaderboardModal.jsx';

const THEME_KEY = 'skillswap_theme_v1';

export default function App() {
  const [state, setState] = useState(() => loadState());
  const [activeTab, setActiveTab] = useState('marketplace');
  const [selectedOfferId, setSelectedOfferId] = useState(null);
  const [showLeaderboard, setShowLeaderboard] = useState(false);
  const [toast, setToast] = useState(null);
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [darkMode, setDarkMode] = useState(() => {
    if (typeof window === 'undefined') return false;
    return window.localStorage.getItem(THEME_KEY) === 'dark';
  });

  // Persist app state on every change
  useEffect(() => {
    saveState(state);
  }, [state]);

  // Keep real-time clock fresh every 30 seconds for live 2-hr / start-time checks
  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 30_000);
    return () => window.clearInterval(id);
  }, []);

  // Sync dark mode class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
      window.localStorage.setItem(THEME_KEY, 'dark');
    } else {
      root.classList.remove('dark');
      window.localStorage.setItem(THEME_KEY, 'light');
    }
  }, [darkMode]);

  // Auto-dismiss toast after 6s
  useEffect(() => {
    if (!toast) return undefined;
    const timer = window.setTimeout(() => setToast(null), 6000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const notify = (type, message) => {
    setToast({ id: Date.now(), type, message });
  };

  const handleSwitchMember = (memberId) => {
    setState((prev) => ({ ...prev, currentMemberId: memberId }));
    const member = state.members.find((m) => m.id === memberId);
    setSelectedOfferId(null);
    setNowMs(Date.now());
    if (member) {
      notify('success', `Switched active member to ${member.name}.`);
    }
  };

  const handleResetDemo = () => {
    const fresh = resetDemoState();
    setState(fresh);
    setSelectedOfferId(null);
    setActiveTab('marketplace');
    setNowMs(Date.now());
    notify('success', 'Demo data restored to starting state (10 credits per new member).');
  };

  const handleSelfBookAttempt = (offer) => {
    const res = bookSession(
      state,
      {
        learnerId: state.currentMemberId,
        offerId: offer.id,
        slotId: offer.slots[0]?.id,
      },
      Date.now()
    );
    notify('error', res.error || 'Cannot book your own offer.');
  };

  const handleConfirmBooking = (offerId, slotId) => {
    const ts = Date.now();
    setNowMs(ts);
    const res = bookSession(
      state,
      {
        learnerId: state.currentMemberId,
        offerId,
        slotId,
      },
      ts
    );

    if (!res.ok) {
      notify('error', res.error);
      return res;
    }

    setState(res.state);
    notify('success', res.message);
    return res;
  };

  const handleCancelSession = (bookingId) => {
    const ts = Date.now();
    setNowMs(ts);
    const res = cancelSession(
      state,
      {
        learnerId: state.currentMemberId,
        bookingId,
      },
      ts
    );

    if (!res.ok) {
      notify('error', res.error);
      return;
    }

    setState(res.state);
    notify('success', res.message);
  };

  const handleRateSession = (bookingId, rating) => {
    const res = rateSession(state, {
      learnerId: state.currentMemberId,
      bookingId,
      rating,
    });

    if (!res.ok) {
      notify('error', res.error);
      return;
    }

    setState(res.state);
    notify('success', res.message);
  };

  const handleCompleteSession = (bookingId) => {
    const ts = Date.now();
    setNowMs(ts);
    const res = completeSession(
      state,
      {
        mentorId: state.currentMemberId,
        bookingId,
      },
      ts
    );

    if (!res.ok) {
      notify('error', res.error);
      return;
    }

    setState(res.state);
    notify('success', res.message);
  };

  const handleCreateOffer = (formData) => {
    const ts = Date.now();
    setNowMs(ts);
    const res = createOffer(
      state,
      {
        mentorId: state.currentMemberId,
        ...formData,
      },
      ts
    );

    if (!res.ok) {
      notify('error', res.error);
      return res;
    }

    setState(res.state);
    notify('success', res.message);
    return res;
  };

  const selectedOffer = selectedOfferId
    ? state.offers.find((o) => o.id === selectedOfferId) || null
    : null;

  const activeBookingCount = getActiveLearnerBookings(state, state.currentMemberId).length;
  const pendingMentorCount = getMentorBookings(state, state.currentMemberId).filter(
    (b) => b.status === 'Booked'
  ).length;

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900 transition-colors dark:bg-slate-950 dark:text-slate-100">
      <Header
        state={state}
        activeTab={activeTab}
        onSelectTab={(tab) => {
          setActiveTab(tab);
          setNowMs(Date.now());
        }}
        onSwitchMember={handleSwitchMember}
        onResetDemo={handleResetDemo}
        onOpenLeaderboard={() => setShowLeaderboard(true)}
        darkMode={darkMode}
        onToggleDarkMode={() => setDarkMode((d) => !d)}
        activeBookingCount={activeBookingCount}
        pendingMentorCount={pendingMentorCount}
      />

      {/* Global Toast Notification */}
      {toast && (
        <div className="mx-auto mt-4 w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div
            role={toast.type === 'error' ? 'alert' : 'status'}
            className={`flex items-start justify-between gap-3 rounded-xl border px-4 py-3 text-sm font-medium shadow-sm ${
              toast.type === 'error'
                ? 'border-rose-300 bg-rose-50 text-rose-900 dark:border-rose-800 dark:bg-rose-950/70 dark:text-rose-200'
                : 'border-emerald-300 bg-emerald-50 text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-200'
            }`}
          >
            <div className="flex items-start gap-2.5">
              {toast.type === 'error' ? (
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" />
              ) : (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
              )}
              <span>{toast.message}</span>
            </div>
            <button
              type="button"
              onClick={() => setToast(null)}
              aria-label="Dismiss notification"
              className="rounded p-0.5 opacity-70 hover:opacity-100"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* Main Active Module */}
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
        {activeTab === 'marketplace' && (
          <MarketplaceView
            state={state}
            nowMs={nowMs}
            onSelectOffer={(offer) => setSelectedOfferId(offer.id)}
            onSelfBookAttempt={handleSelfBookAttempt}
          />
        )}

        {activeTab === 'wallet' && <WalletView state={state} onNotify={notify} />}

        {activeTab === 'sessions' && (
          <MySessionsView
            state={state}
            nowMs={nowMs}
            onCancelSession={handleCancelSession}
            onRateSession={handleRateSession}
            onBrowseMarketplace={() => setActiveTab('marketplace')}
          />
        )}

        {activeTab === 'mentor' && (
          <MentorDeskView
            state={state}
            nowMs={nowMs}
            onCreateOffer={handleCreateOffer}
            onCompleteSession={handleCompleteSession}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white py-4 text-xs text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 sm:px-6 lg:px-8">
          <p className="font-semibold text-slate-700 dark:text-slate-300">
            SkillSwap • Roll No. {ROLL_NUMBER} • Teach 1 hr, Learn 1 hr, Keep every credit honest.
          </p>
          <p>Data saved automatically in browser localStorage.</p>
        </div>
      </footer>

      {/* Modals */}
      {selectedOffer && (
        <BookingModal
          state={state}
          offer={selectedOffer}
          nowMs={nowMs}
          onClose={() => setSelectedOfferId(null)}
          onConfirmBooking={handleConfirmBooking}
          onNavigateTab={(tab) => setActiveTab(tab)}
        />
      )}

      {showLeaderboard && (
        <LeaderboardModal state={state} onClose={() => setShowLeaderboard(false)} />
      )}
    </div>
  );
}
