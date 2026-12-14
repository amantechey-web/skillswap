import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Calendar,
  CheckCircle2,
  Clock,
  Coins,
  Plus,
  Sparkles,
  Trash2,
  User,
} from 'lucide-react';
import { CATEGORIES, DURATIONS, LEVELS } from '../engine/seedData.js';
import {
  getMemberById,
  getMentorBookings,
  getOfferAverageRating,
  getOpenSlots,
} from '../engine/skillswap.js';
import {
  formatDateTime,
  formatRelativeTiming,
  statusBadgeClass,
  toDateTimeLocalValue,
} from '../utils/formatters.js';

function defaultSlotTomorrow(extraHours = 24) {
  const d = new Date(Date.now() + extraHours * 60 * 60 * 1000);
  d.setMinutes(0, 0, 0);
  return toDateTimeLocalValue(d);
}

export default function MentorDeskView({
  state,
  nowMs,
  onCreateOffer,
  onCompleteSession,
}) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [level, setLevel] = useState(LEVELS[0]);
  const [duration, setDuration] = useState(60);
  const [creditCost, setCreditCost] = useState(2);
  const [description, setDescription] = useState('');
  const [slots, setSlots] = useState(() => [defaultSlotTomorrow(24)]);
  const [formError, setFormError] = useState('');

  const currentMember = getMemberById(state, state.currentMemberId);
  const mentorBookings = useMemo(
    () => getMentorBookings(state, state.currentMemberId),
    [state]
  );
  const myOffers = useMemo(
    () => state.offers.filter((o) => o.mentorId === state.currentMemberId),
    [state]
  );

  const handleAddSlot = () => {
    const offsetHours = 24 + slots.length * 12;
    setSlots((prev) => [...prev, defaultSlotTomorrow(Math.min(offsetHours, 150))]);
    setFormError('');
  };

  const handleSlotChange = (index, value) => {
    setSlots((prev) => prev.map((s, i) => (i === index ? value : s)));
    setFormError('');
  };

  const handleRemoveSlot = (index) => {
    setSlots((prev) => prev.filter((_, i) => i !== index));
    setFormError('');
  };

  const handleSubmitOffer = (e) => {
    e.preventDefault();
    setFormError('');

    const result = onCreateOffer({
      title,
      category,
      level,
      duration: Number(duration),
      creditCost: Number(creditCost),
      description,
      slotTimes: slots,
    });

    if (!result.ok) {
      setFormError(result.error);
      return;
    }

    // Reset form on success
    setTitle('');
    setDescription('');
    setCreditCost(2);
    setDuration(60);
    setSlots([defaultSlotTomorrow(24)]);
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Left Column: Create Skill Offer Form */}
      <section className="lg:col-span-5">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-4 flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950 dark:text-indigo-400">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                Create a Skill Offer
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Publishing as <strong>{currentMember?.name}</strong>
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmitOffer} className="space-y-4" noValidate>
            <div>
              <label
                htmlFor="offer-title"
                className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                Skill Title *
              </label>
              <input
                id="offer-title"
                type="text"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  setFormError('');
                }}
                placeholder="e.g. Intro to Docker & Containers"
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="offer-category"
                  className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  Category *
                </label>
                <select
                  id="offer-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="offer-level"
                  className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  Level *
                </label>
                <select
                  id="offer-level"
                  value={level}
                  onChange={(e) => setLevel(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                >
                  {LEVELS.map((l) => (
                    <option key={l} value={l}>
                      {l}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="offer-duration"
                  className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  Duration *
                </label>
                <select
                  id="offer-duration"
                  value={duration}
                  onChange={(e) => setDuration(Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                >
                  {DURATIONS.map((d) => (
                    <option key={d} value={d}>
                      {d} minutes
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="offer-cost"
                  className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  Credit Cost (1–5) *
                </label>
                <input
                  id="offer-cost"
                  type="number"
                  min={1}
                  max={5}
                  step={1}
                  value={creditCost}
                  onChange={(e) => setCreditCost(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="offer-description"
                className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                Short Description (optional)
              </label>
              <textarea
                id="offer-description"
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="What will learners walk away knowing?"
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>

            {/* Dynamic Time Slots */}
            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Available Time Slots (within next 7 days) *
                </span>
                <button
                  type="button"
                  onClick={handleAddSlot}
                  className="inline-flex items-center gap-1 rounded-lg bg-indigo-50 px-2.5 py-1 text-xs font-bold text-indigo-700 hover:bg-indigo-100 dark:bg-indigo-950 dark:text-indigo-300"
                >
                  <Plus className="h-3.5 w-3.5" /> Add Slot
                </button>
              </div>

              {slots.length === 0 ? (
                <p className="rounded-xl border border-dashed border-amber-300 bg-amber-50/70 p-3 text-xs font-medium text-amber-800 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-300">
                  No time slots added yet. At least 1 future time slot is required.
                </p>
              ) : (
                <div className="space-y-2">
                  {slots.map((val, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <input
                        type="datetime-local"
                        aria-label={`Time slot ${idx + 1}`}
                        value={val}
                        onChange={(e) => handleSlotChange(idx, e.target.value)}
                        className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                      />
                      <button
                        type="button"
                        onClick={() => handleRemoveSlot(idx)}
                        aria-label={`Remove slot ${idx + 1}`}
                        className="rounded-xl border border-slate-200 p-2 text-slate-400 hover:border-rose-300 hover:bg-rose-50 hover:text-rose-600 dark:border-slate-700 dark:hover:bg-rose-950/60"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {formError && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-xl border border-rose-300 bg-rose-50 p-3 text-xs font-semibold text-rose-800 dark:border-rose-800 dark:bg-rose-950/60 dark:text-rose-200"
              >
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                <span>{formError}</span>
              </div>
            )}

            <button
              type="submit"
              className="w-full rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-indigo-700 focus:ring-2 focus:ring-indigo-500/40 focus:outline-none"
            >
              Publish Skill Offer
            </button>
          </form>
        </div>
      </section>

      {/* Right Column: Bookings on Mentor's Offers + Published Offers */}
      <section className="space-y-6 lg:col-span-7">
        {/* Incoming Bookings */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                Bookings on Your Offers ({mentorBookings.length})
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Sorted by start time. Mark a Booked session Completed after its start time to earn
                credits.
              </p>
            </div>
          </div>

          {mentorBookings.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 p-8 text-center dark:border-slate-700">
              <Calendar className="mx-auto h-8 w-8 text-slate-300 dark:text-slate-600" />
              <p className="mt-2 text-sm font-bold text-slate-800 dark:text-slate-200">
                No learner bookings on your offers yet
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Switch to another demo member and book one of {currentMember?.name}&apos;s offers to
                test mentoring flow.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {mentorBookings.map((booking) => {
                const learner = getMemberById(state, booking.learnerId);
                const startMs = new Date(booking.startTime).getTime();
                const hasStarted = nowMs >= startMs;

                return (
                  <article
                    key={booking.id}
                    className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 dark:border-slate-800 dark:bg-slate-800/40"
                  >
                    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded bg-white px-2 py-0.5 font-mono text-xs font-bold text-slate-700 ring-1 ring-slate-200 dark:bg-slate-900 dark:text-slate-300 dark:ring-slate-700">
                            {booking.id}
                          </span>
                          <span
                            className={`rounded-full border px-2.5 py-0.5 text-xs font-bold ${statusBadgeClass(
                              booking.status
                            )}`}
                          >
                            {booking.status}
                          </span>
                          <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-700 dark:text-amber-300">
                            <Coins className="h-3.5 w-3.5 text-amber-500" />+{booking.creditCost}{' '}
                            cr on completion
                          </span>
                        </div>

                        <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                          {booking.skillTitle}
                        </h3>

                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-600 dark:text-slate-400">
                          <span className="inline-flex items-center gap-1">
                            <User className="h-3.5 w-3.5 text-slate-400" />
                            Learner: <strong>{learner?.name}</strong>
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Clock className="h-3.5 w-3.5 text-slate-400" />
                            {formatDateTime(booking.startTime)} (
                            {formatRelativeTiming(booking.startTime, nowMs)})
                          </span>
                        </div>
                      </div>

                      <div className="flex shrink-0 flex-col items-start gap-1.5 sm:items-end">
                        {booking.status === 'Booked' && (
                          <>
                            <span
                              className={`text-[11px] font-semibold ${
                                hasStarted
                                  ? 'text-emerald-700 dark:text-emerald-400'
                                  : 'text-amber-700 dark:text-amber-400'
                              }`}
                            >
                              {hasStarted
                                ? 'Session started — ready to complete'
                                : 'Starts in future — completion locked until start'}
                            </span>
                            <button
                              type="button"
                              onClick={() => onCompleteSession(booking.id)}
                              className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                                hasStarted
                                  ? 'bg-emerald-600 text-white shadow-sm hover:bg-emerald-700'
                                  : 'border border-slate-300 bg-white text-slate-700 hover:border-amber-400 hover:bg-amber-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
                              }`}
                            >
                              <CheckCircle2 className="h-4 w-4" />
                              Mark Completed
                            </button>
                          </>
                        )}

                        {booking.status === 'Completed' && (
                          <span className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-100 px-3 py-1.5 text-xs font-bold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                            <CheckCircle2 className="h-4 w-4" />
                            +{booking.creditCost} cr Credited
                          </span>
                        )}

                        {booking.status === 'Cancelled' && (
                          <button
                            type="button"
                            onClick={() => onCompleteSession(booking.id)}
                            className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 dark:border-rose-900 dark:bg-rose-950/60 dark:text-rose-300"
                            title="Cancelled sessions cannot be marked Completed"
                          >
                            Cancelled (Cannot Complete)
                          </button>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>

        {/* Mentor's Published Offers */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 dark:border-slate-800 dark:bg-slate-900">
          <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
            Your Published Skill Offers ({myOffers.length})
          </h3>
          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {myOffers.map((offer) => {
              const open = getOpenSlots(offer, nowMs).length;
              const avg = getOfferAverageRating(offer);
              return (
                <div
                  key={offer.id}
                  className="rounded-xl border border-slate-200 p-3.5 dark:border-slate-800"
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-indigo-600 dark:text-indigo-400">
                      {offer.category} • {offer.level}
                    </span>
                    <span className="font-bold text-amber-700 dark:text-amber-300">
                      {offer.creditCost} cr
                    </span>
                  </div>
                  <p className="mt-1 text-sm font-bold text-slate-900 dark:text-white">
                    {offer.title}
                  </p>
                  <div className="mt-2 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                    <span>
                      {offer.duration} min • {open} open / {offer.slots.length} total slots
                    </span>
                    <span>
                      {offer.ratings.length > 0 ? `★ ${avg.toFixed(1)} (${offer.ratings.length})` : 'New'}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
