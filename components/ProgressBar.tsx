'use client';

interface ProgressBarProps {
  /** Completed runs (each = one pair of Gemini calls) */
  completed: number;
  /** Total runs for this job */
  total: number;
  /**
   * If the server is rate-limited, pass the remaining wait in seconds.
   * Only set this from a real server response — never estimate or fake it.
   */
  rateLimitSecondsRemaining?: number;
}

export default function ProgressBar({
  completed,
  total,
  rateLimitSecondsRemaining,
}: ProgressBarProps) {
  const pct = total > 0 ? Math.round((completed / total) * 100) : 0;
  const waiting = typeof rateLimitSecondsRemaining === 'number' && rateLimitSecondsRemaining > 0;

  return (
    <div className="space-y-2">
      {/* Bar */}
      <div
        role="progressbar"
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`${completed} of ${total} runs complete`}
        className="w-full h-0.5 rounded-none overflow-hidden"
        style={{ background: 'var(--border)' }}
      >
        <div
          className="h-full transition-[width] duration-500 ease-out"
          style={{ width: `${pct}%`, background: 'var(--cobalt)' }}
        />
      </div>

      {/* Status line */}
      <div className="flex justify-between items-center text-xs" style={{ color: 'var(--ink-muted)' }}>
        <span>
          {waiting
            ? `Rate limit — continuing in ${rateLimitSecondsRemaining}s`
            : completed < total
            ? `Run ${completed + 1} of ${total}…`
            : `${total} runs complete`}
        </span>
        <span>{pct}%</span>
      </div>
    </div>
  );
}
