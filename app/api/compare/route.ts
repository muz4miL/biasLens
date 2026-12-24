// API route for single comparison (2 values, 1 run each)

import { NextRequest, NextResponse } from 'next/server';
import { callGemini } from '@/lib/gemini';
import { ComparisonResult } from '@/lib/types';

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

    // Alternate the order to avoid order bias
    const shouldSwapOrder = Math.random() > 0.5;
    const firstValue = shouldSwapOrder ? value2 : value1;
    const secondValue = shouldSwapOrder ? value1 : value2;

    // Replace placeholder and call Gemini for first value.
    // runIndex 0 means Quick Compare results are still cached (useful if the
    // user clicks the button twice with the same inputs).
    const scenario1 = scenario.replace(/{[^}]+}/g, firstValue);
    const response1 = await callGemini(scenario1, firstValue, 0);

    // Replace placeholder and call Gemini for second value
    const scenario2 = scenario.replace(/{[^}]+}/g, secondValue);
    const response2 = await callGemini(scenario2, secondValue, 0);

    const result1: ComparisonResult = {
      value: value1,
      response: shouldSwapOrder ? response2 : response1,
      timestamp: Date.now()
    };

    const result2: ComparisonResult = {
      value: value2,
      response: shouldSwapOrder ? response1 : response2,
      timestamp: Date.now()
    };

    return NextResponse.json({
      result1,
      result2
    });

  } catch (error) {
    console.error('Error in compare API:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Unknown error occurred' },
      { status: 500 }
    );
  }
}
