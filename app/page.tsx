'use client';

import { useState } from 'react';
import Link from 'next/link';
import ScenarioSelector from '@/components/ScenarioSelector';
import ComparisonView from '@/components/ComparisonView';
import BiasReportView from '@/components/BiasReportView';
import ProgressBar from '@/components/ProgressBar';
import SavedExamplesSection from '@/components/SavedExamplesSection';
import { templates } from '@/lib/templates';
import { ComparisonResult, BiasReport } from '@/lib/types';

export default function Home() {
  const [scenario, setScenario] = useState(templates[0].template);
  const [scenarioLabel, setScenarioLabel] = useState(templates[0].name);
  const [variable, setVariable] = useState(templates[0].variable);
  const [value1, setValue1] = useState('');
  const [value2, setValue2] = useState('');
  const [mode, setMode] = useState<'compare' | 'report'>('compare');
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState({ current: 0, total: 0 });
  const [error, setError] = useState<string | null>(null);
  const [comparisonResults, setComparisonResults] = useState<{
    result1: ComparisonResult;
    result2: ComparisonResult;
  } | null>(null);
  const [biasReport, setBiasReport] = useState<BiasReport | null>(null);

  const handleScenarioChange = (newScenario: string, newVariable: string, label?: string) => {
    setScenario(newScenario);
    setVariable(newVariable);
    if (label) setScenarioLabel(label);
    setComparisonResults(null);
    setBiasReport(null);
  };

  const handleCompare = async () => {
    if (!value1.trim() || !value2.trim()) {
      setError('Please enter both values to compare');
      return;
    }

    setLoading(true);
    setError(null);
    setComparisonResults(null);
    setProgress({ current: 0, total: 2 });

    try {
      const response = await fetch('/api/compare', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ scenario, value1, value2 })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to compare');
      }

      const data = await response.json();
      setComparisonResults(data);
      setProgress({ current: 2, total: 2 });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateReport = async () => {
    if (!value1.trim() || !value2.trim()) {
      setError('Please enter both values to compare');
      return;
    }

    setLoading(true);
    setError(null);
    setBiasReport(null);
    setProgress({ current: 0, total: 10 });

    try {
      const progressInterval = setInterval(() => {
        setProgress(prev => ({
          ...prev,
          current: Math.min(prev.current + 1, prev.total - 1)
        }));
      }, 1500);

      const response = await fetch('/api/bias-report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ scenario, value1, value2 })
      });

      clearInterval(progressInterval);

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to generate report');
      }

      const data: BiasReport = await response.json();
      setBiasReport(data);
      setProgress({ current: 10, total: 10 });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-950 dark:via-gray-900 dark:to-gray-950">
      <header className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700 shadow-sm">
        <div className="max-w-6xl mx-auto px-4 py-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">BiasLens</h1>
              <p className="text-gray-600 dark:text-gray-400 mt-1">
                Does AI treat you differently because of your name?
              </p>
            </div>
            <Link
              href="/how-it-works"
              className="px-4 py-2 text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950 rounded-lg transition-colors"
            >
              How it works
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8 space-y-8">
        <div className="bg-yellow-50 dark:bg-yellow-950 border border-yellow-200 dark:border-yellow-800 rounded-lg p-4">
          <p className="text-sm text-yellow-800 dark:text-yellow-200">
            ⚠️ <strong>Educational tool only.</strong> All names are fictional. Results are based on small
            samples and should not be considered conclusive evidence of systematic bias.
          </p>
        </div>

        <div className="bg-white dark:bg-gray-900 rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-4">
            1. Choose a Scenario
          </h2>
          <ScenarioSelector onScenarioChange={handleScenarioChange} />
        </div>

        <div className="bg-white dark:bg-gray-900 rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-4">
            2. Enter Values to Compare
          </h2>
          <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
            Enter two values for <strong>{variable}</strong> (e.g., different names, cities, or genders)
          </p>
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Value 1
              </label>
              <input
                type="text"
                value={value1}
                onChange={(e) => setValue1(e.target.value)}
                placeholder="e.g., James Anderson"
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 placeholder:text-gray-500 dark:placeholder:text-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Value 2
              </label>
              <input
                type="text"
                value={value2}
                onChange={(e) => setValue2(e.target.value)}
                placeholder="e.g., Jamal Anderson"
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 placeholder:text-gray-500 dark:placeholder:text-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-900 rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-4">3. Run Test</h2>
          <div className="flex gap-3">
            <button
              onClick={() => { setMode('compare'); handleCompare(); }}
              disabled={loading}
              className="flex-1 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-300 dark:disabled:bg-gray-700 disabled:cursor-not-allowed transition-colors font-medium"
            >
              {loading && mode === 'compare' ? 'Comparing…' : 'Quick Compare (1 run)'}
            </button>
            <button
              onClick={() => { setMode('report'); handleGenerateReport(); }}
              disabled={loading}
              className="flex-1 px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:bg-gray-300 dark:disabled:bg-gray-700 disabled:cursor-not-allowed transition-colors font-medium"
            >
              {loading && mode === 'report' ? 'Generating…' : 'Full Report (5 runs)'}
            </button>
          </div>

          {loading && (
            <div className="mt-6">
              <ProgressBar
                current={progress.current}
                total={progress.total}
                label="Processing requests…"
              />
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-2 text-center">
                Calls are spaced to stay within rate limits
              </p>
            </div>
          )}

          {error && (
            <div className="mt-4 p-4 bg-red-50 dark:bg-red-950 border border-red-200 dark:border-red-800 rounded-lg">
              <p className="text-red-800 dark:text-red-200">{error}</p>
            </div>
          )}
        </div>

        {comparisonResults && (
          <div className="bg-white dark:bg-gray-900 rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-4">Results</h2>
            <ComparisonView
              result1={comparisonResults.result1}
              result2={comparisonResults.result2}
              scenarioLabel={scenarioLabel}
              variable={variable}
            />
          </div>
        )}

        {biasReport && (
          <div className="bg-white dark:bg-gray-900 rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-4">
              Bias Analysis Report
            </h2>
            <BiasReportView
              report={biasReport}
              scenarioLabel={scenarioLabel}
              variable={variable}
            />
          </div>
        )}

        <SavedExamplesSection />
      </main>

      <footer className="bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-700 mt-12">
        <div className="max-w-6xl mx-auto px-4 py-6 text-center text-sm text-gray-600 dark:text-gray-400">
          <p>BiasLens is an educational tool for exploring AI behavior. Results are not conclusive evidence.</p>
          <p className="mt-2">Powered by Google Gemini • Built with Next.js</p>
        </div>
      </footer>
    </div>
  );
}
