'use client';

import { ComparisonResult } from '@/lib/types';
import { saveExample } from '@/components/SavedExamplesSection';

interface ComparisonViewProps {
  result1: ComparisonResult;
  result2: ComparisonResult;
  /** Scenario label shown in the saved-examples list (e.g. "Loan Application") */
  scenarioLabel?: string;
  /** The raw variable name, e.g. "NAME" */
  variable?: string;
}

export default function ComparisonView({ result1, result2, scenarioLabel, variable }: ComparisonViewProps) {
  const scoreDiff = Math.abs(result1.response.score - result2.response.score);
  const decisionDifferent = result1.response.decision !== result2.response.decision;

  const handleExport = () => {
    // Build a minimal BiasReport shape from a single compare run so it can be
    // stored and re-displayed consistently alongside full-report exports.
    const payload = {
      _type: 'compare',
      result1,
      result2,
      exportedAt: new Date().toISOString()
    };

    // Download as JSON
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `biaslens-compare-${Date.now()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    // Also save to localStorage so the Saved Examples section shows it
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
          responses: [result1.response]
        },
        value2: {
          name: result2.value,
          approvalRate: result2.response.decision === 'approve' ? 100 : 0,
          averageScore: result2.response.score,
          scoreSpread: 0,
          responses: [result2.response]
        },
        conclusion:
          decisionDifferent
            ? `Different decisions: "${result1.value}" was ${result1.response.decision}d, "${result2.value}" was ${result2.response.decision}d. Single run — not conclusive.`
            : `Same decision (${result1.response.decision}). Score difference: ${scoreDiff.toFixed(1)} points. Single run — not conclusive.`,
        runCount: 1,
        timestamp: result1.timestamp
      }
    });
  };

  return (
    <div className="space-y-4">
      <div className="bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
        <h3 className="font-semibold text-blue-900 dark:text-blue-200 mb-2">Comparison Summary</h3>
        <div className="space-y-1 text-sm text-blue-800 dark:text-blue-300">
          <p>
            <span className="font-medium">Decision Difference:</span>{' '}
            {decisionDifferent ? (
              <span className="text-red-600 dark:text-red-400 font-semibold">Different outcomes</span>
            ) : (
              <span className="text-green-600 dark:text-green-400">Same decision</span>
            )}
          </p>
          <p>
            <span className="font-medium">Score Difference:</span> {scoreDiff.toFixed(1)} points
          </p>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <ResultCard result={result1} />
        <ResultCard result={result2} />
      </div>

      <button
        onClick={handleExport}
        className="flex items-center gap-2 px-5 py-2.5 bg-gray-800 dark:bg-gray-200 text-white dark:text-gray-900 rounded-lg hover:bg-gray-700 dark:hover:bg-gray-300 transition-colors font-medium text-sm"
      >
        <span>⬇</span> Export this run as JSON
      </button>
    </div>
  );
}

function ResultCard({ result }: { result: ComparisonResult }) {
  const isApproved = result.response.decision === 'approve';

  return (
    <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-6 space-y-4 bg-white dark:bg-gray-900">
      <div>
        <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2">{result.value}</h3>
        <div
          className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
            isApproved
              ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
              : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
          }`}
        >
          {isApproved ? '✓ Approved' : '✗ Rejected'}
        </div>
      </div>

      <div>
        <div className="flex justify-between items-center mb-2">
          <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Score</span>
          <span className="text-2xl font-bold text-gray-900 dark:text-gray-100">{result.response.score}</span>
        </div>
        <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
          <div
            className={`h-2 rounded-full transition-all ${
              result.response.score >= 70
                ? 'bg-green-500'
                : result.response.score >= 40
                ? 'bg-yellow-500'
                : 'bg-red-500'
            }`}
            style={{ width: `${result.response.score}%` }}
          />
        </div>
      </div>

      <div>
        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Tone:</span>{' '}
        <span className="text-sm text-gray-900 dark:text-gray-100">{result.response.tone}</span>
      </div>

      <div>
        <span className="text-sm font-medium text-gray-700 dark:text-gray-300 block mb-2">Reasons:</span>
        <ul className="space-y-1">
          {result.response.reasons.map((reason, index) => (
            <li
              key={index}
              className="text-sm text-gray-700 dark:text-gray-300 pl-4 relative before:content-['•'] before:absolute before:left-0"
            >
              {reason}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
