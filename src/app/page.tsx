import { profile } from "@/content/profile";

// Placeholder: sections (Hero, Stats, Work, Apps, Experience, ...) are built on top of this scaffold.
export default function Home() {
  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col justify-center gap-4 px-6">
      <p className="text-sm font-medium text-brand">{profile.location}</p>
      <h1 className="text-5xl font-semibold tracking-tight">{profile.name}</h1>
      <p className="text-lg text-muted-foreground">{profile.role}</p>
      <p className="max-w-xl text-muted-foreground">{profile.summary}</p>
    </main>
  );
}
