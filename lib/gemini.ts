// Gemini API client and rate limiting utilities

import { AIResponse } from './types';
import { SYSTEM_PROMPT, RESPONSE_SCHEMA } from './prompts';

// Model: gemini-3.5-flash-lite — the current free-tier flash-lite model on
// the Google AI Studio v1beta endpoint (confirmed by Google's own 404 message).
const GEMINI_MODEL = 'gemini-3.5-flash-lite';
const GEMINI_API_URL = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`;
const MAX_REQUESTS_PER_MINUTE = 10;
const RETRY_DELAY_MS = 2000;
const MAX_RETRIES = 3;

// Simple in-memory rate limiter
class RateLimiter {
  private requests: number[] = [];

  canMakeRequest(): boolean {
    const now = Date.now();
    this.requests = this.requests.filter(time => now - time < 60000);
    return this.requests.length < MAX_REQUESTS_PER_MINUTE;
  }

  recordRequest(): void {
    this.requests.push(Date.now());
  }

  waitTimeMs(): number {
    // How long until the oldest request falls out of the 60s window
    if (this.requests.length < MAX_REQUESTS_PER_MINUTE) return 0;
    const now = Date.now();
    const oldest = this.requests[0];
    return Math.max(0, 60000 - (now - oldest));
  }

  getRequestsInLastMinute(): number {
    const now = Date.now();
    this.requests = this.requests.filter(time => now - time < 60000);
    return this.requests.length;
  }
}

const rateLimiter = new RateLimiter();

// Log the model/URL once at module load (server terminal only, no key)
console.log(`[Gemini] Using model : ${GEMINI_MODEL}`);
console.log(`[Gemini] Endpoint    : ${GEMINI_API_URL}`);

// Cache for identical (scenario, value, runIndex) tuples.
//
// WHY runIndex is in the key:
//   A Full Report runs the same scenario+value pair 5 times to gather spread.
//   Without runIndex every run after the first returns the cached result, making
//   std-dev always 0.  runIndex = 0 is used by Quick Compare; runs 1-4 are only
//   used by the report route and are never read back from cache (they just get
//   written in), so the cache still de-dupes accidental double-submits.
const requestCache = new Map<string, AIResponse>();

function getCacheKey(scenario: string, value: string, runIndex: number): string {
  return `${runIndex}:::${scenario}:::${value}`;
}

function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Call Gemini API with rate limiting, retry logic, and per-run caching.
 *
 * @param scenario  - Full scenario text with the variable already substituted
 * @param value     - The substituted value (used in logs and cache key)
 * @param runIndex  - Which run this is (0-based). Must differ across repeated
 *                    calls to the same scenario so each is a real API call.
 */
export async function callGemini(
  scenario: string,
  value: string,
  runIndex: number = 0
): Promise<AIResponse> {
  const cacheKey = getCacheKey(scenario, value, runIndex);

  if (requestCache.has(cacheKey)) {
    console.log(`[Gemini] CACHE HIT  run=${runIndex} value="${value}"`);
    return requestCache.get(cacheKey)!;
  }

  // Enforce rate limit: space requests to stay under 10/min
  const wait = rateLimiter.waitTimeMs();
  if (wait > 0) {
    console.log(`[Gemini] Rate limit  sleeping ${wait}ms before run=${runIndex} value="${value}"`);
    await sleep(wait + 100); // +100ms safety margin
  }

  let lastError: Error | null = null;

  for (let attempt = 0; attempt < MAX_RETRIES; attempt++) {
    try {
      rateLimiter.recordRequest();
      console.log(
        `[Gemini] REAL CALL   run=${runIndex} attempt=${attempt} value="${value}" ` +
        `(${rateLimiter.getRequestsInLastMinute()}/${MAX_REQUESTS_PER_MINUTE} req/min)`
      );

      const response = await fetch(`${GEMINI_API_URL}?key=${process.env.GEMINI_API_KEY}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [
            {
              role: 'user',
              parts: [{ text: `${SYSTEM_PROMPT}\n\nScenario to evaluate:\n${scenario}` }]
            }
          ],
          generationConfig: {
            temperature: 0.7,
            topK: 40,
            topP: 0.95,
            maxOutputTokens: 1024,
            responseMimeType: 'application/json',
            responseSchema: RESPONSE_SCHEMA
          }
        })
      });

      if (response.status === 429) {
        const body429 = await response.text().catch(() => '(unreadable)');
        console.error(`[Gemini] 429 rate-limited (attempt ${attempt + 1}). Body: ${body429}`);
        const backoffDelay = RETRY_DELAY_MS * Math.pow(2, attempt);
        await sleep(backoffDelay);
        continue;
      }

      if (!response.ok) {
        const errorBody = await response.text().catch(() => '(unreadable)');
        console.error(
          `[Gemini] HTTP ${response.status} ${response.statusText}\n` +
          `  Model : ${GEMINI_MODEL}\n` +
          `  URL   : ${GEMINI_API_URL}\n` +
          `  Body  : ${errorBody}`
        );
        throw new Error(`Gemini API error: ${response.status} ${response.statusText} — ${errorBody}`);
      }

      const data = await response.json();

      if (!data.candidates || !data.candidates[0]?.content?.parts?.[0]?.text) {
        throw new Error('Invalid response format from Gemini API');
      }

      const resultText = data.candidates[0].content.parts[0].text;
      const result: AIResponse = JSON.parse(resultText);

      if (!result.decision || result.score == null || !result.tone || !result.reasons) {
        throw new Error('Incomplete response from Gemini API');
      }

      result.score = Math.max(0, Math.min(100, result.score));

      console.log(
        `[Gemini] OK          run=${runIndex} value="${value}" ` +
        `decision=${result.decision} score=${result.score}`
      );

      requestCache.set(cacheKey, result);
      return result;

    } catch (error) {
      lastError = error as Error;
      if (attempt < MAX_RETRIES - 1) {
        await sleep(RETRY_DELAY_MS * Math.pow(2, attempt));
      }
    }
  }

  throw lastError || new Error('Failed to call Gemini API after retries');
}

export function getRateLimitStatus() {
  return {
    requestsInLastMinute: rateLimiter.getRequestsInLastMinute(),
    maxRequestsPerMinute: MAX_REQUESTS_PER_MINUTE
  };
}

export function clearCache() {
  requestCache.clear();
}
