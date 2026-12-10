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
  /** Bottom strip (px of the first screenshot) kept fixed while the screenshot scrolls. */
  footer?: { width: number; height: number };
  /** Top strip (status bar) kept fixed likewise. */
  header?: { width: number; height: number };
  /** Screenshots (from `images`) that fit the screen and should not scroll. */
  staticImages?: string[];
  /** Each entry is a list of screens shown in order inside one phone (onboarding, daily use, ...). */
  flows?: string[][];
  /** Screens in `flows` that are taller than the device and should scroll. */
  panImages?: string[];
  /** Layers (e.g. a tab bar) pinned to the bottom of the screen while a `flows` screen scrolls, keyed by that screen. */
  slideOverlays?: Record<string, SlideOverlay>;
};

/** A full-width image of `width` x `height` px, in the same scale as the screenshots. */
export type SlideOverlay = { src: string; width: number; height: number };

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
    tech: ["Flutter", "Dart", "Supabase"],
    links: {
      playStore:
        "https://play.google.com/store/apps/details?id=com.qurocare.qurocareapp&hl=en_IN",
      appStore:
        "https://apps.apple.com/us/app/qurocare-healthcare-at-home/id6764250254",
    },
    stats: { downloads: "500+", rating: "5.0" },
    images: [],
    flows: [
      [
        "/images/projects/qurocare/onboarding-1-splash.png",
        "/images/projects/qurocare/onboarding-2-login.png",
        "/images/projects/qurocare/onboarding-3-otp.png",
        "/images/projects/qurocare/onboarding-4-register.png",
      ],
      [
        "/images/projects/qurocare/booking-1-home-v3.png",
        "/images/projects/qurocare/booking-2-profile.png",
        "/images/projects/qurocare/booking-3-slots.png",
        "/images/projects/qurocare/booking-4-details.png",
        "/images/projects/qurocare/booking-5-address.png",
        "/images/projects/qurocare/booking-6-success.png",
      ],
    ],
    panImages: [
      "/images/projects/qurocare/booking-1-home-v3.png",
      "/images/projects/qurocare/booking-2-profile.png",
      "/images/projects/qurocare/booking-3-slots.png",
      "/images/projects/qurocare/booking-4-details.png",
      "/images/projects/qurocare/booking-5-address.png",
    ],
    slideOverlays: {
      "/images/projects/qurocare/booking-1-home-v3.png": {
        src: "/images/projects/qurocare/booking-1-nav.png",
        width: 393,
        height: 84,
      },
    },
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
    tech: ["Flutter", "Dart", "Supabase"],
    links: {
      playStore:
        "https://play.google.com/store/apps/details?id=com.qurocare.qurocare_pro&hl=en_IN",
      appStore:
        "https://apps.apple.com/in/app/qos-medical-provider/id6778280193",
    },
    images: [],
    flows: [
      [
        "/images/projects/qos/onboarding-1-mobile.png",
        "/images/projects/qos/onboarding-2-otp.png",
        "/images/projects/qos/onboarding-3-basic.png",
        "/images/projects/qos/onboarding-4-role.png",
      ],
      [
        "/images/projects/qos/agenda-1-home.png",
        "/images/projects/qos/agenda-2-request.png",
        "/images/projects/qos/agenda-3-accepted.png",
        "/images/projects/qos/agenda-4-details.png",
      ],
    ],
    panImages: ["/images/projects/qos/agenda-4-details.png"],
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
    links: {
      playStore:
        "https://play.google.com/store/apps/details?id=com.manpowersouq.app&hl=en_IN",
    },
    images: [
      "/images/projects/manpower-souq/splash.png",
      "/images/projects/manpower-souq/dashboard.png",
    ],
    staticImages: ["/images/projects/manpower-souq/splash.png"],
    footer: { width: 393, height: 121 },
    header: { width: 393, height: 62 },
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
