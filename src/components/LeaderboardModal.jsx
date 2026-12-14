import React from 'react';
import { Award, Star, Trophy, X } from 'lucide-react';
import { getMentorLeaderboard } from '../engine/skillswap.js';

export default function LeaderboardModal({ state, onClose }) {
  const rows = getMentorLeaderboard(state);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="leaderboard-title"
    >
      <div className="w-full max-w-lg overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-900">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-100 text-amber-600 dark:bg-amber-950 dark:text-amber-400">
              <Trophy className="h-5 w-5" />
            </div>
            <div>
              <h2
                id="leaderboard-title"
                className="text-base font-extrabold text-slate-900 dark:text-white"
              >
                Top Mentors Leaderboard
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Ranked by completed teaching sessions &amp; average rating
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close leaderboard"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="divide-y divide-slate-100 p-4 dark:divide-slate-800">
          {rows.map((row, index) => (
            <div
              key={row.member.id}
              className="flex items-center justify-between gap-3 py-3 first:pt-1 last:pb-1"
            >
              <div className="flex items-center gap-3">
                <span
                  className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-extrabold ${
                    index === 0
                      ? 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300'
                      : index === 1
                      ? 'bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-200'
                      : index === 2
                      ? 'bg-orange-100 text-orange-700 dark:bg-orange-950 dark:text-orange-300'
                      : 'text-slate-400'
                  }`}
                >
                  #{index + 1}
                </span>

                <span
                  className={`flex h-9 w-9 items-center justify-center rounded-full text-xs font-bold text-white ${row.member.avatarColor}`}
                >
                  {row.member.initials}
                </span>

                <div>
                  <p className="text-sm font-bold text-slate-900 dark:text-white">
                    {row.member.name}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {row.offerCount} offers • {row.totalCreditsEarned} cr earned
                  </p>
                </div>
              </div>

              <div className="text-right">
                <p className="inline-flex items-center gap-1 text-sm font-extrabold text-indigo-700 dark:text-indigo-400">
                  <Award className="h-4 w-4" />
                  {row.completedSessions} completed
                </p>
                <p className="flex items-center justify-end gap-1 text-xs font-semibold text-slate-600 dark:text-slate-400">
                  <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                  {row.avgRating > 0 ? row.avgRating.toFixed(1) : 'New'}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
