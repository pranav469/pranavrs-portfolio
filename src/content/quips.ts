/** Things Webby says. Kept here so the copy is easy to change. */

export const wakeLines = [
  "No! I wasn't sleeping!",
  "I was just resting my eyes...",
  "Sleeping? Me? Never!",
  "I saw everything. Probably.",
  "Who said nap? Not me!",
  "Awake! Totally awake!",
];

export const idleJokes = [
  "Hot reload? I'm more of a hot swing person.",
  "Null safety? Never met her.",
  "Widgets all the way down.",
  "I'd debug it, but my web is stuck.",
  "setState and chill.",
  "Pranav ships apps. I ship webs.",
  "Why did the Flutter dev swing? To reach the next build.",
  "My favourite widget? The Spider... man, I mean Stack.",
  "Is it a bug? Or a feature with legs?",
  "Pssst. The résumé is just a click away.",
];

/** Returns a picker that never gives the same line twice in a row. */
export function makePicker(lines: string[]) {
  let last = -1;
  return () => {
    let i = Math.floor(Math.random() * lines.length);
    if (i === last) i = (i + 1) % lines.length;
    last = i;
    return lines[i];
  };
}
