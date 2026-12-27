import { Link } from "wouter";
import { BrandMark } from "@/components/auth/auth-shell";

const focusOnDark =
  "outline-hidden focus-visible:ring-2 focus-visible:ring-clay focus-visible:ring-offset-2 focus-visible:ring-offset-forest";
const focusOnPaper =
  "outline-hidden focus-visible:ring-2 focus-visible:ring-sage-800 focus-visible:ring-offset-2 focus-visible:ring-offset-paper";

const steps = [
  {
    title: "Write one entry a day",
    body: "A few lines is enough. Each day on the calendar holds one entry, so there is no feed to keep up with.",
  },
  {
    title: "Rate how the day felt",
    body: "Give each day a happiness score from 1 to 10. Your reports read the scores next to what you wrote.",
  },
  {
    title: "Ask for your report",
    body: "At the end of a month with at least 7 entries, Claude can write a report that points to specific entries and suggests what to try next.",
  },
];

const privacyFacts = [
  {
    title: "Encrypted in storage",
    body: "The text of your entries and reports is encrypted before it is saved.",
  },
  {
    title: "Read by AI only when you ask",
    body: "Your entries go to Claude when you request a report or connect Claude to your journal yourself.",
  },
  {
    title: "Two-factor sign-in",
    body: "Turn it on to ask for a code from your phone as well as your password.",
  },
];

function SamplePages() {
  return (
    <div className="mx-auto w-full max-w-md lg:mx-0 lg:justify-self-end">
      <figure className="-rotate-1 rounded-lg bg-paper p-6 text-forest shadow-xs">
        <figcaption className="flex items-center justify-between gap-4 text-sm text-sage-800">
          <span>Sample entry, Tuesday</span>
          <span className="whitespace-nowrap rounded-full bg-sage-100 px-3 py-1 font-medium">Happiness 7/10</span>
        </figcaption>
        <blockquote className="mt-4 text-lg leading-relaxed">
          Long day, but I finally went for that walk by the river. Noticed I wasn&rsquo;t replaying the meeting in my
          head for once.
        </blockquote>
      </figure>
      <figure className="relative -mt-3 ml-6 rounded-lg border border-white/10 bg-forest-raised p-5 shadow-xs sm:ml-10">
        <figcaption className="text-sm font-medium text-clay">From a sample monthly report</figcaption>
        <p className="mt-2 leading-relaxed text-sage-100">
          Your three highest scores this month all came on days you walked, including Tuesday by the river. Try planning
          one walk after your next long meeting day.
        </p>
      </figure>
    </div>
  );
}

export default function Landing() {
  return (
    <div className="min-h-dvh bg-paper text-forest">
      <header className="bg-forest text-beige-50">
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <BrandMark tone="light" />
          <Link
            href="/sign-in"
            className={`inline-flex h-11 items-center whitespace-nowrap rounded-md px-3 font-medium hover:bg-white/10 ${focusOnDark}`}
          >
            Sign in
          </Link>
        </div>
      </header>

      <main>
        <section className="bg-forest text-beige-50">
          <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 pb-16 pt-10 sm:px-6 lg:grid-cols-2 lg:px-8 lg:pb-24 lg:pt-16">
            <div>
              <h1 className="text-4xl font-bold leading-[1.1] sm:text-5xl">
                Write freely. <span className="block italic text-clay">Understand yourself</span> a little better.
              </h1>
              <p className="mt-6 max-w-lg text-lg leading-relaxed text-sage-100">
                ReflectAI is a private daily journal. Write about your day, score how it felt, and get a monthly report
                that points back to what you wrote.
              </p>
              <Link
                href="/sign-up"
                className={`mt-8 inline-flex h-12 items-center rounded-md bg-white px-7 text-lg font-medium text-sage-800 transition-colors hover:bg-sage-100 hover:text-sage-900 ${focusOnDark}`}
              >
                Start journaling
              </Link>
            </div>
            <SamplePages />
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <h2 className="text-3xl font-bold">How it works</h2>
          <ol className="mt-8 grid gap-8 md:grid-cols-3 md:gap-10">
            {steps.map((step, i) => (
              <li key={step.title} className="border-t border-sage-300 pt-5">
                <h3 className="text-2xl font-semibold leading-snug">
                  <span className="mr-2 text-sage-800">{i + 1}.</span>
                  {step.title}
                </h3>
                <p className="mt-3 leading-relaxed text-sage-900">{step.body}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="bg-sage-100">
          <div className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] lg:px-8 lg:py-20">
            <div>
              <h2 className="text-3xl font-bold">Your journal stays yours</h2>
              <p className="mt-4 max-w-md leading-relaxed text-sage-900">
                Entries belong to your account and there is no sharing or social feed. The{" "}
                <Link href="/privacy-policy" className="font-medium text-sage-800 underline hover:text-sage-900">
                  privacy policy
                </Link>{" "}
                explains what is stored and who processes it.
              </p>
            </div>
            <dl className="flex flex-col gap-6">
              {privacyFacts.map((fact) => (
                <div key={fact.title}>
                  <dt className="font-display text-lg font-semibold">{fact.title}</dt>
                  <dd className="mt-1 leading-relaxed text-sage-900">{fact.body}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <section className="mx-auto flex max-w-7xl flex-col items-start gap-6 px-4 py-16 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
          <h2 className="text-3xl font-bold">How did today feel?</h2>
          <Link
            href="/sign-up"
            className={`inline-flex h-12 items-center rounded-md bg-sage-800 px-7 text-lg font-medium text-white transition-colors hover:bg-sage-900 ${focusOnPaper}`}
          >
            Write your first entry
          </Link>
        </section>
      </main>

      <footer className="border-t border-sage-200">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-8 text-sm text-sage-800 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
          <p>© {new Date().getFullYear()} ReflectAI. All rights reserved.</p>
          <nav aria-label="Footer" className="flex gap-6">
            <Link href="/privacy-policy" className="py-2 hover:text-sage-900 hover:underline">
              Privacy policy
            </Link>
            <Link href="/contact" className="py-2 hover:text-sage-900 hover:underline">
              Contact support
            </Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}
