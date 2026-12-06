import { projects } from "./projects";

export const mascotName = "Webby";

const liveCount = projects.filter((p) => p.live).length;

/** Stops on the guided tour. `id` is the section id the mascot scrolls to. */
export const tourSteps = [
  {
    id: "top",
    text: `Hi, I'm ${mascotName}, Pranav's guide. He builds Flutter apps people actually use.`,
  },
  {
    id: "work",
    text: "Four apps to start with, from patient healthcare to recruiter call tracking.",
  },
  {
    id: "apps",
    text: `${liveCount} are live on the stores. Qurocare has 500+ downloads and a 5.0 rating.`,
  },
  {
    id: "stack",
    text: "Bloc, GraphQL, Firebase, native Android: the tools he ships with.",
  },
  {
    id: "experience",
    text: "2+ years across DataValley and 4Labs, including owning store releases.",
  },
  {
    id: "education",
    text: "A BSc in Computer Science, plus Flutter and Git courses.",
  },
  { id: "contact", text: "That's the tour. Like what you see? Say hi." },
] as const;
