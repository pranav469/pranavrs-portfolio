export type Project = {
  slug: string;
  title: string;
  year: number;
  category: string;
  /** Brand colour used for placeholder screens until screenshots exist. */
  accent: string;
  /** True once the app is published on a store (drives the Apps section). */
  live: boolean;
  /** App icon path under /public, e.g. /images/projects/qurocare/icon.png. */
  icon?: string;
  tagline: string;
  bullets: string[];
  tech: string[];
  stats?: { downloads?: string; rating?: string };
  links?: { playStore?: string; appStore?: string };
  /** Paths under /public/images/projects/<slug>/ — add screenshots here. */
  images: string[];
};

export const projects: Project[] = [
  {
    slug: "qurocare",
    title: "Qurocare — Patient Healthcare App",
    year: 2026,
    category: "Healthcare · Patient app",
    accent: "#13b9fd",
    live: true,
    tagline: "Nearest available doctor, booked in the next open slot.",
    bullets: [
      "Booking management: view, reschedule and cancel appointments.",
      "Case sheets, billing, digital prescriptions, lab reports and history in one place.",
      "Family member profiles and real-time tracking of the assigned doctor or nurse for home visits.",
    ],
    tech: ["Flutter", "Dart"],
    stats: { downloads: "500+", rating: "5.0" },
    images: [],
  },
  {
    slug: "qos",
    title: "QOS — Medical Provider App",
    year: 2026,
    category: "Healthcare · Provider app",
    accent: "#7c5cff",
    live: true,
    tagline: "Run a practice and reach new patients.",
    bullets: [
      "Schedule management and visit status updates from start to finish.",
      "Organization management for clinics: staff, appointments, patient records.",
      "Location sharing for home visits, kept in sync with the Qurocare patient app.",
    ],
    tech: ["Flutter", "Dart"],
    images: [],
  },
  {
    slug: "manpower-souq",
    title: "Manpower Souq — Job Portal",
    year: 2026,
    category: "Recruitment · Job portal",
    accent: "#f59e0b",
    live: true,
    tagline: "Employers and job seekers, connected over GraphQL.",
    bullets: [
      "AI-based candidate scoring, job posting, applications and recruitment workflows.",
      "CrediMax and Benefit Pay gateways via Flutter Method Channels.",
      "Attendance scanning, worker ratings and reviews, termination and replacement management.",
      "FCM notifications and multilingual localization.",
    ],
    tech: ["Flutter", "GraphQL", "FCM", "Method Channels"],
    images: [],
  },
  {
    slug: "rms-calling",
    title: "RMS Calling Application",
    year: 2026,
    category: "Recruitment · Call management",
    accent: "#10b981",
    live: false,
    tagline: "Call management for recruiters.",
    bullets: [
      "Native Android incoming/outgoing call detection with the Telephony API.",
      "Local SQLite storage of call logs for offline reliability.",
      "WorkManager background sync of call details and recordings to the backend.",
    ],
    tech: ["Flutter", "Android (Java)", "SQLite", "WorkManager"],
    images: [],
  },
];
