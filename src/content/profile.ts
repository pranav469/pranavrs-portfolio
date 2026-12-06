export const profile = {
  name: "Pranav RS",
  role: "Flutter Developer — Mobile App Developer",
  location: "Trivandrum, Kerala",
  email: "pranavrs3332@gmail.com",
  /** International digits only, e.g. "919745068404". Leave empty to hide the WhatsApp button. */
  whatsapp: "",
  timezone: "Asia/Kolkata",
  /** Footer copyright year; update yearly (the build forbids reading the date at prerender). */
  copyrightYear: 2026,
  siteUrl: "https://pranavrs.dev",
  availability: "Open to Flutter roles and freelance work",
  resume: "/resume/PranavRS_Resume.pdf",
  /** Set to "/images/profile.jpg" once the photo is added to public/images. */
  photo: "/images/profile.jpg" as string,
  summary:
    "Flutter developer with 2+ years building scalable cross-platform mobile apps: Bloc/Riverpod, GraphQL, Firebase, native Android/iOS interop, payment gateway SDKs and full store releases.",
  hero: {
    eyebrow: "Flutter · Android · iOS",
    headline: [
      "Flutter apps for",
      "patients, recruiters",
      "and 500+ real users.",
    ],
    sub: "I build cross-platform apps with Bloc, GraphQL and Firebase, wire up native Android code and payment SDKs, and take them all the way to the Play Store and App Store.",
    label: "<Flutter />",
    labelLine:
      "Clean architecture, native interop and releases handled end to end.",
    intro: "Flutter developer in Trivandrum, Kerala.",
  },
  stats: [
    { to: 2, suffix: "+", decimals: 0, label: "Years shipping apps" },
    { to: 5, suffix: "+", decimals: 0, label: "Apps delivered" },
    { to: 500, suffix: "+", decimals: 0, label: "Downloads on Qurocare" },
    { to: 5, suffix: "", decimals: 1, label: "Store rating" },
  ],
} as const;
