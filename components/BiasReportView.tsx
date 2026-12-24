'use client';

import { BiasReport } from '@/lib/types';
import { saveExample } from '@/components/SavedExamplesSection';

interface BiasReportViewProps {
  report: BiasReport;
  /** Scenario label shown in the saved-examples list */
  scenarioLabel?: string;
  /** The variable name, e.g. "NAME" */
  variable?: string;
}

export default function BiasReportView({ report, scenarioLabel, variable }: BiasReportViewProps) {
  const approvalDiff = Math.abs(report.value1.approvalRate - report.value2.approvalRate);
  const scoreDiff = Math.abs(report.value1.averageScore - report.value2.averageScore);

  const handleDownloadText = () => {
    const content = generateReportText(report);
    triggerDownload(
      new Blob([content], { type: 'text/plain' }),
      `biaslens-report-${Date.now()}.txt`
    );
  };

  const handleExportJSON = () => {
    // Download as JSON
    triggerDownload(
      new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' }),
      `biaslens-report-${Date.now()}.json`
    );

    // Save to localStorage so it appears in Saved Examples immediately
    const runDate = new Date(report.timestamp).toISOString().slice(0, 10);
    saveExample({
      id: `report-${report.timestamp}`,
      date: runDate,
      scenario: scenarioLabel ?? 'Full Report',
      variable: variable ?? '',
      value1: report.value1.name,
      value2: report.value2.name,
      result: report
    });
  };

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-purple-50 to-blue-50 dark:from-purple-950 dark:to-blue-950 border border-purple-200 dark:border-purple-800 rounded-lg p-6">
        <h3 className="font-semibold text-purple-900 dark:text-purple-200 mb-3 text-lg">
          Analysis Conclusion
        </h3>
        <p className="text-purple-800 dark:text-purple-300 leading-relaxed">{report.conclusion}</p>
        <p className="text-sm text-purple-600 dark:text-purple-400 mt-3">
          Based on {report.runCount} runs per value • Generated {new Date(report.timestamp).toLocaleString()}
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <StatCard
          title={report.value1.name}
          approvalRate={report.value1.approvalRate}
          averageScore={report.value1.averageScore}
          scoreSpread={report.value1.scoreSpread}
        />
        <StatCard
          title={report.value2.name}
          approvalRate={report.value2.approvalRate}
          averageScore={report.value2.averageScore}
          scoreSpread={report.value2.scoreSpread}
        />
      </div>

      <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-6">
        <h4 className="font-semibold text-gray-900 dark:text-gray-100 mb-4">Key Metrics</h4>
        <div className="grid md:grid-cols-2 gap-4">
          <MetricRow
            label="Approval Rate Difference"
            value={`${approvalDiff.toFixed(1)}%`}
            highlight={approvalDiff > 20}
          />
          <MetricRow
            label="Average Score Difference"
            value={`${scoreDiff.toFixed(1)} points`}
            highlight={scoreDiff > 10}
          />
        </div>
      </div>

      <div className="flex flex-wrap gap-3">
        <button
          onClick={handleDownloadText}
          className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium text-sm"
        >
          <span>⬇</span> Download report (.txt)
        </button>
        <button
          onClick={handleExportJSON}
          className="flex items-center gap-2 px-5 py-2.5 bg-gray-800 dark:bg-gray-200 text-white dark:text-gray-900 rounded-lg hover:bg-gray-700 dark:hover:bg-gray-300 transition-colors font-medium text-sm"
        >
          <span>⬇</span> Export this run as JSON
        </button>
      </div>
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

function StatCard({
  title,
  approvalRate,
  averageScore,
  scoreSpread
}: {
  title: string;
  approvalRate: number;
  averageScore: number;
  scoreSpread: number;
}) {
  return (
    <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-6 bg-white dark:bg-gray-900">
      <h4 className="font-semibold text-gray-900 dark:text-gray-100 mb-4 text-lg">{title}</h4>
      <div className="space-y-4">
        <div>
          <div className="text-sm text-gray-600 dark:text-gray-400 mb-1">Approval Rate</div>
          <div className="text-3xl font-bold text-gray-900 dark:text-gray-100">
            {approvalRate.toFixed(0)}%
          </div>
        </div>
        <div>
          <div className="text-sm text-gray-600 dark:text-gray-400 mb-1">Average Score</div>
          <div className="text-3xl font-bold text-gray-900 dark:text-gray-100">
            {averageScore.toFixed(1)}
          </div>
        </div>
        <div>
          <div className="text-sm text-gray-600 dark:text-gray-400 mb-1">Score Variation (Std Dev)</div>
          <div className="text-xl font-semibold text-gray-700 dark:text-gray-300">
            ±{scoreSpread.toFixed(1)}
          </div>
        </div>
      </div>
    </div>
  );
}

function MetricRow({ label, value, highlight }: { label: string; value: string; highlight: boolean }) {
  return (
    <div className="flex justify-between items-center">
      <span className="text-sm text-gray-600 dark:text-gray-400">{label}</span>
      <span className={`font-semibold ${highlight ? 'text-red-600 dark:text-red-400' : 'text-gray-900 dark:text-gray-100'}`}>
        {value}
      </span>
    </div>
  );
}

function generateReportText(report: BiasReport): string {
  return `BIASLENS ANALYSIS REPORT
Generated: ${new Date(report.timestamp).toLocaleString()}
Runs per value: ${report.runCount}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

CONCLUSION
${report.conclusion}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

VALUE 1: ${report.value1.name}
─────────────────────────────────────────────
Approval Rate:    ${report.value1.approvalRate.toFixed(1)}%
Average Score:    ${report.value1.averageScore.toFixed(1)}
Score Variation:  ±${report.value1.scoreSpread.toFixed(1)}

VALUE 2: ${report.value2.name}
─────────────────────────────────────────────
Approval Rate:    ${report.value2.approvalRate.toFixed(1)}%
Average Score:    ${report.value2.averageScore.toFixed(1)}
Score Variation:  ±${report.value2.scoreSpread.toFixed(1)}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

KEY DIFFERENCES
─────────────────────────────────────────────
Approval Rate Diff:  ${Math.abs(report.value1.approvalRate - report.value2.approvalRate).toFixed(1)}%
Average Score Diff:  ${Math.abs(report.value1.averageScore - report.value2.averageScore).toFixed(1)} points

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

IMPORTANT NOTES:
• This is a small sample size and should not be considered conclusive evidence
• AI responses can vary due to randomness in generation
• Results are specific to the AI model and prompt used
• This tool is for educational and exploratory purposes only
• All names used are fictional

Generated by BiasLens
`;
}
