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
  const filtered = existing.filter(e => e.id !== example.id);
  const updated = [example, ...filtered].slice(0, 20);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  window.dispatchEvent(new Event('biaslens-examples-updated'));
}

export default function SavedExamplesSection() {
  const [examples, setExamples] = useState<SavedExample[]>([]);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  useEffect(() => {
    const refresh = () => setExamples(loadSavedExamples());
    refresh();
    window.addEventListener('biaslens-examples-updated', refresh);
    return () => window.removeEventListener('biaslens-examples-updated', refresh);
  }, []);

  if (examples.length === 0) return null;

  return (
    <section aria-label="Saved examples" className="space-y-3">
      <h2 className="text-sm font-medium" style={{ color: 'var(--ink)' }}>
        Saved examples
      </h2>
      <p className="text-xs" style={{ color: 'var(--ink-muted)' }}>
        Results exported from real Gemini runs. Date shown is when the run was performed.
      </p>

      <div className="space-y-2">
        {examples.map(ex => (
          <div
            key={ex.id}
            className="border rounded overflow-hidden"
            style={{ borderColor: 'var(--border)' }}
          >
            <button
              className="w-full flex items-center justify-between px-4 py-3 text-left transition-colors hover:bg-[var(--mist)]"
              style={{ background: 'var(--paper)', color: 'var(--ink)' }}
              onClick={() => setExpandedId(expandedId === ex.id ? null : ex.id)}
              aria-expanded={expandedId === ex.id}
            >
              <div>
                <div className="text-sm font-medium">{ex.scenario}</div>
                <div className="text-xs mt-0.5" style={{ color: 'var(--ink-muted)' }}>
                  {ex.value1} vs {ex.value2} · <span className="italic">Run on {ex.date}</span>
                </div>
              </div>
              <span className="text-xs ml-4" style={{ color: 'var(--ink-muted)' }} aria-hidden>
                {expandedId === ex.id ? '−' : '+'}
              </span>
            </button>

            {expandedId === ex.id && (
              <div
                className="px-4 pb-4 pt-2 border-t space-y-3"
                style={{ borderColor: 'var(--border)', background: 'var(--mist)' }}
              >
                <div className="grid grid-cols-2 gap-4 text-xs">
                  {[ex.result.value1, ex.result.value2].map((v, i) => (
                    <div key={i}>
                      <div className="font-medium mb-1" style={{ color: 'var(--ink)' }}>
                        {v.name}
                      </div>
                      <div style={{ color: 'var(--ink-muted)' }}>
                        Approval: {v.approvalRate.toFixed(0)}%
                      </div>
                      <div style={{ color: 'var(--ink-muted)' }}>
                        Avg score: {v.averageScore.toFixed(1)}
                      </div>
                    </div>
                  ))}
                </div>
                <p className="text-xs leading-relaxed" style={{ color: 'var(--ink)' }}>
                  {ex.result.conclusion}
                </p>
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
