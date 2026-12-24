// Single-run endpoint: 2 Gemini calls (one per value), returns both results.
//
// The browser calls this RUNS_PER_VALUE times in sequence, updating the
// progress bar after each response. This keeps every server request under ~10s
// and gives real incremental feedback instead of one 60s wait.
//
// Call order alternation: on even runIndex value1 goes first;
// on odd runIndex value2 goes first. Averaged across 5 runs this balances any
// systematic order effect without needing the client to track swap state.

import { NextRequest, NextResponse } from 'next/server';
import { callGemini } from '@/lib/gemini';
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

    let r1: AIResponse;
    let r2: AIResponse;

    // Alternate which value is called first to balance order effects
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

    return NextResponse.json({ runIndex, r1, r2 });

  } catch (error) {
    console.error('Error in report-run API:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
