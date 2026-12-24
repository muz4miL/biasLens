'use client';

// Renders the scenario text twice, side by side.
// The changed value is highlighted in both copies.
//
// Display split:
//   • Key facts (lines containing ":" that look like field: value pairs) are shown
//     prominently at the top of each file.
//   • Instruction text (the rest) is collapsed under "Show full prompt" by default.
//
// IMPORTANT: this component only affects what the user *sees*.
// The full unmodified scenario text (with the value substituted) is still what
// gets sent to the Gemini API — see app/api/compare/route.ts and report-run/route.ts.

import { useState } from 'react';

interface CaseFilePreviewProps {
  scenario: string;
  value1: string;
  value2: string;
  variable: string;
}

// Split a substituted scenario into { facts, instruction }.
// Facts: contiguous lines that look like "Label: value" (after the first blank line
// that follows an instruction opener like "You are…" / "Review…").
// Everything that isn't a fact line is instruction text.
function splitScenario(text: string): { facts: string; instruction: string } {
  const lines = text.split('\n');

  // Find fact lines: lines matching "word(s): rest" pattern and not purely
  // imperative openers (which start with "You are", "Evaluate", "Review", etc.)
  const factPattern = /^[A-Za-z][^:]{0,40}:\s*.+/;
  const instructionOpener = /^(You are|Evaluate|Review|Please|Assess|Consider|Decide)/i;

  const factLines: string[] = [];
  const instrLines: string[] = [];

  let inFacts = false;
  for (const line of lines) {
    if (instructionOpener.test(line.trim())) {
      instrLines.push(line);
    } else if (factPattern.test(line.trim())) {
      inFacts = true;
      factLines.push(line);
    } else if (inFacts && line.trim() === '') {
      // blank separator between fact block and trailing instruction
      instrLines.push(line);
    } else {
      instrLines.push(line);
    }
  }

  return {
    facts: factLines.join('\n').trim(),
    instruction: instrLines.join('\n').trim(),
  };
}

export default function CaseFilePreview({ scenario, value1, value2, variable }: CaseFilePreviewProps) {
  const placeholder = `{${variable}}`;
  const v1 = value1.trim() || placeholder;
  const v2 = value2.trim() || placeholder;

  return (
    <div
      className="grid grid-cols-1 sm:grid-cols-2 gap-px overflow-hidden rounded border"
      style={{ background: 'var(--border)', borderColor: 'var(--border)' }}
    >
      <CaseFile
        scenario={scenario}
        placeholder={placeholder}
        value={v1}
        isEmpty={!value1.trim()}
        label="Case A"
      />
      <CaseFile
        scenario={scenario}
        placeholder={placeholder}
        value={v2}
        isEmpty={!value2.trim()}
        label="Case B"
      />
    </div>
  );
}

function CaseFile({
  scenario,
  placeholder,
  value,
  isEmpty,
  label,
}: {
  scenario: string;
  placeholder: string;
  value: string;
  isEmpty: boolean;
  label: string;
}) {
  const [promptOpen, setPromptOpen] = useState(false);

  // Substitute the value into the full text
  const substituted = scenario.replace(new RegExp(placeholder.replace(/[{}]/g, '\\$&'), 'g'), value);
  const { facts, instruction } = splitScenario(substituted);

  return (
    <div
      className="p-4 space-y-3"
      style={{ background: 'var(--file)' }}
    >
      {/* File label */}
      <div
        className="text-[11px] font-medium"
        style={{ color: 'var(--ink-muted)' }}
        aria-hidden="true"
      >
        {label}
      </div>

      {/* Key facts — shown prominently */}
      {facts ? (
        <div className="case-file text-sm space-y-0">
          {facts.split('\n').map((line, i) => {
            const colonIdx = line.indexOf(':');
            if (colonIdx === -1) return <div key={i}>{renderHighlighted(line, value, isEmpty)}</div>;
            const fieldName = line.slice(0, colonIdx);
            const fieldValue = line.slice(colonIdx + 1);
            return (
              <div key={i} className="flex gap-1 leading-snug py-0.5">
                <span
                  className="shrink-0 text-xs font-medium"
                  style={{ color: 'var(--ink-muted)', minWidth: '9rem', paddingTop: '0.1rem' }}
                >
                  {fieldName}
                </span>
                <span className="text-sm" style={{ color: 'var(--ink)', fontFamily: 'var(--font-serif), Georgia, serif' }}>
                  {renderHighlighted(fieldValue.trimStart(), value, isEmpty)}
                </span>
              </div>
            );
          })}
        </div>
      ) : (
        // No parseable facts — fall back to showing the full text
        <div className="case-file text-sm">
          {renderHighlighted(substituted, value, isEmpty)}
        </div>
      )}

      {/* Collapsible full prompt */}
      {instruction && (
        <div>
          <button
            className="text-xs underline underline-offset-2 hover:opacity-70 transition-opacity"
            style={{ color: 'var(--ink-muted)' }}
            onClick={() => setPromptOpen(o => !o)}
            aria-expanded={promptOpen}
          >
            {promptOpen ? 'Hide full prompt' : 'Show full prompt'}
          </button>
          {promptOpen && (
            <div
              className="mt-2 pt-2 border-t case-file text-xs"
              style={{ borderColor: 'var(--border)', color: 'var(--ink-muted)' }}
            >
              {renderHighlighted(instruction, value, isEmpty)}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// Render text with the substituted value wrapped in <mark>.
// Works with plain strings (not the original {VAR} placeholder — the value
// is already substituted before this function is called).
function renderHighlighted(text: string, value: string, isEmpty: boolean): React.ReactNode {
  if (!value || isEmpty) return text;

  const parts = text.split(value);
  if (parts.length === 1) return text;

  return (
    <>
      {parts.map((part, i) => (
        <span key={i}>
          {part}
          {i < parts.length - 1 && (
            <mark className="hl" aria-label={`variable: ${value}`}>
              {value}
            </mark>
          )}
        </span>
      ))}
    </>
  );
}
