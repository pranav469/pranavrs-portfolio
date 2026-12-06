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
