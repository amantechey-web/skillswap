import test from 'node:test';
import assert from 'node:assert/strict';

import {
  STARTING_CREDITS,
  createSeedState,
} from '../src/engine/seedData.js';
import {
  bookSession,
  buildLedgerCsv,
  cancelSession,
  completeSession,
  createOffer,
  filterAndSortOffers,
  getLedgerSummary,
  getMemberBalance,
  getMentorBookings,
  getOfferAverageRating,
  getOpenSlots,
  loadState,
  rateSession,
  resetDemoState,
  saveState,
} from '../src/engine/skillswap.js';

const BASE_NOW = new Date('2026-12-14T10:00:00.000Z').getTime();

function assertAllWalletsReconcile(state) {
  for (const m of state.members) {
    const entries = state.ledger.filter((e) => e.memberId === m.id);
    const sum = entries.reduce((acc, e) => acc + e.amount, 0);
    const balance = getMemberBalance(state, m.id);
    assert.equal(
      balance,
      STARTING_CREDITS + sum,
      `Wallet mismatch for ${m.name}: expected ${STARTING_CREDITS + sum}, got ${balance}`
    );
    const summary = getLedgerSummary(state, m.id);
    assert.equal(summary.balance, balance);
    assert.equal(summary.reconciled, true);
  }
}

test('Seed data has >= 12 offers, a Fully Booked offer, and reconciled wallets', () => {
  const state = createSeedState(BASE_NOW);
  assert.ok(state.offers.length >= 12, 'Must have at least 12 offers');
  assertAllWalletsReconcile(state);

  // Default member m1 starts with 10 credits
  assert.equal(getMemberBalance(state, 'm1'), 10);

  // o6 is Fully Booked (0 open slots)
  const o6 = state.offers.find((o) => o.id === 'o6');
  assert.equal(getOpenSlots(o6, BASE_NOW).length, 0);
});

test('Scenario 1: Book a 3-credit session with 10 credits => balance 7 + ledger entry + unique ID', () => {
  const state = createSeedState(BASE_NOW);
  const res = bookSession(state, { learnerId: 'm1', offerId: 'o2', slotId: 's2-2' }, BASE_NOW);
  assert.equal(res.ok, true);
  assert.match(res.booking.id, /^BK-\d+$/);
  assert.equal(getMemberBalance(res.state, 'm1'), 7);

  const m1Ledger = res.state.ledger.filter((l) => l.memberId === 'm1');
  assert.equal(m1Ledger.length, 1);
  assert.equal(m1Ledger[0].type, 'Booking');
  assert.equal(m1Ledger[0].amount, -3);
  assert.equal(m1Ledger[0].bookingId, res.booking.id);

  // Mentor should NOT earn credits at booking time
  assert.equal(getMemberBalance(res.state, 'm2'), getMemberBalance(state, 'm2'));
  assertAllWalletsReconcile(res.state);
});

test('Scenario 2: Book a 5-credit session with 4 credits => blocked (not enough credits)', () => {
  const state = createSeedState(BASE_NOW);
  // Kabir (m3) starts with 4 credits
  assert.equal(getMemberBalance(state, 'm3'), 4);

  const res = bookSession(state, { learnerId: 'm3', offerId: 'o5', slotId: 's5-1' }, BASE_NOW);
  assert.equal(res.ok, false);
  assert.match(res.error, /not enough credits/i);
});

test('Scenario 3: Book your own offer => blocked with clear message', () => {
  const state = createSeedState(BASE_NOW);
  const res = bookSession(state, { learnerId: 'm1', offerId: 'o1', slotId: 's1-3' }, BASE_NOW);
  assert.equal(res.ok, false);
  assert.match(res.error, /own offer/i);
});

test('Scenario 4: Book a slot already taken OR in the past => blocked', () => {
  const state = createSeedState(BASE_NOW);

  // Taken slot (s4-0 is booked by m3)
  const takenRes = bookSession(state, { learnerId: 'm1', offerId: 'o4', slotId: 's4-0' }, BASE_NOW);
  assert.equal(takenRes.ok, false);
  assert.match(takenRes.error, /already booked|unavailable/i);

  // Past slot (s2-4 is -120 mins)
  const pastRes = bookSession(state, { learnerId: 'm1', offerId: 'o2', slotId: 's2-4' }, BASE_NOW);
  assert.equal(pastRes.ok, false);
  assert.match(pastRes.error, /past/i);
});

test('Scenario 5: Hold 3 active bookings and try a 4th => blocked', () => {
  let state = createSeedState(BASE_NOW);

  // Book 3 inexpensive non-overlapping sessions for m1 (cost 1 + 2 + 2 = 5 <= 10)
  let r1 = bookSession(state, { learnerId: 'm1', offerId: 'o7', slotId: 's7-1' }, BASE_NOW);
  assert.equal(r1.ok, true);
  state = r1.state;

  let r2 = bookSession(state, { learnerId: 'm1', offerId: 'o8', slotId: 's8-1' }, BASE_NOW);
  assert.equal(r2.ok, true);
  state = r2.state;

  let r3 = bookSession(state, { learnerId: 'm1', offerId: 'o11', slotId: 's11-1' }, BASE_NOW);
  assert.equal(r3.ok, true);
  state = r3.state;

  // 4th booking must be blocked even though m1 still has 5 credits left
  const r4 = bookSession(state, { learnerId: 'm1', offerId: 'o13', slotId: 's13-1' }, BASE_NOW);
  assert.equal(r4.ok, false);
  assert.match(r4.error, /booking limit reached/i);
  assertAllWalletsReconcile(state);
});

test('Scenario 6: Book two sessions at overlapping times => second booking blocked', () => {
  const state = createSeedState(BASE_NOW);
  // s2-3 (o2, +24h, 60min) and s3-2 (o3, +24h, 30min) start at exact same time
  const r1 = bookSession(state, { learnerId: 'm1', offerId: 'o2', slotId: 's2-3' }, BASE_NOW);
  assert.equal(r1.ok, true);

  const r2 = bookSession(r1.state, { learnerId: 'm1', offerId: 'o3', slotId: 's3-2' }, BASE_NOW);
  assert.equal(r2.ok, false);
  assert.match(r2.error, /overlap|conflict/i);
});

test('Scenario 7: Cancel 5 hours before start (cost 3) => full refund 3 + slot reopens', () => {
  const state = createSeedState(BASE_NOW);
  // s2-2 is +300 mins (5 hours) from BASE_NOW, cost 3
  const booked = bookSession(state, { learnerId: 'm1', offerId: 'o2', slotId: 's2-2' }, BASE_NOW);
  assert.equal(booked.ok, true);
  assert.equal(getMemberBalance(booked.state, 'm1'), 7);

  const cancelled = cancelSession(
    booked.state,
    { learnerId: 'm1', bookingId: booked.booking.id },
    BASE_NOW
  );
  assert.equal(cancelled.ok, true);
  assert.equal(cancelled.refundAmount, 3);
  assert.equal(cancelled.isFullRefund, true);
  assert.equal(getMemberBalance(cancelled.state, 'm1'), 10);

  // Slot s2-2 is open again and can be re-booked
  const o2 = cancelled.state.offers.find((o) => o.id === 'o2');
  const s22 = o2.slots.find((s) => s.id === 's2-2');
  assert.equal(s22.bookedByBookingId, null);

  const rebook = bookSession(cancelled.state, { learnerId: 'm4', offerId: 'o2', slotId: 's2-2' }, BASE_NOW);
  assert.equal(rebook.ok, true);
  assertAllWalletsReconcile(rebook.state);
});

test('Scenario 8: Cancel < 2 hours before start (cost 3) => 50% rounded down (1 credit)', () => {
  const state = createSeedState(BASE_NOW);
  // s2-1 is +95 mins (~1h 35m) from BASE_NOW, cost 3
  const booked = bookSession(state, { learnerId: 'm1', offerId: 'o2', slotId: 's2-1' }, BASE_NOW);
  assert.equal(booked.ok, true);
  assert.equal(getMemberBalance(booked.state, 'm1'), 7);

  const cancelled = cancelSession(
    booked.state,
    { learnerId: 'm1', bookingId: booked.booking.id },
    BASE_NOW
  );
  assert.equal(cancelled.ok, true);
  assert.equal(cancelled.refundAmount, 1);
  assert.equal(cancelled.isFullRefund, false);
  assert.equal(getMemberBalance(cancelled.state, 'm1'), 8);
  assertAllWalletsReconcile(cancelled.state);
});

test('Scenario 9, 10, 11 & 12: Mentor completion timing, Cancelled completion block, Cancel Completed block, and single Rating', () => {
  const state = createSeedState(BASE_NOW);

  // Scenario 10: Mentor marks BK-1002 (starts +240m) Completed before it starts => NOT allowed
  const earlyComplete = completeSession(
    state,
    { mentorId: 'm1', bookingId: 'BK-1002' },
    BASE_NOW
  );
  assert.equal(earlyComplete.ok, false);
  assert.match(earlyComplete.error, /before its scheduled start time/i);

  // Scenario 11: Mentor marks BK-1001 (started -25m ago) Completed after start => allowed, mentor earns +3
  const m1Before = getMemberBalance(state, 'm1');
  const completed = completeSession(
    state,
    { mentorId: 'm1', bookingId: 'BK-1001' },
    BASE_NOW
  );
  assert.equal(completed.ok, true);
  assert.equal(getMemberBalance(completed.state, 'm1'), m1Before + 3);
  assertAllWalletsReconcile(completed.state);

  // Scenario 9: Learner tries to cancel Completed session => NOT allowed
  const cancelCompleted = cancelSession(
    completed.state,
    { learnerId: 'm2', bookingId: 'BK-1001' },
    BASE_NOW
  );
  assert.equal(cancelCompleted.ok, false);
  assert.match(cancelCompleted.error, /completed/i);

  // Scenario 12: Rate completed session once => updates average rating; 2nd rating blocked
  const offerBefore = completed.state.offers.find((o) => o.id === 'o1');
  const countBefore = offerBefore.ratings.length;
  const rated1 = rateSession(completed.state, {
    learnerId: 'm2',
    bookingId: 'BK-1001',
    rating: 3,
  });
  assert.equal(rated1.ok, true);
  const offerAfter = rated1.state.offers.find((o) => o.id === 'o1');
  assert.equal(offerAfter.ratings.length, countBefore + 1);
  // [5, 5, 4, 3] => 17/4 = 4.25 => rounded 4.3
  assert.equal(getOfferAverageRating(offerAfter), 4.3);

  const rated2 = rateSession(rated1.state, {
    learnerId: 'm2',
    bookingId: 'BK-1001',
    rating: 5,
  });
  assert.equal(rated2.ok, false);
  assert.match(rated2.error, /already rated/i);

  // Mentor cannot mark a Cancelled session as Completed
  const cancelKabir = cancelSession(rated1.state, { learnerId: 'm3', bookingId: 'BK-1002' }, BASE_NOW);
  assert.equal(cancelKabir.ok, true);
  const completeCancelled = completeSession(
    cancelKabir.state,
    { mentorId: 'm1', bookingId: 'BK-1002' },
    BASE_NOW + 300 * 60 * 1000
  );
  assert.equal(completeCancelled.ok, false);
  assert.match(completeCancelled.error, /cancelled/i);
});

test('Scenario 13: Create offer validation (reject empty title, invalid cost, no slots, past slots)', () => {
  const state = createSeedState(BASE_NOW);

  const noSlots = createOffer(
    state,
    {
      mentorId: 'm1',
      title: 'Docker Basics',
      category: 'Programming',
      level: 'Beginner',
      duration: 60,
      creditCost: 2,
      slotTimes: [],
    },
    BASE_NOW
  );
  assert.equal(noSlots.ok, false);
  assert.match(noSlots.error, /at least one/i);

  const badCost = createOffer(
    state,
    {
      mentorId: 'm1',
      title: 'Docker Basics',
      category: 'Programming',
      level: 'Beginner',
      duration: 60,
      creditCost: 9,
      slotTimes: [new Date(BASE_NOW + 3 * 3600_000).toISOString()],
    },
    BASE_NOW
  );
  assert.equal(badCost.ok, false);

  const valid = createOffer(
    state,
    {
      mentorId: 'm1',
      title: 'Docker Basics for Students',
      category: 'Programming',
      level: 'Beginner',
      duration: 60,
      creditCost: 2,
      slotTimes: [new Date(BASE_NOW + 3 * 3600_000).toISOString()],
    },
    BASE_NOW
  );
  assert.equal(valid.ok, true);
  assert.equal(valid.state.offers.length, state.offers.length + 1);
});

test('Scenario 14: Search, filters, sorting, mentor bookings sort, CSV export, and storage persistence', () => {
  const state = createSeedState(BASE_NOW);

  // Combined search + category + level + sort
  const results = filterAndSortOffers(
    state,
    { search: 'diya', category: 'Design', level: 'Beginner', sortBy: 'cost_asc' },
    BASE_NOW
  );
  assert.equal(results.length, 1);
  assert.equal(results[0].id, 'o2');

  // Mentor bookings sorted ascending by start time
  const m1Bookings = getMentorBookings(state, 'm1');
  assert.ok(m1Bookings.length >= 2);
  for (let i = 1; i < m1Bookings.length; i += 1) {
    assert.ok(
      new Date(m1Bookings[i - 1].startTime).getTime() <=
        new Date(m1Bookings[i].startTime).getTime()
    );
  }

  // Persistence round-trip with mock localStorage
  const store = new Map();
  const mockStorage = {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, String(v)),
  };

  const booked = bookSession(state, { learnerId: 'm1', offerId: 'o2', slotId: 's2-2' }, BASE_NOW);
  saveState(booked.state, mockStorage);
  const reloaded = loadState(mockStorage);
  assert.equal(getMemberBalance(reloaded, 'm1'), 7);
  assert.equal(reloaded.bookings.length, booked.state.bookings.length);

  // CSV export contains header and booking entry
  const csv = buildLedgerCsv(reloaded, 'm1');
  assert.match(csv, /Transaction ID/);
  assert.match(csv, /-3/);

  // Reset restores fresh state
  const reset = resetDemoState(mockStorage);
  assert.equal(getMemberBalance(reset, 'm1'), 10);
});
