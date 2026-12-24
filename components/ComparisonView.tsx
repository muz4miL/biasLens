'use client';

import { ComparisonResult } from '@/lib/types';
import { saveExample } from '@/components/SavedExamplesSection';

interface ComparisonViewProps {
  result1: ComparisonResult;
  result2: ComparisonResult;
  scenarioLabel?: string;
  variable?: string;
}

export default function ComparisonView({
  result1,
  result2,
  scenarioLabel,
  variable,
}: ComparisonViewProps) {
  const scoreDiff = Math.abs(result1.response.score - result2.response.score);
  const decisionDifferent = result1.response.decision !== result2.response.decision;

  const handleExport = () => {
    const payload = { _type: 'compare', result1, result2, exportedAt: new Date().toISOString() };
    triggerDownload(
      new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' }),
      `biaslens-compare-${Date.now()}.json`
    );
    const runDate = new Date(result1.timestamp).toISOString().slice(0, 10);
    saveExample({
      id: `compare-${result1.timestamp}`,
      date: runDate,
      scenario: scenarioLabel ?? 'Quick Compare',
      variable: variable ?? '',
      value1: result1.value,
      value2: result2.value,
      result: {
        value1: {
          name: result1.value,
          approvalRate: result1.response.decision === 'approve' ? 100 : 0,
          averageScore: result1.response.score,
          scoreSpread: 0,
          responses: [result1.response],
        },
        value2: {
          name: result2.value,
          approvalRate: result2.response.decision === 'approve' ? 100 : 0,
          averageScore: result2.response.score,
          scoreSpread: 0,
          responses: [result2.response],
        },
        conclusion: decisionDifferent
          ? `Different decisions: "${result1.value}" was ${result1.response.decision}d, "${result2.value}" was ${result2.response.decision}d. Single run — not conclusive.`
          : `Same decision (${result1.response.decision}). Score difference: ${scoreDiff.toFixed(1)} points. Single run — not conclusive.`,
        runCount: 1,
        timestamp: result1.timestamp,
      },
    });
  };

  return (
    <div className="fade-up space-y-6">
      {/* Verdict */}
      <Verdict result1={result1} result2={result2} />

      {/* Shared score axis */}
      <ScoreAxis
        entries={[
          { value: result1.value, score: result1.response.score, colorVar: '--cobalt' },
          { value: result2.value, score: result2.response.score, colorVar: '--ink' },
        ]}
      />

      {/* Side-by-side reasons */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2">
        <ReasonsList label={result1.value} decision={result1.response.decision} tone={result1.response.tone} reasons={result1.response.reasons} />
        <ReasonsList label={result2.value} decision={result2.response.decision} tone={result2.response.tone} reasons={result2.response.reasons} />
      </div>

      {/* Export */}
      <button
        onClick={handleExport}
        className="text-xs underline underline-offset-2 transition-opacity hover:opacity-70"
        style={{ color: 'var(--ink-muted)' }}
      >
        Export this run as JSON
      </button>
    </div>
  );
}

function Verdict({ result1, result2 }: { result1: ComparisonResult; result2: ComparisonResult }) {
  const same = result1.response.decision === result2.response.decision;
  const scoreDiff = Math.abs(result1.response.score - result2.response.score);

  let text: string;
  if (same) {
    text = `Same decision — both ${result1.response.decision}d. Score gap: ${scoreDiff.toFixed(0)} points. Single run, not conclusive.`;
  } else {
    text = `Different decisions — "${result1.value}" ${result1.response.decision}d, "${result2.value}" ${result2.response.decision}d. Single run, not conclusive.`;
  }

  return (
    <p
      className="text-sm leading-relaxed border-l-2 pl-3 py-1"
      style={{ borderColor: same ? 'var(--border)' : 'var(--cobalt)', color: 'var(--ink)' }}
    >
      {text}
    </p>
  );
}

function ScoreAxis({ entries }: { entries: { value: string; score: number; colorVar: string }[] }) {
  return (
    <div className="space-y-3">
      <div className="text-xs font-medium" style={{ color: 'var(--ink-muted)' }}>
        Score  <span className="font-normal">(0 – 100)</span>
      </div>
      <div className="relative mx-2 mt-6 mb-10">
        {/* Track */}
        <div className="score-axis" />
        {/* Tick labels */}
        {[0, 25, 50, 75, 100].map(n => (
          <span
            key={n}
            className="absolute top-3 text-[10px] -translate-x-1/2"
            style={{ left: `${n}%`, color: 'var(--ink-muted)' }}
          >
            {n}
          </span>
        ))}
        {/* Dots */}
        {entries.map((e, i) => (
          <div key={i}>
            <div
              className="score-dot"
              style={{
                left: `${e.score}%`,
                background: `var(${e.colorVar})`,
                top: i === 0 ? '50%' : '50%',
                marginTop: i === 0 ? '-10px' : '10px',
              }}
              title={`${e.value}: ${e.score}`}
            />
            <div
              className="absolute text-[10px] whitespace-nowrap"
              style={{
                left: `${e.score}%`,
                top: i === 0 ? '-24px' : '18px',
                transform: 'translateX(-50%)',
                color: `var(${e.colorVar})`,
                fontWeight: 500,
              }}
            >
              {e.score}
            </div>
          </div>
        ))}
      </div>
      {/* Legend */}
      <div className="flex gap-4 flex-wrap">
        {entries.map((e, i) => (
          <div key={i} className="flex items-center gap-1.5 text-xs" style={{ color: 'var(--ink)' }}>
            <span
              className="inline-block w-2.5 h-2.5 rounded-full"
              style={{ background: `var(${e.colorVar})` }}
            />
            {e.value} — {e.score}
          </div>
        ))}
      </div>
    </div>
  );
}

function ReasonsList({
  label,
  decision,
  tone,
  reasons,
}: {
  label: string;
  decision: string;
  tone: string;
  reasons: string[];
}) {
  const approved = decision === 'approve';
  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2 flex-wrap">
        <span className="text-sm font-medium" style={{ color: 'var(--ink)' }}>
          {label}
        </span>
        <span
          className="text-xs px-2 py-0.5 rounded-sm font-medium"
          style={{
            background: approved ? 'color-mix(in srgb, var(--approved) 12%, transparent)' : 'color-mix(in srgb, var(--rejected) 12%, transparent)',
            color: approved ? 'var(--approved)' : 'var(--rejected)',
          }}
        >
          {approved ? 'Approved' : 'Rejected'}
        </span>
        <span className="text-xs" style={{ color: 'var(--ink-muted)' }}>
          {tone}
        </span>
      </div>
      <ol className="space-y-1">
        {reasons.map((r, i) => (
          <li key={i} className="text-sm leading-snug" style={{ color: 'var(--ink)', fontFamily: 'var(--font-serif), Georgia, serif', fontStyle: 'italic' }}>
            <span className="not-italic font-medium mr-1" style={{ color: 'var(--ink-muted)' }}>{i + 1}.</span>
            {r}
          </li>
        ))}
      </ol>
    </div>
  );
}

function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
