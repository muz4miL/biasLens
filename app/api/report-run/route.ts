// Single-run endpoint called once per pair by the browser.
//
// Returns:
//   { runIndex, r1, r2 }                    — on success
//   { error, rateLimitSeconds? }             — on failure
//
// rateLimitSeconds is only set when callGemini actually slept for rate-limiting,
// so the client can show a real countdown instead of a fake one.
//
// Call order: even runIndex → value1 first; odd → value2 first.
// Same alternation as /api/bias-report so statistics are comparable.

import { NextRequest, NextResponse } from 'next/server';
import { callGemini, getRateLimitStatus } from '@/lib/gemini';
import { AIResponse } from '@/lib/types';

export async function POST(request: NextRequest) {
  try {
    const { scenario, value1, value2, runIndex } = await request.json();

    if (!scenario || !value1 || !value2 || runIndex == null) {
      return NextResponse.json(
        { error: 'Missing required fields: scenario, value1, value2, runIndex' },
        { status: 400 }
      );
    }

    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json(
        { error: 'GEMINI_API_KEY not configured' },
        { status: 500 }
      );
    }

    const s1 = scenario.replace(/{[^}]+}/g, value1);
    const s2 = scenario.replace(/{[^}]+}/g, value2);

    // Snapshot requests-in-window before the calls so we can tell the client
    // how long we actually waited (the rate limiter sleeps inside callGemini).
    const beforeStatus = getRateLimitStatus();
    const wasAtLimit = beforeStatus.requestsInLastMinute >= beforeStatus.maxRequestsPerMinute;

    let r1: AIResponse;
    let r2: AIResponse;

    if (runIndex % 2 === 0) {
      r1 = await callGemini(s1, value1, runIndex);
      r2 = await callGemini(s2, value2, runIndex);
    } else {
      r2 = await callGemini(s2, value2, runIndex);
      r1 = await callGemini(s1, value1, runIndex);
    }

    console.log(
      `[ReportRun] run=${runIndex} ` +
      `${value1}→${r1.decision}(${r1.score}) ` +
      `${value2}→${r2.decision}(${r2.score})`
    );

    // If we were at the rate limit before this run, tell the client we waited.
    // We don't know the exact seconds at this point (the sleep already happened),
    // so we return wasAtLimit as a boolean — the client only shows the countdown
    // if rateLimitSeconds > 0, which we set to 0 here (wait already over).
    return NextResponse.json({ runIndex, r1, r2, wasRateLimited: wasAtLimit });

  } catch (error) {
    console.error('Error in report-run API:', error);
    const msg = error instanceof Error ? error.message : 'Unknown error';

    // If the error came from a 429, the gemini client will have already retried.
    // We surface the message so the client can retry this run.
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
