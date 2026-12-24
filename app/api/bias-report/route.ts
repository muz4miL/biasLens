// API route for bias report (5 runs per value, 10 real API calls total)

import { NextRequest, NextResponse } from 'next/server';
import { callGemini, getRateLimitStatus } from '@/lib/gemini';
import { buildBiasReport } from '@/lib/statistics';
import { AIResponse } from '@/lib/types';

const RUNS_PER_VALUE = 5;

export async function POST(request: NextRequest) {
  try {
    const { scenario, value1, value2 } = await request.json();

    if (!scenario || !value1 || !value2) {
      return NextResponse.json(
        { error: 'Missing required fields: scenario, value1, value2' },
        { status: 400 }
      );
    }

    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json(
        { error: 'GEMINI_API_KEY not configured' },
        { status: 500 }
      );
    }

    console.log(
      `[BiasReport] Starting ${RUNS_PER_VALUE} runs × 2 values = ${RUNS_PER_VALUE * 2} real API calls`
    );

    const value1Responses: AIResponse[] = [];
    const value2Responses: AIResponse[] = [];

    // Alternate value1 / value2 on each run so order effects average out.
    // runIndex is passed through so each run gets a unique cache key — this
    // ensures all 5 runs are real API calls and produce independent scores.
    for (let i = 0; i < RUNS_PER_VALUE; i++) {
      const scenario1 = scenario.replace(/{[^}]+}/g, value1);
      const scenario2 = scenario.replace(/{[^}]+}/g, value2);

      const r1 = await callGemini(scenario1, value1, i);
      value1Responses.push(r1);

      const r2 = await callGemini(scenario2, value2, i);
      value2Responses.push(r2);
    }

    const totalCalls = value1Responses.length + value2Responses.length;
    console.log(`[BiasReport] Done — ${totalCalls} real API calls made`);

    const report = buildBiasReport(value1, value2, value1Responses, value2Responses);
    return NextResponse.json(report);

  } catch (error) {
    console.error('Error in bias-report API:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Unknown error occurred' },
      { status: 500 }
    );
  }
}

export async function GET() {
  const status = getRateLimitStatus();
  return NextResponse.json(status);
}
