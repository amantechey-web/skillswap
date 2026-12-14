export const ROLL_NUMBER = '82';
export const STARTING_CREDITS = 10;
export const MAX_ACTIVE_BOOKINGS = 3;
export const FULL_REFUND_WINDOW_MS = 2 * 60 * 60 * 1000; // 2 hours
export const MIN_CREDIT_COST = 1;
export const MAX_CREDIT_COST = 5;

export const CATEGORIES = [
  'Programming',
  'Design',
  'Music',
  'Languages',
  'Data & Math',
  'Communication',
];

export const LEVELS = ['Beginner', 'Intermediate', 'Advanced'];
export const DURATIONS = [30, 60];

export const DEMO_MEMBERS = [
  {
    id: 'm1',
    name: 'Aarav Sharma',
    role: 'CS Undergrad • 3rd Year',
    initials: 'AS',
    avatarColor: 'bg-indigo-600',
    bio: 'Teaches Python, DSA & Git. Looking to learn Figma and Guitar.',
  },
  {
    id: 'm2',
    name: 'Diya Verma',
    role: 'Product Design • 2nd Year',
    initials: 'DV',
    avatarColor: 'bg-rose-600',
    bio: 'UI/UX designer passionate about prototyping and portfolio reviews.',
  },
  {
    id: 'm3',
    name: 'Kabir Mehta',
    role: 'Music & Languages • 4th Year',
    initials: 'KM',
    avatarColor: 'bg-amber-600',
    bio: 'Acoustic guitarist and Spanish speaker learning coding and SQL.',
  },
  {
    id: 'm4',
    name: 'Meera Nair',
    role: 'Data Science • 3rd Year',
    initials: 'MN',
    avatarColor: 'bg-emerald-600',
    bio: 'Loves analytics, SQL, Excel dashboards, and hackathon pitching.',
  },
  {
    id: 'm5',
    name: 'Rohan Das',
    role: 'Web & Media • 2nd Year',
    initials: 'RD',
    avatarColor: 'bg-sky-600',
    bio: 'Frontend developer and amateur photographer teaching React & CSS.',
  },
];

function relIso(baseNowMs, offsetMinutes) {
  return new Date(baseNowMs + offsetMinutes * 60 * 1000).toISOString();
}

/**
 * Generates fresh, self-consistent demo state relative to `nowMs`.
 * Every pre-seeded booking has matching ledger entries so every member's
 * wallet reconciles: STARTING_CREDITS + sum(member ledger) === balance.
 */
export function createSeedState(nowMs = Date.now()) {
  // Align to whole minutes for clean display while keeping real-time accuracy
  const base = Math.floor(nowMs / 60000) * 60000;

  const offers = [
    {
      id: 'o1',
      title: 'Python for Data Structures & Algorithms',
      mentorId: 'm1',
      category: 'Programming',
      level: 'Intermediate',
      duration: 60,
      creditCost: 3,
      description:
        'Hands-on walkthrough of recursion, hash maps, trees, and interview problem-solving patterns in Python.',
      ratings: [5, 5, 4],
      slots: [
        { id: 's1-1', startTime: relIso(base, -25), bookedByBookingId: 'BK-1001' },
        { id: 's1-2', startTime: relIso(base, 240), bookedByBookingId: 'BK-1002' },
        { id: 's1-3', startTime: relIso(base, 28 * 60), bookedByBookingId: null },
        { id: 's1-4', startTime: relIso(base, 52 * 60), bookedByBookingId: null },
      ],
    },
    {
      id: 'o2',
      title: 'Figma Auto-Layout & Interactive Prototypes',
      mentorId: 'm2',
      category: 'Design',
      level: 'Beginner',
      duration: 60,
      creditCost: 3,
      description:
        'Build responsive components, smart-animate micro-interactions, and clean mobile app wireframes in Figma.',
      ratings: [5, 4, 5, 5],
      slots: [
        { id: 's2-1', startTime: relIso(base, 95), bookedByBookingId: null }, // < 2 hrs: great for 50% refund test
        { id: 's2-2', startTime: relIso(base, 300), bookedByBookingId: null }, // > 2 hrs: great for 100% refund test
        { id: 's2-3', startTime: relIso(base, 24 * 60), bookedByBookingId: null }, // Matches s3-2 for overlap test
        { id: 's2-4', startTime: relIso(base, -120), bookedByBookingId: null }, // Past slot for past-slot block test
      ],
    },
    {
      id: 'o3',
      title: 'Acoustic Guitar: Rhythm & Chord Transitions',
      mentorId: 'm3',
      category: 'Music',
      level: 'Beginner',
      duration: 30,
      creditCost: 2,
      description:
        'Master clean open chord switches, strumming grooves, and play your first full acoustic song smoothly.',
      ratings: [5, 4, 4],
      slots: [
        { id: 's3-1', startTime: relIso(base, 90), bookedByBookingId: null },
        { id: 's3-2', startTime: relIso(base, 24 * 60), bookedByBookingId: null }, // Matches s2-3 for overlap test
        { id: 's3-3', startTime: relIso(base, 48 * 60), bookedByBookingId: null },
      ],
    },
    {
      id: 'o4',
      title: 'SQL Queries, Joins & Analytics Prep',
      mentorId: 'm4',
      category: 'Data & Math',
      level: 'Intermediate',
      duration: 60,
      creditCost: 3,
      description:
        'Demystify window functions, multi-table joins, CTEs, and query optimization with real dataset exercises.',
      ratings: [5, 5, 5],
      slots: [
        { id: 's4-0', startTime: relIso(base, 14 * 60), bookedByBookingId: 'BK-1005' }, // Already taken slot
        { id: 's4-1', startTime: relIso(base, 360), bookedByBookingId: null },
        { id: 's4-2', startTime: relIso(base, 30 * 60), bookedByBookingId: null },
        { id: 's4-3', startTime: relIso(base, 72 * 60), bookedByBookingId: null },
      ],
    },
    {
      id: 'o5',
      title: 'React Hooks & State Architecture',
      mentorId: 'm5',
      category: 'Programming',
      level: 'Advanced',
      duration: 60,
      creditCost: 5,
      description:
        'Deep dive into custom hooks, reducer patterns, performance memoization, and bug-free async effects.',
      ratings: [5, 4, 5],
      slots: [
        { id: 's5-1', startTime: relIso(base, 420), bookedByBookingId: null },
        { id: 's5-2', startTime: relIso(base, 50 * 60), bookedByBookingId: null },
        { id: 's5-3', startTime: relIso(base, 96 * 60), bookedByBookingId: null },
      ],
    },
    {
      id: 'o6',
      title: 'Portfolio Review & Case Study Storytelling',
      mentorId: 'm2',
      category: 'Design',
      level: 'Advanced',
      duration: 60,
      creditCost: 4,
      description:
        '1-on-1 critique of your design portfolio with actionable tips to stand out in internship interviews.',
      ratings: [5, 5],
      slots: [
        // All slots booked => Fully Booked in Marketplace!
        { id: 's6-1', startTime: relIso(base, 26 * 60), bookedByBookingId: 'BK-1003' },
        { id: 's6-2', startTime: relIso(base, 74 * 60), bookedByBookingId: 'BK-1004' },
      ],
    },
    {
      id: 'o7',
      title: 'Conversational Spanish for Beginners',
      mentorId: 'm3',
      category: 'Languages',
      level: 'Beginner',
      duration: 30,
      creditCost: 1,
      description:
        'Practice everyday greetings, travel phrases, pronunciation, and natural dialogue in a friendly session.',
      ratings: [4, 5, 4],
      slots: [
        { id: 's7-1', startTime: relIso(base, 18 * 60), bookedByBookingId: null },
        { id: 's7-2', startTime: relIso(base, 42 * 60), bookedByBookingId: null },
        { id: 's7-3', startTime: relIso(base, 66 * 60), bookedByBookingId: null },
      ],
    },
    {
      id: 'o8',
      title: 'Excel Pivot Tables & Dashboard Automation',
      mentorId: 'm4',
      category: 'Data & Math',
      level: 'Beginner',
      duration: 30,
      creditCost: 2,
      description:
        'Turn raw spreadsheets into clean KPI dashboards using Pivot Tables, XLOOKUP, and conditional formatting.',
      ratings: [4, 4, 5],
      slots: [
        { id: 's8-1', startTime: relIso(base, 20 * 60), bookedByBookingId: null },
        { id: 's8-2', startTime: relIso(base, 46 * 60), bookedByBookingId: null },
        { id: 's8-3', startTime: relIso(base, 90 * 60), bookedByBookingId: null },
      ],
    },
    {
      id: 'o9',
      title: 'Modern CSS Layouts & Tailwind Mastery',
      mentorId: 'm5',
      category: 'Design',
      level: 'Intermediate',
      duration: 60,
      creditCost: 3,
      description:
        'Build responsive grid systems, fluid typography, and dark-mode themes fast with utility-first CSS.',
      ratings: [5, 4],
      slots: [
        { id: 's9-1', startTime: relIso(base, 100), bookedByBookingId: null },
        { id: 's9-2', startTime: relIso(base, 34 * 60), bookedByBookingId: null },
        { id: 's9-3', startTime: relIso(base, 80 * 60), bookedByBookingId: null },
      ],
    },
    {
      id: 'o10',
      title: 'Git, GitHub Workflows & Merge Conflicts',
      mentorId: 'm1',
      category: 'Programming',
      level: 'Beginner',
      duration: 30,
      creditCost: 1,
      description:
        'Learn branching, pull requests, interactive rebase, and how to resolve merge conflicts without panic.',
      ratings: [5, 5, 4],
      slots: [
        { id: 's10-1', startTime: relIso(base, 22 * 60), bookedByBookingId: null },
        { id: 's10-2', startTime: relIso(base, 56 * 60), bookedByBookingId: null },
        { id: 's10-3', startTime: relIso(base, 104 * 60), bookedByBookingId: null },
      ],
    },
    {
      id: 'o11',
      title: 'Public Speaking & Hackathon Pitching',
      mentorId: 'm4',
      category: 'Communication',
      level: 'Intermediate',
      duration: 30,
      creditCost: 2,
      description:
        'Structure a 3-minute product demo pitch, handle Q&A confidently, and polish your slide storytelling.',
      ratings: [5, 5, 5, 4],
      slots: [
        { id: 's11-1', startTime: relIso(base, 16 * 60), bookedByBookingId: null },
        { id: 's11-2', startTime: relIso(base, 60 * 60), bookedByBookingId: null },
        { id: 's11-3', startTime: relIso(base, 110 * 60), bookedByBookingId: null },
      ],
    },
    {
      id: 'o12',
      title: 'Music Theory & Ear Training Essentials',
      mentorId: 'm3',
      category: 'Music',
      level: 'Intermediate',
      duration: 60,
      creditCost: 3,
      description:
        'Understand intervals, chord progressions, keys, and train your ear to transcribe melodies faster.',
      ratings: [4, 5],
      slots: [
        { id: 's12-1', startTime: relIso(base, 32 * 60), bookedByBookingId: null },
        { id: 's12-2', startTime: relIso(base, 78 * 60), bookedByBookingId: null },
        { id: 's12-3', startTime: relIso(base, 120 * 60), bookedByBookingId: null },
      ],
    },
    {
      id: 'o13',
      title: 'Smartphone Photography & Color Grading',
      mentorId: 'm5',
      category: 'Design',
      level: 'Beginner',
      duration: 30,
      creditCost: 2,
      description:
        'Lighting, framing, composition rules, and clean mobile color grading techniques for crisp shots.',
      ratings: [4, 4],
      slots: [
        { id: 's13-1', startTime: relIso(base, 38 * 60), bookedByBookingId: null },
        { id: 's13-2', startTime: relIso(base, 84 * 60), bookedByBookingId: null },
        { id: 's13-3', startTime: relIso(base, 132 * 60), bookedByBookingId: null },
      ],
    },
    {
      id: 'o14',
      title: 'Technical Interview Whiteboard & Resume Polish',
      mentorId: 'm2',
      category: 'Communication',
      level: 'Advanced',
      duration: 60,
      creditCost: 4,
      description:
        'Mock behavioral & whiteboard communication practice plus a line-by-line impact rewrite of your resume.',
      ratings: [5, 5, 4],
      slots: [
        { id: 's14-1', startTime: relIso(base, 105), bookedByBookingId: null },
        { id: 's14-2', startTime: relIso(base, 54 * 60), bookedByBookingId: null },
        { id: 's14-3', startTime: relIso(base, 140 * 60), bookedByBookingId: null },
      ],
    },
  ];

  // Pre-seeded bookings so Mentor Desk completion, Fully Booked, Taken Slot,
  // Insufficient Credits (Kabir has 4 credits), and Leaderboard work right away.
  // Default member Aarav (m1) starts with 10 credits and 0 learner bookings!
  const bookings = [
    {
      id: 'BK-1000',
      offerId: 'o4',
      slotId: 's4-hist',
      skillTitle: 'SQL Queries, Joins & Analytics Prep',
      category: 'Data & Math',
      mentorId: 'm4',
      learnerId: 'm5',
      startTime: relIso(base, -26 * 60),
      duration: 60,
      creditCost: 3,
      status: 'Completed',
      createdAt: relIso(base, -48 * 60),
      completedAt: relIso(base, -25 * 60),
      cancelledAt: null,
      refundAmount: null,
      rating: 5,
    },
    {
      id: 'BK-1001',
      offerId: 'o1',
      slotId: 's1-1',
      skillTitle: 'Python for Data Structures & Algorithms',
      category: 'Programming',
      mentorId: 'm1',
      learnerId: 'm2',
      startTime: relIso(base, -25), // Started 25m ago: Aarav can Mark Completed immediately!
      duration: 60,
      creditCost: 3,
      status: 'Booked',
      createdAt: relIso(base, -12 * 60),
      completedAt: null,
      cancelledAt: null,
      refundAmount: null,
      rating: null,
    },
    {
      id: 'BK-1002',
      offerId: 'o1',
      slotId: 's1-2',
      skillTitle: 'Python for Data Structures & Algorithms',
      category: 'Programming',
      mentorId: 'm1',
      learnerId: 'm3',
      startTime: relIso(base, 240), // Starts in 4h: Aarav cannot complete yet!
      duration: 60,
      creditCost: 3,
      status: 'Booked',
      createdAt: relIso(base, -6 * 60),
      completedAt: null,
      cancelledAt: null,
      refundAmount: null,
      rating: null,
    },
    {
      id: 'BK-1003',
      offerId: 'o6',
      slotId: 's6-1',
      skillTitle: 'Portfolio Review & Case Study Storytelling',
      category: 'Design',
      mentorId: 'm2',
      learnerId: 'm4',
      startTime: relIso(base, 26 * 60),
      duration: 60,
      creditCost: 4,
      status: 'Booked',
      createdAt: relIso(base, -5 * 60),
      completedAt: null,
      cancelledAt: null,
      refundAmount: null,
      rating: null,
    },
    {
      id: 'BK-1004',
      offerId: 'o6',
      slotId: 's6-2',
      skillTitle: 'Portfolio Review & Case Study Storytelling',
      category: 'Design',
      mentorId: 'm2',
      learnerId: 'm5',
      startTime: relIso(base, 74 * 60),
      duration: 60,
      creditCost: 4,
      status: 'Booked',
      createdAt: relIso(base, -4 * 60),
      completedAt: null,
      cancelledAt: null,
      refundAmount: null,
      rating: null,
    },
    {
      id: 'BK-1005',
      offerId: 'o4',
      slotId: 's4-0',
      skillTitle: 'SQL Queries, Joins & Analytics Prep',
      category: 'Data & Math',
      mentorId: 'm4',
      learnerId: 'm3',
      startTime: relIso(base, 14 * 60),
      duration: 60,
      creditCost: 3,
      status: 'Booked',
      createdAt: relIso(base, -3 * 60),
      completedAt: null,
      cancelledAt: null,
      refundAmount: null,
      rating: null,
    },
  ];

  // Every booking and completion above has its exact ledger entry:
  // m1 (Aarav): 10 + 0 = 10 credits
  // m2 (Diya):  10 - 3 = 7 credits
  // m3 (Kabir): 10 - 3 - 3 = 4 credits (ideal for testing 5-credit insufficient block!)
  // m4 (Meera): 10 + 3 - 4 = 9 credits
  // m5 (Rohan): 10 - 3 - 4 = 3 credits
  const ledger = [
    {
      id: 'TX-1000',
      memberId: 'm5',
      type: 'Booking',
      amount: -3,
      date: relIso(base, -48 * 60),
      bookingId: 'BK-1000',
      sessionTitle: 'SQL Queries, Joins & Analytics Prep',
      note: 'Booked session with Meera Nair',
    },
    {
      id: 'TX-1001',
      memberId: 'm4',
      type: 'Earning',
      amount: 3,
      date: relIso(base, -25 * 60),
      bookingId: 'BK-1000',
      sessionTitle: 'SQL Queries, Joins & Analytics Prep',
      note: 'Completed session taught to Rohan Das',
    },
    {
      id: 'TX-1002',
      memberId: 'm2',
      type: 'Booking',
      amount: -3,
      date: relIso(base, -12 * 60),
      bookingId: 'BK-1001',
      sessionTitle: 'Python for Data Structures & Algorithms',
      note: 'Booked session with Aarav Sharma',
    },
    {
      id: 'TX-1003',
      memberId: 'm3',
      type: 'Booking',
      amount: -3,
      date: relIso(base, -6 * 60),
      bookingId: 'BK-1002',
      sessionTitle: 'Python for Data Structures & Algorithms',
      note: 'Booked session with Aarav Sharma',
    },
    {
      id: 'TX-1004',
      memberId: 'm4',
      type: 'Booking',
      amount: -4,
      date: relIso(base, -5 * 60),
      bookingId: 'BK-1003',
      sessionTitle: 'Portfolio Review & Case Study Storytelling',
      note: 'Booked session with Diya Verma',
    },
    {
      id: 'TX-1005',
      memberId: 'm5',
      type: 'Booking',
      amount: -4,
      date: relIso(base, -4 * 60),
      bookingId: 'BK-1004',
      sessionTitle: 'Portfolio Review & Case Study Storytelling',
      note: 'Booked session with Diya Verma',
    },
    {
      id: 'TX-1006',
      memberId: 'm3',
      type: 'Booking',
      amount: -3,
      date: relIso(base, -3 * 60),
      bookingId: 'BK-1005',
      sessionTitle: 'SQL Queries, Joins & Analytics Prep',
      note: 'Booked session with Meera Nair',
    },
  ];

  return {
    version: 1,
    members: DEMO_MEMBERS,
    currentMemberId: 'm1',
    offers,
    bookings,
    ledger,
    nextBookingSeq: 1006,
    nextLedgerSeq: 1007,
    nextOfferSeq: 15,
  };
}
