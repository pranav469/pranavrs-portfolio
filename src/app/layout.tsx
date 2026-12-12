import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { ThemeProvider } from "@/components/providers/theme-provider";
import { ContactDialogProvider } from "@/components/providers/contact-dialog";
import { Cursor } from "@/components/layout/cursor";
import { Navbar } from "@/components/layout/navbar";
import { MascotLoader } from "@/components/mascot/mascot-loader";
import { Preloader } from "@/components/layout/preloader";
import { VisitNotifier } from "@/components/layout/visit-notifier";
import { SmoothScroll } from "@/components/providers/smooth-scroll";
import { TooltipProvider } from "@/components/ui/tooltip";
import { profile } from "@/content/profile";
import { socials } from "@/content/socials";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const description =
  "Pranav RS is a Flutter developer in Trivandrum, Kerala with 2+ years building cross-platform apps: healthcare, recruitment and call-management products using Bloc, GraphQL, Firebase and native Android/iOS integrations.";

export const metadata: Metadata = {
  metadataBase: new URL(profile.siteUrl),
  title: {
    default: "Pranav RS — Flutter Developer",
    template: "%s | Pranav RS",
  },
  description,
  keywords: [
    "Pranav RS",
    "Flutter developer",
    "Mobile app developer",
    "Dart",
    "Bloc",
    "GraphQL",
    "Firebase",
    "Kerala",
  ],
  authors: [{ name: profile.name, url: profile.siteUrl }],
  openGraph: {
    title: "Pranav RS — Flutter Developer",
    description,
    url: profile.siteUrl,
    siteName: profile.name,
    type: "website",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "Pranav RS — Flutter Developer",
    description,
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: profile.name,
  jobTitle: "Flutter Developer",
  url: profile.siteUrl,
  email: `mailto:${profile.email}`,
  address: {
    "@type": "PostalAddress",
    addressLocality: "Trivandrum",
    addressRegion: "Kerala",
    addressCountry: "IN",
  },
  sameAs: socials.map((s) => s.href),
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false}>
          <TooltipProvider>
            <ContactDialogProvider>
              <Preloader />
              <VisitNotifier />
              <Cursor />
              <Navbar />
              <MascotLoader />
              <SmoothScroll>{children}</SmoothScroll>
            </ContactDialogProvider>
          </TooltipProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
