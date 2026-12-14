import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowUpDown,
  Calendar,
  Clock,
  Coins,
  Filter,
  Search,
  Sparkles,
  Star,
  UserCheck,
  X,
} from 'lucide-react';
import {
  CATEGORIES,
  LEVELS,
  MAX_ACTIVE_BOOKINGS,
  ROLL_NUMBER,
} from '../engine/seedData.js';
import {
  filterAndSortOffers,
  getActiveLearnerBookings,
  getMemberBalance,
  getMemberById,
  getOfferAverageRating,
  getOpenSlots,
  getRecommendedOffers,
} from '../engine/skillswap.js';
import { levelBadgeClass } from '../utils/formatters.js';

export default function MarketplaceView({ state, nowMs, onSelectOffer, onSelfBookAttempt }) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [level, setLevel] = useState('All');
  const [sortBy, setSortBy] = useState('rating_desc');

  const currentMember = getMemberById(state, state.currentMemberId);
  const balance = getMemberBalance(state, state.currentMemberId);
  const activeCount = getActiveLearnerBookings(state, state.currentMemberId).length;

  const offers = useMemo(
    () => filterAndSortOffers(state, { search, category, level, sortBy }, nowMs),
    [state, search, category, level, sortBy, nowMs]
  );

  const recommended = useMemo(
    () => getRecommendedOffers(state, state.currentMemberId, nowMs),
    [state, state.currentMemberId, nowMs]
  );

  const hasFilters =
    search.trim() !== '' || category !== 'All' || level !== 'All' || sortBy !== 'rating_desc';

  const resetFilters = () => {
    setSearch('');
    setCategory('All');
    setLevel('All');
    setSortBy('rating_desc');
  };

  return (
    <div className="space-y-6">
      {/* Landing Hero Banner with clear Roll Number display */}
      <section className="relative overflow-hidden rounded-2xl border border-indigo-200/80 bg-gradient-to-br from-indigo-600 via-indigo-700 to-slate-900 p-6 text-white shadow-lg sm:p-7 dark:border-indigo-900">
        <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
          <div className="max-w-2xl space-y-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-bold tracking-wide text-white ring-1 ring-white/25 backdrop-blur">
                Student Roll Number: {ROLL_NUMBER}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-400/20 px-2.5 py-1 text-xs font-semibold text-emerald-100 ring-1 ring-emerald-300/30">
                Teach 1 hr • Learn 1 hr • 100% Honest Ledger
              </span>
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
              SkillSwap Peer Skill Marketplace
            </h1>
            <p className="text-sm text-indigo-100/90 sm:text-base">
              Browse peer-taught sessions across campus, spend time credits to learn new skills,
              and earn credits back whenever you teach and complete a session.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2.5 sm:gap-3 lg:min-w-[340px]">
            <div className="rounded-xl bg-white/10 p-3 backdrop-blur ring-1 ring-white/15">
              <p className="text-[11px] font-medium text-indigo-200">Your Balance</p>
              <p className="mt-0.5 text-xl font-extrabold">{balance} cr</p>
              <p className="text-[10px] text-indigo-200/80">10 starting</p>
            </div>
            <div className="rounded-xl bg-white/10 p-3 backdrop-blur ring-1 ring-white/15">
              <p className="text-[11px] font-medium text-indigo-200">Active Bookings</p>
              <p className="mt-0.5 text-xl font-extrabold">
                {activeCount} / {MAX_ACTIVE_BOOKINGS}
              </p>
              <p className="text-[10px] text-indigo-200/80">Max 3 active</p>
            </div>
            <div className="rounded-xl bg-white/10 p-3 backdrop-blur ring-1 ring-white/15">
              <p className="text-[11px] font-medium text-indigo-200">Skill Offers</p>
              <p className="mt-0.5 text-xl font-extrabold">{state.offers.length}</p>
              <p className="text-[10px] text-indigo-200/80">2-hr refund rule</p>
            </div>
          </div>
        </div>
      </section>

      {/* Optional Enhancement: Personalized Recommendations based on booked categories */}
      {recommended.length > 0 && (
        <section className="rounded-2xl border border-indigo-200/70 bg-indigo-50/70 p-4 dark:border-indigo-900/70 dark:bg-indigo-950/30">
          <div className="mb-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                Recommended for {currentMember?.name.split(' ')[0]}
              </h2>
              <span className="hidden text-xs text-slate-500 sm:inline dark:text-slate-400">
                Based on categories you&apos;ve booked before
              </span>
            </div>
          </div>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            {recommended.map((offer) => {
              const mentor = getMemberById(state, offer.mentorId);
              const openCount = getOpenSlots(offer, nowMs).length;
              return (
                <button
                  key={offer.id}
                  type="button"
                  onClick={() => onSelectOffer(offer)}
                  className="flex items-center justify-between gap-3 rounded-xl border border-indigo-200/80 bg-white p-3 text-left transition hover:border-indigo-400 hover:shadow-sm dark:border-slate-700 dark:bg-slate-900 dark:hover:border-indigo-500"
                >
                  <div className="min-w-0">
                    <span className="text-[11px] font-semibold text-indigo-600 dark:text-indigo-400">
                      {offer.category} • {offer.level}
                    </span>
                    <p className="truncate text-sm font-bold text-slate-900 dark:text-white">
                      {offer.title}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      by {mentor?.name} • {openCount} open
                    </p>
                  </div>
                  <span className="shrink-0 rounded-lg bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                    {offer.creditCost} cr
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Search, Filter & Sort Controls */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-12">
          {/* Search */}
          <div className="lg:col-span-4">
            <label
              htmlFor="marketplace-search"
              className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-400"
            >
              Search by Skill or Mentor
            </label>
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="marketplace-search"
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="e.g. Python, Figma, Diya..."
                className="w-full rounded-xl border border-slate-300 bg-white py-2 pr-9 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
              {search && (
                <button
                  type="button"
                  aria-label="Clear search"
                  onClick={() => setSearch('')}
                  className="absolute top-1/2 right-2.5 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>

          {/* Category Filter */}
          <div className="lg:col-span-3">
            <label
              htmlFor="filter-category"
              className="mb-1 flex items-center gap-1 text-xs font-semibold text-slate-600 dark:text-slate-400"
            >
              <Filter className="h-3 w-3" /> Category
            </label>
            <select
              id="filter-category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            >
              <option value="All">All Categories</option>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          {/* Level Filter */}
          <div className="lg:col-span-2">
            <label
              htmlFor="filter-level"
              className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-400"
            >
              Level
            </label>
            <select
              id="filter-level"
              value={level}
              onChange={(e) => setLevel(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            >
              <option value="All">All Levels</option>
              {LEVELS.map((l) => (
                <option key={l} value={l}>
                  {l}
                </option>
              ))}
            </select>
          </div>

          {/* Sort */}
          <div className="lg:col-span-3">
            <label
              htmlFor="sort-offers"
              className="mb-1 flex items-center gap-1 text-xs font-semibold text-slate-600 dark:text-slate-400"
            >
              <ArrowUpDown className="h-3 w-3" /> Sort By
            </label>
            <select
              id="sort-offers"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            >
              <option value="rating_desc">Rating: High to Low</option>
              <option value="rating_asc">Rating: Low to High</option>
              <option value="cost_asc">Credit Cost: Low to High</option>
              <option value="cost_desc">Credit Cost: High to Low</option>
              <option value="slots_desc">Open Slots: Most First</option>
            </select>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
          <span>
            Showing <strong className="text-slate-800 dark:text-slate-200">{offers.length}</strong>{' '}
            of {state.offers.length} skill offers
          </span>
          {hasFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
            >
              Clear search &amp; filters
            </button>
          )}
        </div>
      </section>

      {/* Offers Grid or Empty State */}
      {offers.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center dark:border-slate-700 dark:bg-slate-900">
          <AlertCircle className="h-10 w-10 text-slate-400" />
          <h3 className="mt-3 text-base font-bold text-slate-900 dark:text-white">
            No matching skill offers found
          </h3>
          <p className="mt-1 max-w-sm text-sm text-slate-500 dark:text-slate-400">
            Try broadening your search keywords or resetting the category and level filters.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-4 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <section className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {offers.map((offer) => {
            const mentor = getMemberById(state, offer.mentorId);
            const avgRating = getOfferAverageRating(offer);
            const ratingCount = offer.ratings?.length || 0;
            const openSlots = getOpenSlots(offer, nowMs);
            const isFullyBooked = openSlots.length === 0;
            const isOwnOffer = offer.mentorId === state.currentMemberId;

            return (
              <article
                key={offer.id}
                className={`flex flex-col justify-between rounded-2xl border bg-white p-5 shadow-sm transition hover:shadow-md dark:bg-slate-900 ${
                  isFullyBooked
                    ? 'border-slate-200/90 opacity-90 dark:border-slate-800'
                    : 'border-slate-200 hover:border-indigo-300 dark:border-slate-800 dark:hover:border-indigo-700'
                }`}
              >
                <div>
                  {/* Top Badges */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="rounded-lg bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                        {offer.category}
                      </span>
                      <span
                        className={`rounded-lg border px-2 py-0.5 text-xs font-semibold ${levelBadgeClass(
                          offer.level
                        )}`}
                      >
                        {offer.level}
                      </span>
                    </div>
                    <span className="inline-flex items-center gap-1 rounded-lg bg-amber-50 px-2.5 py-1 text-xs font-extrabold text-amber-800 dark:bg-amber-950/70 dark:text-amber-300">
                      <Coins className="h-3.5 w-3.5 text-amber-500" />
                      {offer.creditCost} {offer.creditCost === 1 ? 'credit' : 'credits'}
                    </span>
                  </div>

                  {/* Title & Description */}
                  <h3 className="mt-3 text-base font-bold leading-snug text-slate-900 dark:text-white">
                    {offer.title}
                  </h3>
                  <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                    {offer.description}
                  </p>

                  {/* Mentor & Rating */}
                  <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 dark:border-slate-800">
                    <div className="flex items-center gap-2">
                      <span
                        className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold text-white ${
                          mentor?.avatarColor || 'bg-slate-600'
                        }`}
                      >
                        {mentor?.initials || '?'}
                      </span>
                      <div className="leading-tight">
                        <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                          {mentor?.name || 'Unknown Mentor'}
                        </p>
                        {isOwnOffer && (
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-600 dark:text-indigo-400">
                            <UserCheck className="h-3 w-3" /> Your Offer
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-1 text-xs font-semibold text-slate-700 dark:text-slate-300">
                      <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                      {ratingCount > 0 ? (
                        <>
                          <span>{avgRating.toFixed(1)}</span>
                          <span className="text-slate-400">({ratingCount})</span>
                        </>
                      ) : (
                        <span className="text-slate-400">New</span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Footer Metadata & Action */}
                <div className="mt-4 space-y-3">
                  <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-400">
                    <span className="inline-flex items-center gap-1 font-medium">
                      <Clock className="h-3.5 w-3.5 text-slate-400" />
                      {offer.duration} mins
                    </span>
                    {isFullyBooked ? (
                      <span className="inline-flex items-center rounded-full bg-rose-100 px-2.5 py-0.5 text-xs font-bold text-rose-700 dark:bg-rose-950 dark:text-rose-300">
                        Fully Booked
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 font-semibold text-emerald-700 dark:text-emerald-400">
                        <Calendar className="h-3.5 w-3.5" />
                        {openSlots.length} open {openSlots.length === 1 ? 'slot' : 'slots'}
                      </span>
                    )}
                  </div>

                  {isFullyBooked ? (
                    <button
                      type="button"
                      disabled
                      className="w-full cursor-not-allowed rounded-xl border border-slate-200 bg-slate-100 px-4 py-2.5 text-sm font-semibold text-slate-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400"
                    >
                      Fully Booked
                    </button>
                  ) : isOwnOffer ? (
                    <button
                      type="button"
                      onClick={() => onSelfBookAttempt(offer)}
                      className="w-full rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-2.5 text-sm font-semibold text-indigo-700 transition hover:bg-indigo-100 dark:border-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-300 dark:hover:bg-indigo-900/60"
                    >
                      Your Offer (Self-Book Blocked)
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onSelectOffer(offer)}
                      className="w-full rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus:ring-2 focus:ring-indigo-500/40 focus:outline-none"
                    >
                      Select Slot &amp; Book
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </section>
      )}
    </div>
  );
}
