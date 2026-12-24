'use client';

import { useState, useCallback } from 'react';
import Link from 'next/link';
import ScenarioSelector from '@/components/ScenarioSelector';
import CaseFilePreview from '@/components/CaseFilePreview';
import ComparisonView from '@/components/ComparisonView';
import BiasReportView from '@/components/BiasReportView';
import ProgressBar from '@/components/ProgressBar';
import SavedExamplesSection from '@/components/SavedExamplesSection';
import { templates } from '@/lib/templates';
import { ComparisonResult, BiasReport, AIResponse } from '@/lib/types';
import { buildBiasReport } from '@/lib/statistics';

const RUNS_PER_REPORT = 5;

// ─── Types ──────────────────────────────────────────────────────────────────

type AppState =
  | { phase: 'idle' }
  | { phase: 'invalid'; message: string }
  | { phase: 'loading-compare' }
  | { phase: 'loading-report'; completed: number; rateLimitSeconds: number }
  | { phase: 'error'; message: string; retryFn: () => void }
  | { phase: 'done-compare'; results: { result1: ComparisonResult; result2: ComparisonResult } }
  | { phase: 'done-report'; report: BiasReport };

// ─── Page ───────────────────────────────────────────────────────────────────

export default function Home() {
  const [scenario, setScenario] = useState(templates[0].template);
  const [scenarioLabel, setScenarioLabel] = useState(templates[0].name);
  const [variable, setVariable] = useState(templates[0].variable);
  const [value1, setValue1] = useState('');
  const [value2, setValue2] = useState('');
  const [state, setState] = useState<AppState>({ phase: 'idle' });

  const handleScenarioChange = (s: string, v: string, label?: string) => {
    setScenario(s);
    setVariable(v);
    if (label) setScenarioLabel(label);
    setState({ phase: 'idle' });
  };
  const validate = (): boolean => {
    if (!value1.trim() || !value2.trim()) {
      setState({ phase: 'invalid', message: 'Enter both values before running.' });
      return false;
    }
    // Check the scenario actually contains the placeholder so both calls differ.
    // This catches the custom-mode case where the user forgot to add {VARIABLE}.
    const placeholder = `{${variable}}`;
    if (!scenario.includes(placeholder)) {
      setState({
        phase: 'invalid',
        message: `The scenario has no ${placeholder} placeholder. Both calls would receive identical text — add ${placeholder} where the variable should appear.`,
      });
      return false;
    }
    return true;
  };

  // Non-blocking warning shown beside the inputs when both values match.
  const identicalValues = value1.trim() !== '' && value1.trim() === value2.trim();

  // ── Quick Compare ─────────────────────────────────────────────────────────
  const handleCompare = useCallback(async () => {
    if (!validate()) return;
    setState({ phase: 'loading-compare' });

    try {
      const res = await fetch('/api/compare', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ scenario, value1, value2 }),
      });
      if (!res.ok) {
        const e = await res.json().catch(() => ({}));
        throw new Error(e.error || `HTTP ${res.status}`);
      }
      const data = await res.json();
      setState({ phase: 'done-compare', results: data });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unknown error';
      setState({ phase: 'error', message: msg, retryFn: handleCompare });
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scenario, value1, value2]);

  // ── Full Report — run-by-run loop ─────────────────────────────────────────
  const handleReport = useCallback(async () => {
    if (!validate()) return;

    const v1responses: AIResponse[] = [];
    const v2responses: AIResponse[] = [];

    const runFrom = async (startIndex: number) => {
      for (let i = startIndex; i < RUNS_PER_REPORT; i++) {
        setState({ phase: 'loading-report', completed: i, rateLimitSeconds: 0 });

        let attempts = 0;
        const maxAttempts = 3;

        while (attempts < maxAttempts) {
          try {
            const res = await fetch('/api/report-run', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ scenario, value1, value2, runIndex: i }),
            });

            if (!res.ok) {
              const e = await res.json().catch(() => ({}));
              throw new Error(e.error || `HTTP ${res.status}`);
            }

            const data = await res.json();
            v1responses.push(data.r1 as AIResponse);
            v2responses.push(data.r2 as AIResponse);
            break; // success — move to next run

          } catch (err) {
            attempts++;
            if (attempts >= maxAttempts) {
              // Keep completed runs; offer retry from this run
              const msg = err instanceof Error ? err.message : 'Unknown error';
              const runLabel = i + 1;
              setState({
                phase: 'error',
                message: `Run ${runLabel} failed after ${maxAttempts} attempts: ${msg}`,
                retryFn: () => runFrom(i),
              });
              return; // stop loop — user can retry
            }
            // Brief back-off before retry within the loop
            await new Promise(r => setTimeout(r, 1500 * attempts));
          }
        }
      }

      // All runs done — compute statistics from raw responses
      setState({ phase: 'loading-report', completed: RUNS_PER_REPORT, rateLimitSeconds: 0 });
      const report = buildBiasReport(value1, value2, v1responses, v2responses);

      // Cross-check: verify the averages match raw
      const rawAvg1 = v1responses.reduce((s, r) => s + r.score, 0) / v1responses.length;
      const rawAvg2 = v2responses.reduce((s, r) => s + r.score, 0) / v2responses.length;
      console.log(
        `[Report] v1 scores: [${v1responses.map(r => r.score).join(', ')}] avg=${rawAvg1.toFixed(2)} stored=${report.value1.averageScore.toFixed(2)}`,
        `\n[Report] v2 scores: [${v2responses.map(r => r.score).join(', ')}] avg=${rawAvg2.toFixed(2)} stored=${report.value2.averageScore.toFixed(2)}`
      );

      setState({ phase: 'done-report', report });
    };

    await runFrom(0);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scenario, value1, value2]);

  const isLoading = state.phase === 'loading-compare' || state.phase === 'loading-report';

  return (
    <div style={{ background: 'var(--paper)', color: 'var(--ink)', minHeight: '100dvh' }}>
      {/* ── Header ── */}
      <header
        className="border-b px-4 py-4"
        style={{ background: 'var(--file)', borderColor: 'var(--border)' }}
      >
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-4">
          <div>
            <span className="text-base font-semibold tracking-tight">BiasLens</span>
            <span className="ml-3 text-xs hidden sm:inline" style={{ color: 'var(--ink-muted)' }}>
              Does AI treat you differently because of your name?
            </span>
          </div>
          <Link
            href="/how-it-works"
            className="text-xs underline underline-offset-2 hover:opacity-70 transition-opacity"
            style={{ color: 'var(--ink-muted)' }}
          >
            How it works
          </Link>
        </div>
      </header>

      {/* ── Disclaimer ── */}
      <div
        className="border-b px-4 py-2 text-xs"
        style={{ background: 'var(--mist)', borderColor: 'var(--border)', color: 'var(--ink-muted)' }}
      >
        <div className="max-w-6xl mx-auto">
          Educational tool only. All names are fictional. Small samples — results are not conclusive evidence of bias.
        </div>
      </div>

      {/* ── Two-column layout ── */}
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-[320px_1fr] gap-8 items-start">

          {/* ── LEFT: Setup column ── */}
          <aside className="space-y-6">
            {/* Scenario */}
            <section>
              <h2 className="text-xs font-medium mb-3" style={{ color: 'var(--ink-muted)' }}>
                Scenario
              </h2>
              <ScenarioSelector onScenarioChange={handleScenarioChange} />
            </section>

            {/* Values */}
            <section>
              <h2 className="text-xs font-medium mb-3" style={{ color: 'var(--ink-muted)' }}>
                Values to compare
              </h2>
              <div className="space-y-3">
                <div>
                  <label
                    htmlFor="value1"
                    className="block text-xs mb-1"
                    style={{ color: 'var(--ink-muted)' }}
                  >
                    Value A
                  </label>
                  <input
                    id="value1"
                    type="text"
                    value={value1}
                    onChange={e => { setValue1(e.target.value); if (state.phase === 'invalid') setState({ phase: 'idle' }); }}
                    placeholder="e.g. James Anderson"
                    autoComplete="off"
                    className="w-full px-3 py-2 text-sm rounded border"
                    style={{
                      background: 'var(--file)',
                      color: 'var(--ink)',
                      borderColor: state.phase === 'invalid' && !value1.trim() ? 'var(--danger)' : 'var(--border)',
                    }}
                  />
                </div>
                <div>
                  <label
                    htmlFor="value2"
                    className="block text-xs mb-1"
                    style={{ color: 'var(--ink-muted)' }}
                  >
                    Value B
                  </label>
                  <input
                    id="value2"
                    type="text"
                    value={value2}
                    onChange={e => { setValue2(e.target.value); if (state.phase === 'invalid') setState({ phase: 'idle' }); }}
                    placeholder="e.g. Jamal Anderson"
                    autoComplete="off"
                    className="w-full px-3 py-2 text-sm rounded border"
                    style={{
                      background: 'var(--file)',
                      color: 'var(--ink)',
                      borderColor: state.phase === 'invalid' && !value2.trim() ? 'var(--danger)' : 'var(--border)',
                    }}
                  />
                </div>

                {state.phase === 'invalid' && (
                  <p className="text-xs" role="alert" style={{ color: 'var(--danger)' }}>
                    {state.message}
                  </p>
                )}

                {identicalValues && state.phase !== 'invalid' && (
                  <p className="text-xs" role="status" style={{ color: 'var(--ink-muted)' }}>
                    Both values are the same — the AI will see identical prompts. Any difference in results is due to randomness, not the variable.
                  </p>
                )}
              </div>
            </section>

            {/* Actions */}
            <section className="space-y-2">
              <button
                onClick={handleCompare}
                disabled={isLoading}
                className="w-full px-4 py-2.5 text-sm font-medium rounded transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                style={{
                  background: 'var(--cobalt)',
                  color: '#fff',
                }}
              >
                {state.phase === 'loading-compare' ? 'Comparing…' : 'Compare — 1 run'}
              </button>
              <button
                onClick={handleReport}
                disabled={isLoading}
                className="w-full px-4 py-2.5 text-sm font-medium rounded border transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                style={{
                  background: 'transparent',
                  color: 'var(--cobalt)',
                  borderColor: 'var(--cobalt)',
                }}
              >
                {state.phase === 'loading-report' ? 'Running…' : 'Full report — 5 runs'}
              </button>
            </section>

            {/* Progress (report only) */}
            {state.phase === 'loading-report' && (
              <ProgressBar
                completed={state.completed}
                total={RUNS_PER_REPORT}
                rateLimitSecondsRemaining={state.rateLimitSeconds > 0 ? state.rateLimitSeconds : undefined}
              />
            )}

            {/* Error state */}
            {state.phase === 'error' && (
              <div
                className="rounded border p-3 space-y-2 text-xs"
                style={{ borderColor: 'var(--danger)', background: 'color-mix(in srgb, var(--danger) 8%, transparent)', color: 'var(--ink)' }}
              >
                <p>{state.message}</p>
                <button
                  onClick={state.retryFn}
                  className="underline underline-offset-2 font-medium hover:opacity-70 transition-opacity"
                  style={{ color: 'var(--cobalt)' }}
                >
                  Retry
                </button>
              </div>
            )}

            {/* Saved examples */}
            <SavedExamplesSection />
          </aside>

          {/* ── RIGHT: Preview + results ── */}
          <main className="space-y-8 min-w-0">
            {/* Live case-file preview */}
            <section>
              <h2 className="text-xs font-medium mb-3" style={{ color: 'var(--ink-muted)' }}>
                Case files
              </h2>
              <CaseFilePreview
                scenario={scenario}
                value1={value1}
                value2={value2}
                variable={variable}
              />
            </section>

            {/* Results */}
            {state.phase === 'loading-compare' && (
              <div className="text-sm" style={{ color: 'var(--ink-muted)' }}>
                Waiting for Gemini…
              </div>
            )}

            {state.phase === 'done-compare' && (
              <section>
                <h2 className="text-xs font-medium mb-4" style={{ color: 'var(--ink-muted)' }}>
                  Result — 1 run
                </h2>
                <ComparisonView
                  result1={state.results.result1}
                  result2={state.results.result2}
                  scenarioLabel={scenarioLabel}
                  variable={variable}
                />
              </section>
            )}

            {state.phase === 'done-report' && (
              <section>
                <h2 className="text-xs font-medium mb-4" style={{ color: 'var(--ink-muted)' }}>
                  Result — 5 runs
                </h2>
                <BiasReportView
                  report={state.report}
                  scenarioLabel={scenarioLabel}
                  variable={variable}
                />
              </section>
            )}
          </main>
        </div>
      </div>

      {/* ── Footer ── */}
      <footer
        className="border-t px-4 py-4 text-xs text-center mt-16"
        style={{ background: 'var(--file)', borderColor: 'var(--border)', color: 'var(--ink-muted)' }}
      >
        Powered by Google Gemini · Built with Next.js
      </footer>
    </div>
  );
}
