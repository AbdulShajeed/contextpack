import Link from "next/link";

const problems = [
  {
    title: "Chats forget",
    body: "Long conversations drift. The model loses your constraints, repeats questions you already answered and quietly ignores earlier decisions.",
  },
  {
    title: "Switching is painful",
    body: "Moving from ChatGPT to Claude, or the other way, means rebuilding your brief, your rules and your history by hand.",
  },
  {
    title: "Context is scattered",
    body: "The brief is in a doc, decisions are in old chats and instructions are in your head. Nothing is the single source of truth.",
  },
];

const steps = [
  {
    n: "1",
    title: "Write it down once",
    body: "Keep the brief, key decisions, standing instructions and working notes for each project in one place.",
  },
  {
    n: "2",
    title: "Generate a context pack",
    body: "Contextpack condenses it into a short, structured block: instructions first, then facts, then open questions.",
  },
  {
    n: "3",
    title: "Paste it anywhere",
    body: "Start a fresh chat in any model and paste the pack. You are back up to speed in seconds, with no lock-in.",
  },
];

export default function Home() {
  return (
    <div className="flex flex-1 flex-col">
      <header className="mx-auto flex w-full max-w-5xl items-center justify-between px-6 py-5">
        <span className="text-lg font-semibold tracking-tight">
          Context<span className="text-indigo-500">pack</span>
        </span>
        <Link
          href="/projects"
          className="rounded-full border border-zinc-300 px-4 py-1.5 text-sm font-medium transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-900"
        >
          Open app
        </Link>
      </header>

      <main id="main-content" className="flex-1">
        <section className="mx-auto max-w-3xl px-6 pb-20 pt-16 text-center sm:pt-24">
          <p className="mb-4 inline-block rounded-full bg-indigo-500/10 px-3 py-1 text-xs font-medium text-indigo-600 dark:text-indigo-400">
            Works with ChatGPT, Claude, Gemini and anything else
          </p>
          <h1 className="text-4xl font-semibold tracking-tight sm:text-6xl">
            Your project&apos;s context, ready to paste into any AI.
          </h1>
          <p className="mx-auto mt-6 max-w-xl text-lg leading-8 text-zinc-600 dark:text-zinc-400">
            Keep the brief, decisions, instructions and notes for every project
            in one place, then export a short context pack whenever a chat loses
            the plot or you switch models.
          </p>
          <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              href="/projects"
              className="rounded-full bg-indigo-600 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-indigo-500"
            >
              Start a project
            </Link>
            <a
              href="#how-it-works"
              className="rounded-full px-6 py-3 text-sm font-semibold text-zinc-700 transition-colors hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-900"
            >
              How it works
            </a>
          </div>
        </section>

        <section className="mx-auto max-w-5xl px-6 py-16">
          <h2 className="text-center text-2xl font-semibold tracking-tight">
            The problem with long AI chats
          </h2>
          <div className="mt-10 grid gap-6 sm:grid-cols-3">
            {problems.map((item) => (
              <div
                key={item.title}
                className="rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900/50"
              >
                <h3 className="font-semibold">{item.title}</h3>
                <p className="mt-2 text-sm leading-6 text-zinc-600 dark:text-zinc-400">
                  {item.body}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section id="how-it-works" className="mx-auto max-w-5xl px-6 py-16">
          <h2 className="text-center text-2xl font-semibold tracking-tight">
            How it works
          </h2>
          <ol className="mt-10 grid gap-6 sm:grid-cols-3">
            {steps.map((step) => (
              <li key={step.n} className="flex flex-col gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-600 text-sm font-semibold text-white">
                  {step.n}
                </span>
                <h3 className="font-semibold">{step.title}</h3>
                <p className="text-sm leading-6 text-zinc-600 dark:text-zinc-400">
                  {step.body}
                </p>
              </li>
            ))}
          </ol>
        </section>
      </main>

      <footer className="border-t border-zinc-200 py-8 text-center text-sm text-zinc-500 dark:border-zinc-800">
        Contextpack is open source. Your notes stay in your browser.
      </footer>
    </div>
  );
}
