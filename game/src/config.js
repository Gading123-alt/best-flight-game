// Terbang Nusantara — configuration and missions.
export const WORLD = {
  length: 6000,        // metres of flyable world per mission
  maxAlt: 700,         // metres, top of the sky
  runwayHeight: 60,    // metres, flat runway elevation
  startRunway: { from: 0, to: 320 },
};

export const PLANE = {
  minSpeed: 60,        // km/h, below this the plane stalls and sinks
  maxSpeed: 320,       // km/h at full throttle
  maxPitchUp: 22,      // degrees
  maxPitchDown: -18,   // degrees
  fuelDrainPerSec: 0.9, // % of tank per second at full throttle
  safeLandingVs: 4,    // m/s, vertical speed allowed on a runway
  safeLandingSpeed: 220, // km/h
};

// Three missions with different goals, all over the same archipelago.
export const MISSIONS = [
  {
    id: 1,
    name: 'Cincin Langit',
    goal: 'Terbang melewati 5 cincin emas di langit.',
    brief: 'Lepas landas dari Bandara Soekarno, terbang ke timur dan lewati semua cincin emas. Tiap cincin +100 poin.',
    rings: [
      { x: 900, alt: 260 }, { x: 1700, alt: 380 }, { x: 2500, alt: 220 },
      { x: 3300, alt: 420 }, { x: 4100, alt: 300 },
    ],
    runway: null,
    cargo: null,
  },
  {
    id: 2,
    name: 'Mendarat di Pulau',
    goal: 'Mendarat dengan selamat di Bandara Pulau Komodo.',
    brief: 'Terbang 2.600 meter ke timur, turun perlahan, dan mendarat di landasan Pulau Komodo. Mendarat mulus +500 poin.',
    rings: [],
    runway: { from: 2600, to: 2920, name: 'Bandara Pulau Komodo' },
    cargo: null,
  },
  {
    id: 3,
    name: 'Antar Kargo',
    goal: 'Ambil kargo di cincin oranye, lalu antar ke Bandara Raja Ampat.',
    brief: 'Ambil kargo obat di cincin oranye (1.000 m), lalu terbang dan mendarat di Bandara Raja Ampat (3.600 m). Antar selamat +500 poin.',
    rings: [],
    runway: { from: 3600, to: 3920, name: 'Bandara Raja Ampat' },
    cargo: { x: 1000, alt: 280 },
  },
];

export const SCORE = { ring: 100, landing: 500, delivery: 500, pickup: 200 };
