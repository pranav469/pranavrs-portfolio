export const profile = {
  name: "Pranav RS",
  role: "Flutter Developer — Mobile App Developer",
  location: "Trivandrum, Kerala",
  email: "pranavrs3332@gmail.com",
  siteUrl: "https://pranavrs.dev",
  availability: "Open to Flutter roles and freelance work",
  resume: "/resume/PranavRS_Resume.pdf",
  /** Set to "/images/profile.jpg" once the photo is added to public/images. */
  photo: "" as string,
  summary:
    "Flutter developer with 2+ years building scalable cross-platform mobile apps: Bloc/Riverpod, GraphQL, Firebase, native Android/iOS interop, payment gateway SDKs and full store releases.",
  stats: [
    { value: "2+", label: "Years shipping" },
    { value: "5+", label: "Apps delivered" },
    { value: "500+", label: "Downloads (Qurocare)" },
    { value: "5.0", label: "Store rating" },
  ],
} as const;
