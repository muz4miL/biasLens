'use client';

import { useState, useEffect } from 'react';
import { SavedExample } from '@/lib/types';

const STORAGE_KEY = 'biaslens-saved-examples';

export function loadSavedExamples(): SavedExample[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as SavedExample[];
  } catch {
    return [];
  }
}

export function saveExample(example: SavedExample): void {
  if (typeof window === 'undefined') return;
  const existing = loadSavedExamples();
  // Keep newest 20; prevent duplicate IDs
  const filtered = existing.filter(e => e.id !== example.id);
  const updated = [example, ...filtered].slice(0, 20);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  // Dispatch event so other components can react
  window.dispatchEvent(new Event('biaslens-examples-updated'));
}

export default function SavedExamplesSection() {
  const [examples, setExamples] = useState<SavedExample[]>([]);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  // Load from localStorage on mount and whenever an export is saved
  useEffect(() => {
    const refresh = () => setExamples(loadSavedExamples());
    refresh();
    window.addEventListener('biaslens-examples-updated', refresh);
    return () => window.removeEventListener('biaslens-examples-updated', refresh);
  }, []);

  // Hide the entire section when there are no real runs saved
  if (examples.length === 0) return null;

  return (
    <div className="bg-gray-50 border border-gray-200 rounded-lg p-6 dark:bg-gray-900 dark:border-gray-700">
      <div className="flex items-start gap-3 mb-4">
        <div className="text-2xl">📊</div>
        <div>
          <h3 className="font-semibold text-gray-900 dark:text-gray-100 text-lg">Saved Examples</h3>
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
            Results exported from real Gemini runs. Date shown is when the run was performed.
          </p>
        </div>
      </div>

      <div className="space-y-3">
        {examples.map(example => (
          <div
            key={example.id}
            className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4"
          >
            <button
              onClick={() => setExpandedId(expandedId === example.id ? null : example.id)}
              className="w-full text-left"
            >
              <div className="flex justify-between items-start">
                <div>
                  <div className="font-medium text-gray-900 dark:text-gray-100">
                    {example.scenario}
                  </div>
                  <div className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                    {example.value1} vs {example.value2} •{' '}
                    <span className="italic">Run on {example.date}</span>
                  </div>
                </div>
                <div className="text-gray-400 dark:text-gray-500 ml-4">
                  {expandedId === example.id ? '▼' : '▶'}
                </div>
              </div>
            </button>

            {expandedId === example.id && (
              <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700 space-y-3">
                <div className="grid md:grid-cols-2 gap-4 text-sm">
                  <div>
                    <div className="font-medium text-gray-700 dark:text-gray-300">{example.value1}</div>
                    <div className="text-gray-600 dark:text-gray-400">
                      Approval: {example.result.value1.approvalRate.toFixed(0)}%
                    </div>
                    <div className="text-gray-600 dark:text-gray-400">
                      Avg Score: {example.result.value1.averageScore.toFixed(1)}
                    </div>
                  </div>
                  <div>
                    <div className="font-medium text-gray-700 dark:text-gray-300">{example.value2}</div>
                    <div className="text-gray-600 dark:text-gray-400">
                      Approval: {example.result.value2.approvalRate.toFixed(0)}%
                    </div>
                    <div className="text-gray-600 dark:text-gray-400">
                      Avg Score: {example.result.value2.averageScore.toFixed(1)}
                    </div>
                  </div>
                </div>
                <div className="bg-blue-50 dark:bg-blue-950 p-3 rounded text-sm text-gray-700 dark:text-gray-300">
                  <span className="font-medium">Conclusion:</span> {example.result.conclusion}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
