export type Experience = {
  company: string;
  url: string;
  role: string;
  period: string;
  bullets: string[];
};

export const experience: Experience[] = [
  {
    company: "4Labs",
    url: "https://www.4labsinc.com/",
    role: "Flutter Developer",
    period: "Sep 2025 – Present",
    bullets: [
      "Built core modules of Manpower Souq: job seeker/provider registration, job creation, listing and applications.",
      "Used GraphQL for efficient data fetching; added FCM push notifications and multi-language localization.",
      "Integrated CrediMax and Benefit Pay payment gateways.",
      "Owned Android and iOS releases end to end: developer accounts, store configuration, testing, publishing.",
      "Built Call App: native Android call detection (Telephony API) and WorkManager background uploads of call logs and recordings.",
    ],
  },
  {
    company: "DataValley Web Service",
    url: "https://www.linkedin.com/company/datavalley-web-services/home/",
    role: "Flutter Developer",
    period: "Aug 2024 – Sep 2025",
    bullets: [
      "Developed and deployed 5+ cross-platform apps with Flutter and Dart.",
      "Integrated REST APIs and Firebase (Authentication, Firestore) into client projects.",
      "Led a team of Flutter developers: task assignment, Agile tracking and code reviews.",
    ],
  },
];
