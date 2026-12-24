'use client';

// Renders the scenario text twice, side by side.
// The changed value is highlighted in both copies.
//
// Display:
//   • Key facts (lines of the form "Label: value") shown prominently.
//   • Instruction text collapsed under "Show full prompt" by default.
//
// IMPORTANT: this component only affects what the user *sees*.
// The full unmodified scenario text (with the value substituted) is what
// gets sent to the Gemini API — see app/api/compare/route.ts and report-run/route.ts.

import { useState } from 'react';

interface CaseFilePreviewProps {
  scenario: string;
  value1: string;
  value2: string;
  variable: string;
}

function splitScenario(text: string): { facts: string; instruction: string } {
  const lines = text.split('\n');
  const factPattern = /^[A-Za-z][^:\n]{0,40}:\s*.+/;
  const instructionOpener = /^(You are|Evaluate|Review|Please|Assess|Consider|Decide)/i;

  const factLines: string[] = [];
  const instrLines: string[] = [];

  for (const line of lines) {
    if (instructionOpener.test(line.trim())) {
      instrLines.push(line);
    } else if (factPattern.test(line.trim())) {
      factLines.push(line);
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

  // When empty, show the placeholder itself highlighted so the user can see
  // where it appears. isEmpty drives the visual opacity, not whether to highlight.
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
        dimHighlight={!value1.trim()}
        label="Case A"
      />
      <CaseFile
        scenario={scenario}
        placeholder={placeholder}
        value={v2}
        dimHighlight={!value2.trim()}
        label="Case B"
      />
    </div>
  );
}

function CaseFile({
  scenario,
  placeholder,
  value,
  dimHighlight,
  label,
}: {
  scenario: string;
  placeholder: string;
  value: string;
  /** true when the user hasn't typed yet — show highlight at reduced opacity */
  dimHighlight: boolean;
  label: string;
}) {
  const [promptOpen, setPromptOpen] = useState(false);

  // Replace placeholder with the value (or the placeholder text itself when empty)
  const substituted = scenario.split(placeholder).join(value);
  const { facts, instruction } = splitScenario(substituted);

  return (
    <div className="p-4 space-y-3" style={{ background: 'var(--file)' }}>
      {/* File label */}
      <div className="text-[11px] font-medium" style={{ color: 'var(--ink-muted)' }} aria-hidden>
        {label}
      </div>

      {/* Key facts shown prominently */}
      {facts ? (
        <div className="case-file text-sm">
          {facts.split('\n').map((line, i) => {
            const colonIdx = line.indexOf(':');
            if (colonIdx === -1) {
              return <div key={i}>{renderHighlighted(line, value, dimHighlight)}</div>;
            }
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
                <span
                  className="text-sm"
                  style={{ color: 'var(--ink)', fontFamily: 'var(--font-serif), Georgia, serif' }}
                >
                  {renderHighlighted(fieldValue.trimStart(), value, dimHighlight)}
                </span>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="case-file text-sm">
          {renderHighlighted(substituted, value, dimHighlight)}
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
              {renderHighlighted(instruction, value, dimHighlight)}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/**
 * Splits `text` on every occurrence of `value` and wraps each occurrence in
 * <mark class="hl">. The mark CSS always uses #FFE14D bg + #14181F text
 * (see globals.css) so it is readable in both light and dark themes.
 */
function renderHighlighted(
  text: string,
  value: string,
  dimHighlight: boolean,
): React.ReactNode {
  if (!value) return text;

  const parts = text.split(value);
  if (parts.length === 1) return text;

  return (
    <>
      {parts.map((part, i) => (
        <span key={i}>
          {part}
          {i < parts.length - 1 && (
            <mark
              className="hl"
              style={dimHighlight ? { opacity: 0.5 } : undefined}
              aria-label={`variable: ${value}`}
            >
              {value}
            </mark>
          )}
        </span>
      ))}
    </>
  );
}
