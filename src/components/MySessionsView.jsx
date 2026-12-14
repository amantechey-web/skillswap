import React, { useMemo, useState } from 'react';
import {
  Ban,
  Calendar,
  CalendarDays,
  CheckCircle2,
  Clock,
  Coins,
  List,
  Star,
} from 'lucide-react';
import { MAX_ACTIVE_BOOKINGS } from '../engine/seedData.js';
import {
  getActiveLearnerBookings,
  getLearnerBookings,
  getMemberById,
  previewCancellationRefund,
} from '../engine/skillswap.js';
import {
  formatDateTime,
  formatRelativeTiming,
  formatShortDate,
  formatTimeOnly,
  statusBadgeClass,
} from '../utils/formatters.js';

export default function MySessionsView({
  state,
  nowMs,
  onCancelSession,
  onRateSession,
  onBrowseMarketplace,
}) {
  const [viewMode, setViewMode] = useState('list'); // 'list' | 'calendar'
  const [statusFilter, setStatusFilter] = useState('All');
  const [draftRatings, setDraftRatings] = useState({});

  const allBookings = useMemo(
    () => getLearnerBookings(state, state.currentMemberId),
    [state]
  );
  const activeCount = getActiveLearnerBookings(state, state.currentMemberId).length;

  const filteredBookings = useMemo(() => {
    if (statusFilter === 'All') return allBookings;
    return allBookings.filter((b) => b.status === statusFilter);
  }, [allBookings, statusFilter]);

  // Group bookings by calendar date for Calendar View
  const groupedByDate = useMemo(() => {
    const groups = new Map();
    for (const b of filteredBookings) {
      const key = new Date(b.startTime).toDateString();
      if (!groups.has(key)) {
        groups.set(key, {
          dateLabel: formatShortDate(b.startTime),
          items: [],
        });
      }
      groups.get(key).items.push(b);
    }
    return Array.from(groups.values());
  }, [filteredBookings]);

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <section className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center dark:border-slate-800 dark:bg-slate-900">
        <div>
          <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
            My Learning Sessions
          </h2>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Track bookings, cancel under the 2-hour refund policy, and rate completed sessions once.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <span
            className={`rounded-xl border px-3 py-1.5 text-xs font-bold ${
              activeCount >= MAX_ACTIVE_BOOKINGS
                ? 'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-800 dark:bg-rose-950/60 dark:text-rose-300'
                : 'border-indigo-200 bg-indigo-50 text-indigo-700 dark:border-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-300'
            }`}
          >
            Active Bookings: {activeCount} / {MAX_ACTIVE_BOOKINGS}
          </span>

          {/* View Switcher: List / Calendar */}
          <div className="inline-flex rounded-xl border border-slate-200 bg-slate-100 p-0.5 dark:border-slate-700 dark:bg-slate-800">
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                viewMode === 'list'
                  ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-700 dark:text-white'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              <List className="h-3.5 w-3.5" /> List
            </button>
            <button
              type="button"
              onClick={() => setViewMode('calendar')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                viewMode === 'calendar'
                  ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-700 dark:text-white'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              <CalendarDays className="h-3.5 w-3.5" /> Calendar
            </button>
          </div>
        </div>
      </section>

      {/* Status Filter Pills */}
      <div className="flex flex-wrap items-center gap-2">
        {['All', 'Booked', 'Completed', 'Cancelled'].map((status) => {
          const count =
            status === 'All'
              ? allBookings.length
              : allBookings.filter((b) => b.status === status).length;
          return (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(status)}
              className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition ${
                statusFilter === status
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
              }`}
            >
              {status} ({count})
            </button>
          );
        })}
      </div>

      {/* Empty State */}
      {filteredBookings.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center dark:border-slate-700 dark:bg-slate-900">
          <Calendar className="h-10 w-10 text-slate-300 dark:text-slate-600" />
          <h3 className="mt-3 text-base font-bold text-slate-900 dark:text-white">
            {allBookings.length === 0
              ? 'No sessions booked yet'
              : `No ${statusFilter.toLowerCase()} sessions`}
          </h3>
          <p className="mt-1 max-w-sm text-sm text-slate-500 dark:text-slate-400">
            {allBookings.length === 0
              ? 'Explore the Skill Marketplace and book an open time slot using your time credits.'
              : 'Switch the status filter above to see your other sessions.'}
          </p>
          {allBookings.length === 0 && (
            <button
              type="button"
              onClick={onBrowseMarketplace}
              className="mt-4 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              Browse Marketplace
            </button>
          )}
        </div>
      ) : viewMode === 'calendar' ? (
        /* Calendar View */
        <div className="space-y-4">
          {groupedByDate.map((group) => (
            <div
              key={group.dateLabel}
              className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="border-b border-slate-100 bg-slate-50 px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-slate-600 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-300">
                {group.dateLabel}
              </div>
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {group.items.map((booking) => {
                  const mentor = getMemberById(state, booking.mentorId);
                  return (
                    <div
                      key={booking.id}
                      className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5"
                    >
                      <div className="flex items-center gap-4">
                        <div className="w-20 shrink-0 rounded-lg bg-indigo-50 px-2.5 py-1.5 text-center dark:bg-indigo-950/60">
                          <p className="text-xs font-extrabold text-indigo-700 dark:text-indigo-300">
                            {formatTimeOnly(booking.startTime)}
                          </p>
                          <p className="text-[10px] text-indigo-500 dark:text-indigo-400">
                            {booking.duration}m
                          </p>
                        </div>
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono text-xs font-bold text-slate-500 dark:text-slate-400">
                              {booking.id}
                            </span>
                            <span
                              className={`rounded-full border px-2 py-0.5 text-[11px] font-bold ${statusBadgeClass(
                                booking.status
                              )}`}
                            >
                              {booking.status}
                            </span>
                          </div>
                          <p className="mt-0.5 text-sm font-bold text-slate-900 dark:text-white">
                            {booking.skillTitle}
                          </p>
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            Mentor: {mentor?.name} • {booking.creditCost} cr
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setViewMode('list')}
                        className="text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
                      >
                        Manage in List →
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      ) : (
        /* Detailed List View */
        <div className="space-y-3.5">
          {filteredBookings.map((booking) => {
            const mentor = getMemberById(state, booking.mentorId);
            const refundPreview = previewCancellationRefund(booking, nowMs);
            const selectedStars = draftRatings[booking.id] || 0;

            return (
              <article
                key={booking.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
                  {/* Left: Session Info */}
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-xs font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                        {booking.id}
                      </span>
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-xs font-bold ${statusBadgeClass(
                          booking.status
                        )}`}
                      >
                        {booking.status}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-md bg-amber-50 px-2 py-0.5 text-xs font-bold text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
                        <Coins className="h-3 w-3 text-amber-500" />
                        {booking.creditCost} {booking.creditCost === 1 ? 'credit' : 'credits'}
                      </span>
                    </div>

                    <h3 className="text-base font-bold text-slate-900 dark:text-white">
                      {booking.skillTitle}
                    </h3>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600 dark:text-slate-400">
                      <span>
                        Mentor:{' '}
                        <strong className="text-slate-800 dark:text-slate-200">
                          {mentor?.name}
                        </strong>
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5 text-slate-400" />
                        {formatDateTime(booking.startTime)}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5 text-slate-400" />
                        {booking.duration} mins ({formatRelativeTiming(booking.startTime, nowMs)})
                      </span>
                    </div>
                  </div>

                  {/* Right: Actions based on Status */}
                  <div className="flex flex-col items-start gap-2 lg:items-end">
                    {booking.status === 'Booked' && (
                      <>
                        <div
                          className={`rounded-lg px-2.5 py-1 text-xs font-semibold ${
                            refundPreview.isFullRefund
                              ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                              : 'bg-amber-50 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                          }`}
                        >
                          Cancel now → Refund {refundPreview.refundAmount} / {booking.creditCost} cr (
                          {refundPreview.isFullRefund ? '100%, ≥ 2h' : '50% rounded down, < 2h'})
                        </div>
                        <button
                          type="button"
                          onClick={() => onCancelSession(booking.id)}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-rose-300 bg-rose-50 px-4 py-2 text-xs font-bold text-rose-700 transition hover:bg-rose-100 dark:border-rose-800 dark:bg-rose-950/60 dark:text-rose-300 dark:hover:bg-rose-900/60"
                        >
                          <Ban className="h-3.5 w-3.5" />
                          Cancel Session
                        </button>
                      </>
                    )}

                    {booking.status === 'Cancelled' && (
                      <div className="rounded-xl border border-rose-200/80 bg-rose-50/70 px-3.5 py-2 text-xs text-rose-800 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300">
                        <p className="font-bold">
                          Refunded {booking.refundAmount ?? 0} of {booking.creditCost} credit
                          {booking.creditCost === 1 ? '' : 's'}
                        </p>
                        <p className="text-[11px] opacity-80">
                          Cancelled {formatDateTime(booking.cancelledAt)} • Slot reopened
                        </p>
                      </div>
                    )}

                    {booking.status === 'Completed' && (
                      <div className="flex flex-col items-start gap-2 lg:items-end">
                        {booking.rating !== null && booking.rating !== undefined ? (
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              Rated {booking.rating} / 5 ★
                            </span>
                            <button
                              type="button"
                              onClick={() => onRateSession(booking.id, booking.rating)}
                              className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-[11px] font-semibold text-slate-500 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-slate-800"
                              title="Second rating is blocked by system rules"
                            >
                              Already Rated
                            </button>
                          </div>
                        ) : (
                          <div className="flex flex-wrap items-center gap-2 rounded-xl border border-amber-200 bg-amber-50/70 p-2.5 dark:border-amber-800/70 dark:bg-amber-950/30">
                            <span className="text-xs font-semibold text-amber-900 dark:text-amber-200">
                              Rate session:
                            </span>
                            <div className="flex items-center gap-0.5" role="group" aria-label="Star rating">
                              {[1, 2, 3, 4, 5].map((star) => (
                                <button
                                  key={star}
                                  type="button"
                                  aria-label={`Rate ${star} stars`}
                                  onClick={() =>
                                    setDraftRatings((prev) => ({ ...prev, [booking.id]: star }))
                                  }
                                  className="p-0.5 transition hover:scale-110"
                                >
                                  <Star
                                    className={`h-5 w-5 ${
                                      star <= selectedStars
                                        ? 'fill-amber-400 text-amber-400'
                                        : 'text-slate-300 dark:text-slate-600'
                                    }`}
                                  />
                                </button>
                              ))}
                            </div>
                            <button
                              type="button"
                              onClick={() => onRateSession(booking.id, selectedStars)}
                              className="rounded-lg bg-amber-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-amber-700"
                            >
                              Submit Rating
                            </button>
                          </div>
                        )}
                        <span className="text-[11px] text-slate-400">
                          Completed sessions cannot be cancelled.
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
