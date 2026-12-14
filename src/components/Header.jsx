import React from 'react';
import {
  BookOpen,
  Briefcase,
  CalendarCheck,
  Coins,
  Moon,
  RotateCcw,
  Sparkles,
  Sun,
  Trophy,
  Wallet,
} from 'lucide-react';
import { ROLL_NUMBER } from '../engine/seedData.js';
import { getMemberBalance } from '../engine/skillswap.js';

const NAV_ITEMS = [
  { id: 'marketplace', label: 'Marketplace', icon: BookOpen },
  { id: 'wallet', label: 'Credit Wallet', icon: Wallet },
  { id: 'sessions', label: 'My Sessions', icon: CalendarCheck },
  { id: 'mentor', label: 'Mentor Desk', icon: Briefcase },
];

export default function Header({
  state,
  activeTab,
  onSelectTab,
  onSwitchMember,
  onResetDemo,
  onOpenLeaderboard,
  darkMode,
  onToggleDarkMode,
  activeBookingCount,
  pendingMentorCount,
}) {
  const currentMember = state.members.find((m) => m.id === state.currentMemberId);
  const currentBalance = getMemberBalance(state, state.currentMemberId);

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 backdrop-blur dark:border-slate-800 dark:bg-slate-900/95">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Top Row: Brand + Roll Number + Member Switcher + Utilities */}
        <div className="flex flex-wrap items-center justify-between gap-3 py-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => onSelectTab('marketplace')}
              className="flex items-center gap-2.5 text-left focus:outline-none"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm shadow-indigo-500/30">
                <Sparkles className="h-5 w-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-lg font-extrabold tracking-tight text-slate-900 dark:text-white">
                    SkillSwap
                  </span>
                  <span className="inline-flex items-center rounded-full border border-indigo-200 bg-indigo-50 px-2.5 py-0.5 text-xs font-bold text-indigo-700 dark:border-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                    Roll No. {ROLL_NUMBER}
                  </span>
                </div>
                <p className="hidden text-xs text-slate-500 sm:block dark:text-slate-400">
                  Peer Skill Exchange &amp; Time-Credit Platform
                </p>
              </div>
            </button>
          </div>

          {/* Right Controls: Member Switcher, Live Balance, Leaderboard, Dark Mode, Reset */}
          <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
            <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-800">
              {currentMember && (
                <span
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white ${currentMember.avatarColor}`}
                >
                  {currentMember.initials}
                </span>
              )}
              <div className="flex flex-col">
                <label
                  htmlFor="member-switcher"
                  className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400"
                >
                  Active Member
                </label>
                <select
                  id="member-switcher"
                  value={state.currentMemberId}
                  onChange={(e) => onSwitchMember(e.target.value)}
                  className="cursor-pointer bg-transparent pr-1 text-sm font-semibold text-slate-900 focus:outline-none dark:text-white"
                >
                  {state.members.map((m) => (
                    <option
                      key={m.id}
                      value={m.id}
                      className="bg-white text-slate-900 dark:bg-slate-800 dark:text-white"
                    >
                      {m.name} ({getMemberBalance(state, m.id)} cr)
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onSelectTab('wallet')}
              title="View Credit Wallet"
              className="flex items-center gap-1.5 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-sm font-bold text-amber-800 transition hover:bg-amber-100 dark:border-amber-800/70 dark:bg-amber-950/60 dark:text-amber-300 dark:hover:bg-amber-900/60"
            >
              <Coins className="h-4 w-4 text-amber-500" />
              <span>{currentBalance}</span>
              <span className="hidden text-xs font-medium sm:inline">credits</span>
            </button>

            <button
              type="button"
              onClick={onOpenLeaderboard}
              title="Top Mentors Leaderboard"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <Trophy className="h-4 w-4 text-amber-500" />
              <span className="hidden md:inline">Leaderboard</span>
            </button>

            <button
              type="button"
              onClick={onToggleDarkMode}
              aria-label="Toggle dark mode"
              title={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
              className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white p-2 text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              {darkMode ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4" />}
            </button>

            <button
              type="button"
              onClick={onResetDemo}
              title="Restore initial demo data"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs font-semibold text-slate-700 transition hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-rose-700 dark:hover:bg-rose-950/60 dark:hover:text-rose-300"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Reset Demo</span>
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav aria-label="Primary modules" className="-mb-px flex gap-1 overflow-x-auto pb-0.5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            const badge =
              item.id === 'sessions'
                ? activeBookingCount
                : item.id === 'mentor'
                ? pendingMentorCount
                : null;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`group flex shrink-0 items-center gap-2 border-b-2 px-4 py-2.5 text-sm font-semibold transition ${
                  isActive
                    ? 'border-indigo-600 text-indigo-600 dark:border-indigo-400 dark:text-indigo-400'
                    : 'border-transparent text-slate-600 hover:border-slate-300 hover:text-slate-900 dark:text-slate-400 dark:hover:border-slate-600 dark:hover:text-slate-200'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{item.label}</span>
                {badge !== null && badge > 0 && (
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[11px] font-bold ${
                      isActive
                        ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/70 dark:text-indigo-300'
                        : 'bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-200'
                    }`}
                  >
                    {badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
