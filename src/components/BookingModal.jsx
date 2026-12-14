import React, { useState } from 'react';
import {
  AlertTriangle,
  Calendar,
  CheckCircle2,
  Clock,
  Coins,
  Lock,
  X,
} from 'lucide-react';
import { FULL_REFUND_WINDOW_MS, MAX_ACTIVE_BOOKINGS } from '../engine/seedData.js';
import {
  getActiveLearnerBookings,
  getMemberBalance,
  getMemberById,
} from '../engine/skillswap.js';
import {
  formatDateTime,
  formatRelativeTiming,
  levelBadgeClass,
} from '../utils/formatters.js';

export default function BookingModal({
  state,
  offer,
  nowMs,
  onClose,
  onConfirmBooking,
  onNavigateTab,
}) {
  const [selectedSlotId, setSelectedSlotId] = useState(() => {
    const firstOpen = offer.slots
      .filter((s) => !s.bookedByBookingId && new Date(s.startTime).getTime() > nowMs)
      .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime())[0];
    return firstOpen ? firstOpen.id : offer.slots[0]?.id || '';
  });
  const [errorMsg, setErrorMsg] = useState('');
  const [confirmedBooking, setConfirmedBooking] = useState(null);

  const mentor = getMemberById(state, offer.mentorId);
  const currentMember = getMemberById(state, state.currentMemberId);
  const balance = getMemberBalance(state, state.currentMemberId);
  const activeCount = getActiveLearnerBookings(state, state.currentMemberId).length;

  const sortedSlots = [...offer.slots].sort(
    (a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime()
  );

  const handleBook = () => {
    setErrorMsg('');
    if (!selectedSlotId) {
      setErrorMsg('Please select a time slot first.');
      return;
    }
    const result = onConfirmBooking(offer.id, selectedSlotId);
    if (!result.ok) {
      setErrorMsg(result.error);
    } else {
      setConfirmedBooking(result.booking);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-modal-title"
    >
      <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-900">
        {/* Modal Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-6 py-4 dark:border-slate-800">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                {offer.category}
              </span>
              <span
                className={`rounded-md border px-2 py-0.5 text-xs font-semibold ${levelBadgeClass(
                  offer.level
                )}`}
              >
                {offer.level}
              </span>
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {offer.duration} mins
              </span>
            </div>
            <h2
              id="booking-modal-title"
              className="mt-1.5 text-lg font-extrabold text-slate-900 dark:text-white"
            >
              {offer.title}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Mentor: <strong className="text-slate-700 dark:text-slate-200">{mentor?.name}</strong>
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="space-y-5 p-6">
          {confirmedBooking ? (
            <div className="space-y-5 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-400">
                <CheckCircle2 className="h-8 w-8" />
              </div>
              <div>
                <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">
                  Session Booked!
                </h3>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                  Credits were deducted immediately and recorded in your wallet ledger.
                </p>
              </div>

              <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 text-left dark:border-emerald-900 dark:bg-emerald-950/40">
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">Unique Booking ID</p>
                    <p className="font-mono text-base font-bold text-emerald-700 dark:text-emerald-300">
                      {confirmedBooking.id}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">Credits Deducted</p>
                    <p className="font-bold text-slate-900 dark:text-white">
                      -{confirmedBooking.creditCost} credits
                    </p>
                  </div>
                  <div className="col-span-2">
                    <p className="text-xs text-slate-500 dark:text-slate-400">Scheduled Time</p>
                    <p className="font-semibold text-slate-900 dark:text-white">
                      {formatDateTime(confirmedBooking.startTime)} ({confirmedBooking.duration} mins)
                    </p>
                  </div>
                  <div className="col-span-2">
                    <p className="text-xs text-slate-500 dark:text-slate-400">Updated Balance</p>
                    <p className="font-semibold text-slate-900 dark:text-white">
                      {getMemberBalance(state, state.currentMemberId)} credits remaining
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap justify-center gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onNavigateTab('sessions');
                  }}
                  className="rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
                >
                  View in My Sessions
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onNavigateTab('wallet');
                  }}
                  className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                >
                  Check Ledger
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-500 hover:text-slate-800 dark:text-slate-400"
                >
                  Close
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* Cost & Learner Status Summary */}
              <div className="grid grid-cols-3 gap-2.5 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-center dark:border-slate-800 dark:bg-slate-800/60">
                <div>
                  <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    Session Cost
                  </p>
                  <p className="mt-0.5 flex items-center justify-center gap-1 text-base font-extrabold text-amber-700 dark:text-amber-300">
                    <Coins className="h-4 w-4 text-amber-500" />
                    {offer.creditCost} cr
                  </p>
                </div>
                <div>
                  <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    {currentMember?.name.split(' ')[0]}&apos;s Balance
                  </p>
                  <p
                    className={`mt-0.5 text-base font-extrabold ${
                      balance < offer.creditCost
                        ? 'text-rose-600 dark:text-rose-400'
                        : 'text-slate-900 dark:text-white'
                    }`}
                  >
                    {balance} cr
                  </p>
                </div>
                <div>
                  <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    Active Bookings
                  </p>
                  <p
                    className={`mt-0.5 text-base font-extrabold ${
                      activeCount >= MAX_ACTIVE_BOOKINGS
                        ? 'text-rose-600 dark:text-rose-400'
                        : 'text-slate-900 dark:text-white'
                    }`}
                  >
                    {activeCount} / {MAX_ACTIVE_BOOKINGS}
                  </p>
                </div>
              </div>

              {/* Slot Picker */}
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <label className="text-sm font-bold text-slate-900 dark:text-white">
                    Choose a Time Slot (1 learner per slot)
                  </label>
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    Next 7 days
                  </span>
                </div>

                <div className="space-y-2">
                  {sortedSlots.map((slot) => {
                    const startMs = new Date(slot.startTime).getTime();
                    const isTaken = Boolean(slot.bookedByBookingId);
                    const isPast = startMs <= nowMs;
                    const isSelected = selectedSlotId === slot.id;
                    const withinTwoHours = !isPast && startMs - nowMs < FULL_REFUND_WINDOW_MS;

                    return (
                      <button
                        key={slot.id}
                        type="button"
                        onClick={() => {
                          setSelectedSlotId(slot.id);
                          setErrorMsg('');
                        }}
                        className={`flex w-full items-center justify-between gap-3 rounded-xl border p-3.5 text-left transition ${
                          isSelected
                            ? 'border-indigo-600 bg-indigo-50/70 ring-2 ring-indigo-500/25 dark:border-indigo-400 dark:bg-indigo-950/50'
                            : isTaken || isPast
                            ? 'border-slate-200 bg-slate-50/70 opacity-80 hover:border-rose-300 dark:border-slate-800 dark:bg-slate-800/40'
                            : 'border-slate-200 bg-white hover:border-indigo-300 dark:border-slate-700 dark:bg-slate-800/80'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <Calendar
                            className={`h-4 w-4 shrink-0 ${
                              isTaken || isPast
                                ? 'text-slate-400'
                                : 'text-indigo-600 dark:text-indigo-400'
                            }`}
                          />
                          <div>
                            <p className="text-sm font-semibold text-slate-900 dark:text-white">
                              {formatDateTime(slot.startTime)}
                            </p>
                            <p className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                              <Clock className="h-3 w-3" />
                              {formatRelativeTiming(slot.startTime, nowMs)}
                              {withinTwoHours && !isTaken && (
                                <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                                  &lt; 2h away (50% cancel refund)
                                </span>
                              )}
                            </p>
                          </div>
                        </div>

                        <div className="shrink-0">
                          {isTaken ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-2.5 py-0.5 text-xs font-bold text-rose-700 dark:bg-rose-950 dark:text-rose-300">
                              <Lock className="h-3 w-3" /> Taken
                            </span>
                          ) : isPast ? (
                            <span className="inline-flex items-center rounded-full bg-slate-200 px-2.5 py-0.5 text-xs font-bold text-slate-600 dark:bg-slate-700 dark:text-slate-300">
                              Past Slot
                            </span>
                          ) : (
                            <span className="inline-flex items-center rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                              Available
                            </span>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Validation Error Banner */}
              {errorMsg && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded-xl border border-rose-300 bg-rose-50 p-3.5 text-sm text-rose-800 dark:border-rose-800 dark:bg-rose-950/60 dark:text-rose-200"
                >
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" />
                  <p className="font-medium">{errorMsg}</p>
                </div>
              )}

              {/* Footer Actions */}
              <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-slate-100 pt-4 dark:border-slate-800">
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleBook}
                  className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 focus:ring-2 focus:ring-indigo-500/40 focus:outline-none"
                >
                  Confirm Booking (-{offer.creditCost} {offer.creditCost === 1 ? 'credit' : 'credits'})
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
