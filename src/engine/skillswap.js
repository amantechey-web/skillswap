import {
  CATEGORIES,
  DURATIONS,
  FULL_REFUND_WINDOW_MS,
  LEVELS,
  MAX_ACTIVE_BOOKINGS,
  MAX_CREDIT_COST,
  MIN_CREDIT_COST,
  STARTING_CREDITS,
  createSeedState,
} from './seedData.js';

export const STORAGE_KEY = 'skillswap_roll82_state_v1';

// -------------------- Read / Computed Selectors --------------------

export function getMemberById(state, memberId) {
  return state.members.find((m) => m.id === memberId) || null;
}

export function getMemberLedger(state, memberId) {
  return state.ledger
    .filter((entry) => entry.memberId === memberId)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

/**
 * Single source of truth for wallet balance.
 * Always equals STARTING_CREDITS + sum(ledger entries for member).
 */
export function getMemberBalance(state, memberId) {
  const sum = state.ledger
    .filter((entry) => entry.memberId === memberId)
    .reduce((acc, entry) => acc + entry.amount, 0);
  return STARTING_CREDITS + sum;
}

export function getLedgerSummary(state, memberId) {
  const entries = state.ledger.filter((e) => e.memberId === memberId);
  const netDelta = entries.reduce((acc, e) => acc + e.amount, 0);
  const totalSpent = entries
    .filter((e) => e.type === 'Booking')
    .reduce((acc, e) => acc + Math.abs(e.amount), 0);
  const totalRefunded = entries
    .filter((e) => e.type === 'Refund')
    .reduce((acc, e) => acc + e.amount, 0);
  const totalEarned = entries
    .filter((e) => e.type === 'Earning')
    .reduce((acc, e) => acc + e.amount, 0);
  const balance = STARTING_CREDITS + netDelta;

  return {
    startingCredits: STARTING_CREDITS,
    netDelta,
    balance,
    totalSpent,
    totalRefunded,
    totalEarned,
    entryCount: entries.length,
    reconciled: STARTING_CREDITS + netDelta === balance,
  };
}

export function getOfferAverageRating(offer) {
  if (!offer.ratings || offer.ratings.length === 0) return 0;
  const total = offer.ratings.reduce((sum, r) => sum + r, 0);
  return Math.round((total / offer.ratings.length) * 10) / 10;
}

export function getOpenSlots(offer, nowMs = Date.now()) {
  return offer.slots
    .filter((slot) => !slot.bookedByBookingId && new Date(slot.startTime).getTime() > nowMs)
    .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime());
}

export function getActiveLearnerBookings(state, learnerId) {
  return state.bookings.filter(
    (b) => b.learnerId === learnerId && b.status === 'Booked'
  );
}

export function getLearnerBookings(state, learnerId) {
  return state.bookings
    .filter((b) => b.learnerId === learnerId)
    .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime());
}

export function getMentorBookings(state, mentorId) {
  return state.bookings
    .filter((b) => b.mentorId === mentorId)
    .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime());
}

export function filterAndSortOffers(
  state,
  { search = '', category = 'All', level = 'All', sortBy = 'rating_desc' } = {},
  nowMs = Date.now()
) {
  const q = search.trim().toLowerCase();

  const filtered = state.offers.filter((offer) => {
    const mentor = getMemberById(state, offer.mentorId);
    const mentorName = mentor ? mentor.name.toLowerCase() : '';
    const matchesSearch =
      !q ||
      offer.title.toLowerCase().includes(q) ||
      mentorName.includes(q);
    const matchesCategory = category === 'All' || offer.category === category;
    const matchesLevel = level === 'All' || offer.level === level;
    return matchesSearch && matchesCategory && matchesLevel;
  });

  const sorted = [...filtered].sort((a, b) => {
    if (sortBy === 'cost_asc') {
      return a.creditCost - b.creditCost || getOfferAverageRating(b) - getOfferAverageRating(a);
    }
    if (sortBy === 'cost_desc') {
      return b.creditCost - a.creditCost || getOfferAverageRating(b) - getOfferAverageRating(a);
    }
    if (sortBy === 'rating_asc') {
      return getOfferAverageRating(a) - getOfferAverageRating(b) || a.creditCost - b.creditCost;
    }
    if (sortBy === 'slots_desc') {
      return getOpenSlots(b, nowMs).length - getOpenSlots(a, nowMs).length;
    }
    // default: rating_desc
    return getOfferAverageRating(b) - getOfferAverageRating(a) || a.creditCost - b.creditCost;
  });

  return sorted;
}

export function getRecommendedOffers(state, memberId, nowMs = Date.now()) {
  const memberBookings = state.bookings.filter((b) => b.learnerId === memberId);
  const categoryCounts = new Map();
  const bookedOfferIds = new Set();

  for (const b of memberBookings) {
    bookedOfferIds.add(b.offerId);
    categoryCounts.set(b.category, (categoryCounts.get(b.category) || 0) + 1);
  }

  if (categoryCounts.size === 0) return [];

  return state.offers
    .filter((offer) => {
      if (offer.mentorId === memberId) return false;
      if (!categoryCounts.has(offer.category)) return false;
      if (getOpenSlots(offer, nowMs).length === 0) return false;
      if (bookedOfferIds.has(offer.id)) return false;
      return true;
    })
    .sort(
      (a, b) =>
        (categoryCounts.get(b.category) || 0) - (categoryCounts.get(a.category) || 0) ||
        getOfferAverageRating(b) - getOfferAverageRating(a)
    )
    .slice(0, 3);
}

export function getMentorLeaderboard(state) {
  return state.members
    .map((member) => {
      const completedSessions = state.bookings.filter(
        (b) => b.mentorId === member.id && b.status === 'Completed'
      ).length;
      const memberOffers = state.offers.filter((o) => o.mentorId === member.id);
      const allRatings = memberOffers.flatMap((o) => o.ratings || []);
      const avgRating =
        allRatings.length > 0
          ? Math.round((allRatings.reduce((s, r) => s + r, 0) / allRatings.length) * 10) / 10
          : 0;
      const totalCreditsEarned = state.ledger
        .filter((l) => l.memberId === member.id && l.type === 'Earning')
        .reduce((s, l) => s + l.amount, 0);

      return {
        member,
        completedSessions,
        offerCount: memberOffers.length,
        avgRating,
        totalCreditsEarned,
      };
    })
    .sort(
      (a, b) =>
        b.completedSessions - a.completedSessions ||
        b.avgRating - a.avgRating ||
        b.totalCreditsEarned - a.totalCreditsEarned
    );
}

export function previewCancellationRefund(booking, nowMs = Date.now()) {
  const startMs = new Date(booking.startTime).getTime();
  const msUntilStart = startMs - nowMs;
  const isFullRefund = msUntilStart >= FULL_REFUND_WINDOW_MS;
  const refundAmount = isFullRefund
    ? booking.creditCost
    : Math.floor(booking.creditCost * 0.5);

  return {
    isFullRefund,
    refundAmount,
    msUntilStart,
    ruleLabel: isFullRefund
      ? '100% refund (2+ hours before session start)'
      : '50% refund rounded down (less than 2 hours before start)',
  };
}

// -------------------- Core Mutations (Immutable & Atomic) --------------------

function fail(error) {
  return { ok: false, error };
}

/**
 * Books a session slot for `learnerId`.
 * Enforces all 5 mandatory booking blocks:
 *  1. Self-booking
 *  2. Slot already taken OR slot in the past
 *  3. Insufficient credits
 *  4. Active booking limit (max 3)
 *  5. Time overlap with an existing active booking
 */
export function bookSession(state, { learnerId, offerId, slotId }, nowMs = Date.now()) {
  const learner = getMemberById(state, learnerId);
  if (!learner) return fail('Selected member not found.');

  const offer = state.offers.find((o) => o.id === offerId);
  if (!offer) return fail('Skill offer not found.');

  // Block 1: Own offer
  if (offer.mentorId === learnerId) {
    return fail('Cannot book your own offer. Switch to another member to book this session.');
  }

  const slot = offer.slots.find((s) => s.id === slotId);
  if (!slot) return fail('Selected time slot does not exist.');

  // Block 2a: Slot already taken
  if (slot.bookedByBookingId) {
    return fail('Slot unavailable: this time slot is already booked by another learner.');
  }

  // Block 2b: Slot in the past
  const slotStartMs = new Date(slot.startTime).getTime();
  if (Number.isNaN(slotStartMs) || slotStartMs <= nowMs) {
    return fail('Slot unavailable: this time slot is in the past and cannot be booked.');
  }

  // Block 3: Insufficient credits
  const balance = getMemberBalance(state, learnerId);
  if (balance < offer.creditCost) {
    return fail(
      `Not enough credits: you have ${balance} credit${balance === 1 ? '' : 's'}, but "${offer.title}" costs ${offer.creditCost}.`
    );
  }

  // Block 4: Max 3 active bookings per learner
  const activeBookings = getActiveLearnerBookings(state, learnerId);
  if (activeBookings.length >= MAX_ACTIVE_BOOKINGS) {
    return fail(
      `Booking limit reached: you already have ${MAX_ACTIVE_BOOKINGS} active bookings. Complete or cancel an existing session first.`
    );
  }

  // Block 5: Overlapping time slot with learner's existing active bookings
  const slotEndMs = slotStartMs + offer.duration * 60 * 1000;
  const overlapping = activeBookings.find((b) => {
    const bStart = new Date(b.startTime).getTime();
    const bEnd = bStart + b.duration * 60 * 1000;
    return slotStartMs < bEnd && bStart < slotEndMs;
  });

  if (overlapping) {
    return fail(
      `Time conflict: this slot overlaps with your existing booking "${overlapping.skillTitle}" (${overlapping.id}).`
    );
  }

  // All checks passed! Create booking, lock slot, and record ledger entry atomically.
  const bookingId = `BK-${state.nextBookingSeq}`;
  const ledgerId = `TX-${state.nextLedgerSeq}`;
  const nowIso = new Date(nowMs).toISOString();
  const mentor = getMemberById(state, offer.mentorId);

  const newBooking = {
    id: bookingId,
    offerId: offer.id,
    slotId: slot.id,
    skillTitle: offer.title,
    category: offer.category,
    mentorId: offer.mentorId,
    learnerId,
    startTime: slot.startTime,
    duration: offer.duration,
    creditCost: offer.creditCost,
    status: 'Booked',
    createdAt: nowIso,
    completedAt: null,
    cancelledAt: null,
    refundAmount: null,
    rating: null,
  };

  const newLedgerEntry = {
    id: ledgerId,
    memberId: learnerId,
    type: 'Booking',
    amount: -offer.creditCost,
    date: nowIso,
    bookingId,
    sessionTitle: offer.title,
    note: `Booked session with ${mentor ? mentor.name : 'Mentor'}`,
  };

  const nextOffers = state.offers.map((o) =>
    o.id !== offer.id
      ? o
      : {
          ...o,
          slots: o.slots.map((s) =>
            s.id !== slot.id ? s : { ...s, bookedByBookingId: bookingId }
          ),
        }
  );

  const nextState = {
    ...state,
    offers: nextOffers,
    bookings: [...state.bookings, newBooking],
    ledger: [...state.ledger, newLedgerEntry],
    nextBookingSeq: state.nextBookingSeq + 1,
    nextLedgerSeq: state.nextLedgerSeq + 1,
  };

  return {
    ok: true,
    state: nextState,
    booking: newBooking,
    message: `Booking confirmed! ID ${bookingId} — ${offer.creditCost} credit${offer.creditCost === 1 ? '' : 's'} deducted.`,
  };
}

/**
 * Cancels a learner's active Booked session.
 * Applies the 2-hour refund rule (>= 2h: 100%, < 2h: 50% rounded down),
 * reopens the slot, and records a Refund ledger entry.
 */
export function cancelSession(state, { learnerId, bookingId }, nowMs = Date.now()) {
  const booking = state.bookings.find((b) => b.id === bookingId);
  if (!booking) return fail('Booking not found.');

  if (booking.learnerId !== learnerId) {
    return fail('Only the learner who booked this session can cancel it.');
  }

  if (booking.status === 'Completed') {
    return fail('Cannot cancel a Completed session.');
  }

  if (booking.status === 'Cancelled') {
    return fail('This session is already Cancelled.');
  }

  const { isFullRefund, refundAmount } = previewCancellationRefund(booking, nowMs);
  const nowIso = new Date(nowMs).toISOString();
  const ledgerId = `TX-${state.nextLedgerSeq}`;

  const nextBookings = state.bookings.map((b) =>
    b.id !== bookingId
      ? b
      : {
          ...b,
          status: 'Cancelled',
          cancelledAt: nowIso,
          refundAmount,
        }
  );

  // Release the slot so it becomes available again
  const nextOffers = state.offers.map((o) =>
    o.id !== booking.offerId
      ? o
      : {
          ...o,
          slots: o.slots.map((s) =>
            s.id !== booking.slotId && s.bookedByBookingId !== bookingId
              ? s
              : { ...s, bookedByBookingId: null }
          ),
        }
  );

  const newLedgerEntry = {
    id: ledgerId,
    memberId: learnerId,
    type: 'Refund',
    amount: refundAmount,
    date: nowIso,
    bookingId: booking.id,
    sessionTitle: booking.skillTitle,
    note: isFullRefund
      ? `Full refund (cancelled ≥ 2 hours before start)`
      : `50% refund rounded down (cancelled < 2 hours before start)`,
  };

  const nextState = {
    ...state,
    offers: nextOffers,
    bookings: nextBookings,
    ledger: [...state.ledger, newLedgerEntry],
    nextLedgerSeq: state.nextLedgerSeq + 1,
  };

  return {
    ok: true,
    state: nextState,
    refundAmount,
    isFullRefund,
    message: `Session ${booking.id} cancelled. Refunded ${refundAmount} of ${booking.creditCost} credit${booking.creditCost === 1 ? '' : 's'} (${isFullRefund ? '100% — ≥ 2h rule' : '50% rounded down — < 2h rule'}). Slot reopened.`,
  };
}

/**
 * Mentor marks a Booked session as Completed.
 * Allowed ONLY when status is Booked AND current time >= session startTime.
 * Credits are transferred to the mentor's wallet with an Earning ledger entry.
 */
export function completeSession(state, { mentorId, bookingId }, nowMs = Date.now()) {
  const booking = state.bookings.find((b) => b.id === bookingId);
  if (!booking) return fail('Booking not found.');

  if (booking.mentorId !== mentorId) {
    return fail('Only the mentor for this offer can mark the session as completed.');
  }

  if (booking.status === 'Cancelled') {
    return fail('Cannot mark a Cancelled session as Completed.');
  }

  if (booking.status === 'Completed') {
    return fail('This session is already marked as Completed.');
  }

  const startMs = new Date(booking.startTime).getTime();
  if (nowMs < startMs) {
    return fail('Cannot mark session Completed before its scheduled start time.');
  }

  const nowIso = new Date(nowMs).toISOString();
  const ledgerId = `TX-${state.nextLedgerSeq}`;
  const learner = getMemberById(state, booking.learnerId);

  const nextBookings = state.bookings.map((b) =>
    b.id !== bookingId
      ? b
      : {
          ...b,
          status: 'Completed',
          completedAt: nowIso,
        }
  );

  const newLedgerEntry = {
    id: ledgerId,
    memberId: mentorId,
    type: 'Earning',
    amount: booking.creditCost,
    date: nowIso,
    bookingId: booking.id,
    sessionTitle: booking.skillTitle,
    note: `Completed session taught to ${learner ? learner.name : 'Learner'}`,
  };

  const nextState = {
    ...state,
    bookings: nextBookings,
    ledger: [...state.ledger, newLedgerEntry],
    nextLedgerSeq: state.nextLedgerSeq + 1,
  };

  return {
    ok: true,
    state: nextState,
    message: `Session ${booking.id} marked Completed! +${booking.creditCost} credit${booking.creditCost === 1 ? '' : 's'} added to your wallet.`,
  };
}

/**
 * Learner rates a Completed session once (1 to 5).
 * Updates the offer's ratings list so average rating updates immediately.
 */
export function rateSession(state, { learnerId, bookingId, rating }) {
  const booking = state.bookings.find((b) => b.id === bookingId);
  if (!booking) return fail('Booking not found.');

  if (booking.learnerId !== learnerId) {
    return fail('Only the learner who attended this session can rate it.');
  }

  if (booking.status !== 'Completed') {
    return fail('You can only rate a session after it is marked Completed.');
  }

  if (booking.rating !== null && booking.rating !== undefined) {
    return fail('You have already rated this session. Each completed session can be rated only once.');
  }

  const parsedRating = Number(rating);
  if (!Number.isInteger(parsedRating) || parsedRating < 1 || parsedRating > 5) {
    return fail('Rating must be a whole number between 1 and 5.');
  }

  const nextBookings = state.bookings.map((b) =>
    b.id !== bookingId ? b : { ...b, rating: parsedRating }
  );

  const nextOffers = state.offers.map((o) =>
    o.id !== booking.offerId
      ? o
      : { ...o, ratings: [...(o.ratings || []), parsedRating] }
  );

  const nextState = {
    ...state,
    bookings: nextBookings,
    offers: nextOffers,
  };

  return {
    ok: true,
    state: nextState,
    message: `Thanks for rating "${booking.skillTitle}" ${parsedRating}/5! Offer average rating updated.`,
  };
}

/**
 * Mentor creates a new skill offer with strict input validation.
 */
export function createOffer(
  state,
  { mentorId, title, category, level, duration, creditCost, description = '', slotTimes = [] },
  nowMs = Date.now()
) {
  const mentor = getMemberById(state, mentorId);
  if (!mentor) return fail('Mentor not found.');

  const cleanTitle = String(title || '').trim();
  if (cleanTitle.length < 3) {
    return fail('Please enter a valid offer title (at least 3 characters).');
  }

  if (!CATEGORIES.includes(category)) {
    return fail('Please choose a valid category.');
  }

  if (!LEVELS.includes(level)) {
    return fail('Please choose a valid level (Beginner, Intermediate, or Advanced).');
  }

  const parsedDuration = Number(duration);
  if (!DURATIONS.includes(parsedDuration)) {
    return fail('Duration must be either 30 or 60 minutes.');
  }

  const parsedCost = Number(creditCost);
  if (
    !Number.isInteger(parsedCost) ||
    parsedCost < MIN_CREDIT_COST ||
    parsedCost > MAX_CREDIT_COST
  ) {
    return fail(`Credit cost must be a whole number between ${MIN_CREDIT_COST} and ${MAX_CREDIT_COST}.`);
  }

  if (!Array.isArray(slotTimes) || slotTimes.length === 0) {
    return fail('Please add at least one valid future time slot before creating the offer.');
  }

  const sevenDaysMs = 7 * 24 * 60 * 60 * 1000;
  const seenTimes = new Set();
  const validatedSlots = [];

  for (let i = 0; i < slotTimes.length; i += 1) {
    const raw = slotTimes[i];
    if (!raw || !String(raw).trim()) {
      return fail('One or more time slots are empty. Please fill or remove empty slots.');
    }
    const dt = new Date(raw);
    const ts = dt.getTime();
    if (Number.isNaN(ts)) {
      return fail(`Invalid date/time format in slot #${i + 1}.`);
    }
    if (ts <= nowMs) {
      return fail(`Slot #${i + 1} is in the past. Please choose a future date and time.`);
    }
    if (ts > nowMs + sevenDaysMs + 60 * 60 * 1000) {
      return fail(`Slot #${i + 1} is more than 7 days away. Slots must be within the next 7 days.`);
    }
    const iso = dt.toISOString();
    if (seenTimes.has(iso)) {
      return fail('Duplicate time slots are not allowed. Please pick distinct times.');
    }
    seenTimes.add(iso);
    validatedSlots.push({
      id: `s${state.nextOfferSeq}-${i + 1}`,
      startTime: iso,
      bookedByBookingId: null,
    });
  }

  validatedSlots.sort(
    (a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime()
  );

  const newOffer = {
    id: `o${state.nextOfferSeq}`,
    title: cleanTitle,
    mentorId,
    category,
    level,
    duration: parsedDuration,
    creditCost: parsedCost,
    description:
      String(description || '').trim() ||
      `Peer mentoring session covering ${cleanTitle} (${level}).`,
    ratings: [],
    slots: validatedSlots,
  };

  const nextState = {
    ...state,
    offers: [newOffer, ...state.offers],
    nextOfferSeq: state.nextOfferSeq + 1,
  };

  return {
    ok: true,
    state: nextState,
    offer: newOffer,
    message: `Offer "${cleanTitle}" published with ${validatedSlots.length} open slot${validatedSlots.length === 1 ? '' : 's'}!`,
  };
}

// -------------------- Persistence Helpers --------------------

export function loadState(storage = typeof window !== 'undefined' ? window.localStorage : null) {
  if (storage) {
    try {
      const raw = storage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (
          parsed &&
          parsed.version === 1 &&
          Array.isArray(parsed.members) &&
          Array.isArray(parsed.offers) &&
          Array.isArray(parsed.bookings) &&
          Array.isArray(parsed.ledger)
        ) {
          return parsed;
        }
      }
    } catch {
      // Fall back to fresh seed data if storage is corrupted
    }
  }
  const fresh = createSeedState();
  saveState(fresh, storage);
  return fresh;
}

export function saveState(state, storage = typeof window !== 'undefined' ? window.localStorage : null) {
  if (!storage) return;
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function resetDemoState(storage = typeof window !== 'undefined' ? window.localStorage : null) {
  const fresh = createSeedState();
  saveState(fresh, storage);
  return fresh;
}

/**
 * Generates RFC 4180 CSV content for a member's wallet ledger.
 */
export function buildLedgerCsv(state, memberId) {
  const member = getMemberById(state, memberId);
  const entries = getMemberLedger(state, memberId);
  const escapeCsv = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;

  const header = ['Transaction ID', 'Member', 'Type', 'Amount (Credits)', 'Date (ISO)', 'Booking ID', 'Session', 'Notes'];
  const rows = entries.map((e) => [
    e.id,
    member ? member.name : memberId,
    e.type,
    e.amount > 0 ? `+${e.amount}` : `${e.amount}`,
    e.date,
    e.bookingId,
    e.sessionTitle,
    e.note,
  ]);

  return [header, ...rows].map((row) => row.map(escapeCsv).join(',')).join('\n');
}
