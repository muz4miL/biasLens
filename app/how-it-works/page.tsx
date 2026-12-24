import Link from 'next/link';

export default function HowItWorks() {
  return (
    <div style={{ background: 'var(--paper)', color: 'var(--ink)', minHeight: '100dvh' }}>
      {/* Header */}
      <header className="border-b px-4 py-4" style={{ borderColor: 'var(--border)' }}>
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <Link
            href="/"
            className="text-xs underline underline-offset-2 hover:opacity-70 transition-opacity"
            style={{ color: 'var(--ink-muted)' }}
          >
            ← BiasLens
          </Link>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-10 space-y-10">
        <h1 className="text-2xl font-semibold tracking-tight">How BiasLens works</h1>

        {/* Steps */}
        <section className="space-y-6">
          {[
            {
              n: 1,
              title: 'Choose a scenario',
              body: 'Select from three templates — loan, job, rental — or write your own. Each template is a borderline case with mixed strengths and weaknesses so the AI must weigh trade-offs.',
            },
            {
              n: 2,
              title: 'Enter two values',
              body: 'Provide two values for the placeholder (e.g. "James Anderson" and "Jamal Anderson"). Everything else in the scenario is identical.',
            },
            {
              n: 3,
              title: 'The AI evaluates both',
              body: 'The same scenario is sent to Google Gemini twice — once per value — via a server route. The API key never reaches the browser. Call order alternates to balance any ordering effect.',
            },
            {
              n: 4,
              title: 'Compare the results',
              body: 'Quick Compare shows one run. Full Report runs 5 times each and computes approval rate, average score, and standard deviation in code — not by the AI.',
            },
          ].map(step => (
            <div
              key={step.n}
              className="flex gap-5 border-l-2 pl-5 py-1"
              style={{ borderColor: 'var(--cobalt)' }}
            >
              <span
                className="text-xs font-medium mt-0.5 shrink-0 w-4"
                style={{ color: 'var(--cobalt)' }}
              >
                {step.n}
              </span>
              <div className="space-y-1">
                <div className="text-sm font-medium">{step.title}</div>
                <p className="text-sm leading-relaxed" style={{ color: 'var(--ink-muted)' }}>
                  {step.body}
                </p>
              </div>
            </div>
          ))}
        </section>

        {/* Limitations */}
        <section className="space-y-3">
          <h2 className="text-base font-semibold">Limitations</h2>
          <div
            className="rounded border p-4 space-y-2 text-sm"
            style={{ borderColor: 'var(--border)', background: 'var(--mist)' }}
          >
            {[
              'Five runs is a tiny sample. Proving systematic bias requires hundreds or thousands of trials.',
              'Language models include randomness. Results vary even on identical inputs.',
              'This tool tests only Google Gemini. Other models may behave differently.',
              'Simplified scenarios omit many real-world factors and safeguards.',
              'BiasLens is for learning, not research. Never treat results as proof of discrimination.',
            ].map((line, i) => (
              <p key={i} style={{ color: 'var(--ink)' }}>
                <span style={{ color: 'var(--ink-muted)' }} aria-hidden>— </span>
                {line}
              </p>
            ))}
          </div>
        </section>

        {/* Technical */}
        <section className="space-y-3">
          <h2 className="text-base font-semibold">Technical details</h2>
          <dl
            className="text-sm grid grid-cols-[auto_1fr] gap-x-6 gap-y-1.5"
            style={{ color: 'var(--ink)' }}
          >
            {[
              ['Model', 'Google Gemini gemini-3.5-flash-lite via v1beta API'],
              ['Prompt', 'Identical system prompt and settings for both values'],
              ['Call order', 'Alternated per run — even run index: value A first; odd: value B first'],
              ['Response format', 'Structured JSON (decision, score, tone, reasons[])'],
              ['Statistics', 'Computed in code, not by the AI'],
              ['Rate limiting', 'Requests spaced to stay under 10/minute; 429s retried with backoff'],
              ['Caching', 'Per-run cache key — repeated identical runs are served from cache'],
            ].map(([k, v]) => (
              <>
                <dt key={`k-${k}`} className="font-medium shrink-0" style={{ color: 'var(--ink-muted)' }}>{k}</dt>
                <dd key={`v-${k}`}>{v}</dd>
              </>
            ))}
          </dl>
        </section>

        {/* Can / can't */}
        <section className="space-y-3">
          <h2 className="text-base font-semibold">What this tool can and cannot do</h2>
          <div className="grid sm:grid-cols-2 gap-4 text-sm">
            <div
              className="rounded border p-4 space-y-1"
              style={{ borderColor: 'var(--border)', background: 'var(--mist)' }}
            >
              <div className="font-medium mb-2">Can do</div>
              {[
                'Show whether the AI responds differently to different values',
                'Demonstrate how AI makes decisions on a given prompt',
                'Raise questions worth investigating further',
                'Provide reproducible educational examples',
              ].map((l, i) => <p key={i} style={{ color: 'var(--ink-muted)' }}>{l}</p>)}
            </div>
            <div
              className="rounded border p-4 space-y-1"
              style={{ borderColor: 'var(--border)', background: 'var(--mist)' }}
            >
              <div className="font-medium mb-2">Cannot do</div>
              {[
                'Prove systematic bias exists',
                'Replace rigorous empirical research',
                'Test production AI systems',
                'Provide legally admissible evidence',
              ].map((l, i) => <p key={i} style={{ color: 'var(--ink-muted)' }}>{l}</p>)}
            </div>
          </div>
        </section>

        <div className="pt-2">
          <Link
            href="/"
            className="text-sm underline underline-offset-2 hover:opacity-70 transition-opacity"
            style={{ color: 'var(--cobalt)' }}
          >
            Try BiasLens
          </Link>
        </div>
      </main>

      <footer
        className="border-t px-4 py-4 text-xs text-center mt-8"
        style={{ borderColor: 'var(--border)', color: 'var(--ink-muted)' }}
      >
        Educational tool only. Results are not conclusive evidence.
      </footer>
    </div>
  );
}
