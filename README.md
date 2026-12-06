# Pranav RS — Portfolio

Next.js (App Router) · TypeScript · Tailwind CSS v4 · shadcn/ui · GSAP + Lenis · next-themes.

## Scripts

- `npm run dev` — dev server at http://localhost:3000
- `npm run build` / `npm start` — production build
- `npm run lint` · `npm run typecheck` · `npm run format`

## Editing content

All copy lives in `src/content/*.ts` (profile, experience, projects, skills, education, socials).
Project screenshots go in `public/images/projects/<slug>/`. Resume: `public/resume/PranavRS_Resume.pdf`.

## Contact form

The form sends through [EmailJS](https://www.emailjs.com) straight from the browser. Copy `.env.example` to
`.env.local` and set `NEXT_PUBLIC_EMAILJS_SERVICE_ID`, `NEXT_PUBLIC_EMAILJS_TEMPLATE_ID` and
`NEXT_PUBLIC_EMAILJS_PUBLIC_KEY` (also add them in Vercel). In the EmailJS dashboard, allow `localhost` and the
production domain, otherwise EmailJS answers 403. The template receives `from_name`, `from_email` and `message`.

## Deferred

Spotlight case-study section.

## Mascot hover and sound

Resting the pointer on Webby for about 2 seconds (desktop, when idle; a quick pass or a click does nothing, so he
stays easy to click) makes him shoot a web and swing to the far side of the screen, with a short synthesized
"thwip" (Web Audio, no audio files). He stays there until the pointer rests on him again, then swings back.
Browsers only allow sound after the first click, tap or key press on the page, so hover before that is silent; the speaker button then shows a "Click anywhere to enable sound" tip.
The speaker button near the mascot
mutes it and remembers the choice in `localStorage` (`hero-sound`). Reduced motion disables the swing and sound.

## Webby's personality

- **Sleeps hanging upside-down** from a web after 30 s idle (desktop, not with reduced motion). Any input wakes him with
  an anxious face and a denial line ("No! I wasn't sleeping!"). The lines live in `src/content/quips.ts`.
- **Spider-sense:** a fast pointer rushing toward him makes him flinch and dodge (visual only, he does not move away).
- **Idle jokes:** every 50-90 s, while the visitor is active and no tour bubble is open, he cracks a short dev joke.
- **Cola break:** scroll the page and he sips a (generic, logo-free) red cola can, with quiet fizz sounds. The can empties
  with distance, then he crushes and tosses it; after a calm scroll he sighs "Ahh!" (sometimes burps). Not during the tour.
