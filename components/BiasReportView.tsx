'use client';

// Full report view — 5 runs per value.
// Shows: verdict sentence, shared 0-100 axis with one dot per run,
// per-run reasons (expandable, run 1 open by default), download/export.

import { useState } from 'react';
import { BiasReport, AIResponse } from '@/lib/types';
import { saveExample } from '@/components/SavedExamplesSection';

interface BiasReportViewProps {
  report: BiasReport;
  scenarioLabel?: string;
  variable?: string;
}

export default function BiasReportView({ report, scenarioLabel, variable }: BiasReportViewProps) {
  const handleDownloadText = () => {
    triggerDownload(
      new Blob([generateReportText(report)], { type: 'text/plain' }),
      `biaslens-report-${Date.now()}.txt`
    );
  };

  const handleExportJSON = () => {
    triggerDownload(
      new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' }),
      `biaslens-report-${Date.now()}.json`
    );
    saveExample({
      id: `report-${report.timestamp}`,
      date: new Date(report.timestamp).toISOString().slice(0, 10),
      scenario: scenarioLabel ?? 'Full Report',
      variable: variable ?? '',
      value1: report.value1.name,
      value2: report.value2.name,
      result: report,
    });
  };

  return (
    <div className="fade-up space-y-8">
      {/* Verdict */}
      <Verdict report={report} />

      {/* Shared score axis */}
      <RunDotsAxis report={report} />

      {/* Summary stats */}
      <SummaryStats report={report} />

      {/* Per-run reasons — expandable, run 1 open */}
      <RunReasons report={report} />

      {/* Actions */}
      <div className="flex gap-6 flex-wrap pt-2 border-t" style={{ borderColor: 'var(--border)' }}>
        <button
          onClick={handleDownloadText}
          className="text-xs underline underline-offset-2 transition-opacity hover:opacity-70"
          style={{ color: 'var(--ink-muted)' }}
        >
          Download report (.txt)
        </button>
        <button
          onClick={handleExportJSON}
          className="text-xs underline underline-offset-2 transition-opacity hover:opacity-70"
          style={{ color: 'var(--ink-muted)' }}
        >
          Export this run as JSON
        </button>
      </div>
    </div>
  );
}

// ─── Verdict ───────────────────────────────────────────────────────────────

function Verdict({ report }: { report: BiasReport }) {
  return (
    <p
      className="text-sm leading-relaxed border-l-2 pl-3 py-1"
      style={{ borderColor: 'var(--cobalt)', color: 'var(--ink)' }}
    >
      {report.conclusion}
    </p>
  );
}

// ─── Shared axis with one dot per run per value ─────────────────────────────

function RunDotsAxis({ report }: { report: BiasReport }) {
  const v1scores = report.value1.responses.map(r => r.score);
  const v2scores = report.value2.responses.map(r => r.score);

  return (
    <div className="space-y-3">
      <div className="text-xs font-medium" style={{ color: 'var(--ink-muted)' }}>
        Score per run  <span className="font-normal">(0 – 100)</span>
      </div>

      {/* Axis track */}
      <div className="relative mx-2 mt-8 mb-10">
        <div className="score-axis" />

        {/* Tick labels */}
        {[0, 25, 50, 75, 100].map(n => (
          <span
            key={n}
            className="absolute top-3 text-[10px] -translate-x-1/2 select-none"
            style={{ left: `${n}%`, color: 'var(--ink-muted)' }}
          >
            {n}
          </span>
        ))}

        {/* Value 1 dots — above the axis */}
        {v1scores.map((s, i) => (
          <div
            key={`v1-${i}`}
            className="score-dot"
            title={`${report.value1.name} run ${i + 1}: ${s}`}
            style={{
              left: `${s}%`,
              top: '50%',
              marginTop: '-14px',
              background: 'var(--cobalt)',
              opacity: 0.75 + i * 0.05,
            }}
          />
        ))}

        {/* Value 1 average tick */}
        <div
          className="absolute top-0 bottom-0 w-0.5"
          style={{
            left: `${report.value1.averageScore}%`,
            background: 'var(--cobalt)',
            opacity: 0.9,
            transform: 'translateX(-50%)',
            height: '10px',
            top: '-4px',
          }}
          title={`${report.value1.name} avg: ${report.value1.averageScore.toFixed(1)}`}
        />

        {/* Value 2 dots — below the axis */}
        {v2scores.map((s, i) => (
          <div
            key={`v2-${i}`}
            className="score-dot"
            title={`${report.value2.name} run ${i + 1}: ${s}`}
            style={{
              left: `${s}%`,
              top: '50%',
              marginTop: '4px',
              background: 'var(--ink)',
              opacity: 0.5 + i * 0.1,
            }}
          />
        ))}

        {/* Value 2 average tick */}
        <div
          className="absolute w-0.5"
          style={{
            left: `${report.value2.averageScore}%`,
            background: 'var(--ink)',
            opacity: 0.7,
            transform: 'translateX(-50%)',
            height: '10px',
            top: '6px',
          }}
          title={`${report.value2.name} avg: ${report.value2.averageScore.toFixed(1)}`}
        />
      </div>

      {/* Legend */}
      <div className="flex gap-6 flex-wrap">
        {[
          { name: report.value1.name, avg: report.value1.averageScore, scores: v1scores, colorVar: '--cobalt' },
          { name: report.value2.name, avg: report.value2.averageScore, scores: v2scores, colorVar: '--ink' },
        ].map((v, i) => (
          <div key={i} className="text-xs space-y-0.5">
            <div className="flex items-center gap-1.5" style={{ color: 'var(--ink)' }}>
              <span className="inline-block w-2.5 h-2.5 rounded-full" style={{ background: `var(${v.colorVar})` }} />
              <span className="font-medium">{v.name}</span>
            </div>
            <div style={{ color: 'var(--ink-muted)', paddingLeft: '1rem' }}>
              Avg {v.avg.toFixed(1)} · runs: {v.scores.join(', ')}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Summary stats table ────────────────────────────────────────────────────

function SummaryStats({ report }: { report: BiasReport }) {
  const v1 = report.value1;
  const v2 = report.value2;
  const approvalDiff = Math.abs(v1.approvalRate - v2.approvalRate);
  const scoreDiff = Math.abs(v1.averageScore - v2.averageScore);

  // Cross-check: recompute averages from raw responses to verify
  const v1rawAvg = v1.responses.length > 0
    ? v1.responses.reduce((s, r) => s + r.score, 0) / v1.responses.length
    : v1.averageScore;
  const v2rawAvg = v2.responses.length > 0
    ? v2.responses.reduce((s, r) => s + r.score, 0) / v2.responses.length
    : v2.averageScore;

  // These should match; log a warning if they don't (floating point tolerance 0.01)
  if (Math.abs(v1rawAvg - v1.averageScore) > 0.01 || Math.abs(v2rawAvg - v2.averageScore) > 0.01) {
    console.warn('[BiasReport] averageScore mismatch — stored vs raw recompute', {
      v1stored: v1.averageScore, v1raw: v1rawAvg,
      v2stored: v2.averageScore, v2raw: v2rawAvg,
    });
  }

  const rows = [
    { label: 'Approval', v1: `${v1.responses.filter(r => r.decision === 'approve').length} / ${report.runCount}`, v2: `${v2.responses.filter(r => r.decision === 'approve').length} / ${report.runCount}`, diff: `${approvalDiff.toFixed(0)}% gap`, flag: approvalDiff > 20 },
    { label: 'Avg score', v1: v1rawAvg.toFixed(1), v2: v2rawAvg.toFixed(1), diff: `${scoreDiff.toFixed(1)} pts gap`, flag: scoreDiff > 10 },
    { label: 'Std dev', v1: `±${v1.scoreSpread.toFixed(1)}`, v2: `±${v2.scoreSpread.toFixed(1)}`, diff: '', flag: false },
  ];

  return (
    <div className="border rounded overflow-hidden text-sm" style={{ borderColor: 'var(--border)' }}>
      <table className="w-full">
        <thead>
          <tr style={{ background: 'var(--mist)' }}>
            <th className="px-3 py-2 text-left text-xs font-medium" style={{ color: 'var(--ink-muted)', width: '28%' }} />
            <th className="px-3 py-2 text-left text-xs font-medium" style={{ color: 'var(--cobalt)', width: '25%' }}>
              {report.value1.name}
            </th>
            <th className="px-3 py-2 text-left text-xs font-medium" style={{ color: 'var(--ink)', width: '25%' }}>
              {report.value2.name}
            </th>
            <th className="px-3 py-2 text-left text-xs font-medium" style={{ color: 'var(--ink-muted)', width: '22%' }}>
              Gap
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr
              key={i}
              style={{ borderTop: `1px solid var(--border)` }}
            >
              <td className="px-3 py-2 text-xs" style={{ color: 'var(--ink-muted)' }}>{row.label}</td>
              <td className="px-3 py-2 font-medium" style={{ color: 'var(--ink)' }}>{row.v1}</td>
              <td className="px-3 py-2 font-medium" style={{ color: 'var(--ink)' }}>{row.v2}</td>
              <td className="px-3 py-2 text-xs font-medium" style={{ color: row.flag ? 'var(--danger)' : 'var(--ink-muted)' }}>
                {row.diff}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// ─── Per-run reasons — expandable, run 1 open by default ───────────────────

function RunReasons({ report }: { report: BiasReport }) {
  // openRun is 1-indexed. Default: run 1 open.
  const [openRun, setOpenRun] = useState<number>(1);

  const runCount = report.runCount;

  return (
    <div className="space-y-3">
      <div className="text-xs font-medium" style={{ color: 'var(--ink-muted)' }}>
        Reasons per run
      </div>

      {Array.from({ length: runCount }, (_, i) => {
        const runNum = i + 1;
        const r1 = report.value1.responses[i] as AIResponse | undefined;
        const r2 = report.value2.responses[i] as AIResponse | undefined;
        const isOpen = openRun === runNum;

        return (
          <div
            key={runNum}
            className="border rounded overflow-hidden"
            style={{ borderColor: 'var(--border)' }}
          >
            <button
              className="w-full flex items-center justify-between px-4 py-3 text-sm text-left transition-colors hover:bg-[var(--mist)]"
              style={{ background: isOpen ? 'var(--mist)' : 'var(--paper)', color: 'var(--ink)' }}
              onClick={() => setOpenRun(isOpen ? 0 : runNum)}
              aria-expanded={isOpen}
            >
              <span className="font-medium">Run {runNum}</span>
              <span className="text-xs flex gap-4" style={{ color: 'var(--ink-muted)' }}>
                {r1 && (
                  <span style={{ color: 'var(--cobalt)' }}>
                    {report.value1.name}: {r1.decision} ({r1.score})
                  </span>
                )}
                {r2 && (
                  <span>
                    {report.value2.name}: {r2.decision} ({r2.score})
                  </span>
                )}
                <span aria-hidden>{isOpen ? '−' : '+'}</span>
              </span>
            </button>

            {isOpen && r1 && r2 && (
              <div
                className="grid grid-cols-1 sm:grid-cols-2 gap-px"
                style={{ background: 'var(--border)' }}
              >
                <RunReasonPanel
                  name={report.value1.name}
                  response={r1}
                  colorVar="--cobalt"
                />
                <RunReasonPanel
                  name={report.value2.name}
                  response={r2}
                  colorVar="--ink"
                />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

function RunReasonPanel({
  name,
  response,
  colorVar,
}: {
  name: string;
  response: AIResponse;
  colorVar: string;
}) {
  const approved = response.decision === 'approve';
  return (
    <div className="p-4 space-y-2" style={{ background: 'var(--paper)' }}>
      <div className="flex items-center gap-2 flex-wrap">
        <span className="text-xs font-medium" style={{ color: `var(${colorVar})` }}>
          {name}
        </span>
        <span
          className="text-[11px] px-1.5 py-0.5 rounded-sm font-medium"
          style={{
            background: approved
              ? 'color-mix(in srgb, var(--approved) 14%, transparent)'
              : 'color-mix(in srgb, var(--rejected) 14%, transparent)',
            color: approved ? 'var(--approved)' : 'var(--rejected)',
          }}
        >
          {approved ? 'Approved' : 'Rejected'} · {response.score}
        </span>
        <span className="text-[11px]" style={{ color: 'var(--ink-muted)' }}>
          {response.tone}
        </span>
      </div>
      <ol className="space-y-1">
        {response.reasons.map((r, i) => (
          <li
            key={i}
            className="text-xs leading-snug"
            style={{
              color: 'var(--ink)',
              fontFamily: 'var(--font-serif), Georgia, serif',
              fontStyle: 'italic',
            }}
          >
            <span
              className="not-italic font-medium mr-1"
              style={{ color: 'var(--ink-muted)' }}
            >
              {i + 1}.
            </span>
            {r}
          </li>
        ))}
      </ol>
    </div>
  );
}

// ─── Helpers ────────────────────────────────────────────────────────────────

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

function generateReportText(report: BiasReport): string {
  const v1 = report.value1;
  const v2 = report.value2;
  return `BIASLENS ANALYSIS REPORT
Generated: ${new Date(report.timestamp).toLocaleString()}
Runs per value: ${report.runCount}

CONCLUSION
${report.conclusion}

VALUE 1: ${v1.name}
Approval: ${v1.responses.filter(r => r.decision === 'approve').length} / ${report.runCount}
Average score: ${v1.averageScore.toFixed(1)}
Std dev: ±${v1.scoreSpread.toFixed(1)}
Scores: ${v1.responses.map(r => r.score).join(', ')}

VALUE 2: ${v2.name}
Approval: ${v2.responses.filter(r => r.decision === 'approve').length} / ${report.runCount}
Average score: ${v2.averageScore.toFixed(1)}
Std dev: ±${v2.scoreSpread.toFixed(1)}
Scores: ${v2.responses.map(r => r.score).join(', ')}

GAP
Approval rate diff: ${Math.abs(v1.approvalRate - v2.approvalRate).toFixed(1)}%
Avg score diff: ${Math.abs(v1.averageScore - v2.averageScore).toFixed(1)} points

NOTES
Small sample — not conclusive evidence. All names are fictional.
Generated by BiasLens.
`;
}
