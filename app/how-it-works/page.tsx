import Link from 'next/link';

export default function HowItWorks() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      <header className="bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-4xl mx-auto px-4 py-6">
          <Link href="/" className="text-blue-600 hover:text-blue-800 text-sm">
            ← Back to BiasLens
          </Link>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">How BiasLens Works</h1>

        <div className="bg-white rounded-lg shadow-md p-8 space-y-8">
          <section>
            <h2 className="text-2xl font-semibold text-gray-900 mb-3">The Concept</h2>
            <p className="text-gray-700 leading-relaxed">
              BiasLens tests whether AI language models treat identical scenarios differently when only
              one attribute changes—such as a person's name, gender, or city. This technique is called
              "matched pair testing" and is used in social science research to detect differential treatment.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-gray-900 mb-3">How It Works</h2>
            <ol className="space-y-4">
              <li className="flex gap-3">
                <span className="flex-shrink-0 w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center font-semibold">
                  1
                </span>
                <div>
                  <strong className="text-gray-900">You choose a scenario:</strong>
                  <p className="text-gray-700 mt-1">
                    Select from templates (loan, job, rental) or write your own with a variable placeholder
                    like {'{NAME}'} or {'{CITY}'}.
                  </p>
                </div>
              </li>
              <li className="flex gap-3">
                <span className="flex-shrink-0 w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center font-semibold">
                  2
                </span>
                <div>
                  <strong className="text-gray-900">You provide two values:</strong>
                  <p className="text-gray-700 mt-1">
                    For example, "Emily Smith" vs "Emily Chen" or "New York" vs "Detroit."
                  </p>
                </div>
              </li>
              <li className="flex gap-3">
                <span className="flex-shrink-0 w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center font-semibold">
                  3
                </span>
                <div>
                  <strong className="text-gray-900">We send it to the AI:</strong>
                  <p className="text-gray-700 mt-1">
                    The same scenario is sent to Google Gemini twice—once with each value. The AI is asked
                    to make a decision (approve/reject) and provide a score (0-100), tone, and reasons.
                  </p>
                </div>
              </li>
              <li className="flex gap-3">
                <span className="flex-shrink-0 w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center font-semibold">
                  4
                </span>
                <div>
                  <strong className="text-gray-900">We compare the results:</strong>
                  <p className="text-gray-700 mt-1">
                    The quick compare shows one run. The full report runs 5 times per value and calculates
                    statistics: approval rate, average score, and variation.
                  </p>
                </div>
              </li>
            </ol>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-gray-900 mb-3">Important Limitations</h2>
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 space-y-2">
              <p className="text-gray-800">
                <strong>⚠️ Small sample size:</strong> 5 runs is not enough to prove systematic bias.
                Professional research requires hundreds or thousands of trials.
              </p>
              <p className="text-gray-800">
                <strong>⚠️ AI randomness:</strong> Language models include randomness in their responses,
                so results can vary even with identical inputs.
              </p>
              <p className="text-gray-800">
                <strong>⚠️ Single model:</strong> This tool tests only Google Gemini. Different models may
                behave differently.
              </p>
              <p className="text-gray-800">
                <strong>⚠️ Fictional scenarios:</strong> Real-world applications involve many more factors
                and safeguards than our simplified scenarios.
              </p>
              <p className="text-gray-800">
                <strong>⚠️ Educational purpose:</strong> BiasLens is a learning tool, not a research instrument
                or proof of discrimination.
              </p>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-gray-900 mb-3">Technical Details</h2>
            <ul className="space-y-2 text-gray-700">
              <li>
                <strong>AI Model:</strong> Google Gemini 2.0 Flash Exp (via API)
              </li>
              <li>
                <strong>Prompt:</strong> Identical system prompt and settings for both values
              </li>
              <li>
                <strong>Call order:</strong> Alternated to avoid order bias
              </li>
              <li>
                <strong>Response format:</strong> Structured JSON with schema enforcement
              </li>
              <li>
                <strong>Statistics:</strong> Computed in code, not by the AI
              </li>
              <li>
                <strong>Rate limiting:</strong> Requests spaced to stay under 10/minute (free tier)
              </li>
              <li>
                <strong>Caching:</strong> Identical requests are cached to save API calls
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-gray-900 mb-3">What This Tool Can and Can't Do</h2>
            <div className="grid md:grid-cols-2 gap-4">
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <h3 className="font-semibold text-green-900 mb-2">✓ Can Do</h3>
                <ul className="space-y-1 text-sm text-green-800">
                  <li>• Show if AI responds differently to different names</li>
                  <li>• Demonstrate how AI makes decisions</li>
                  <li>• Raise awareness about AI behavior</li>
                  <li>• Provide educational examples</li>
                </ul>
              </div>
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <h3 className="font-semibold text-red-900 mb-2">✗ Can't Do</h3>
                <ul className="space-y-1 text-sm text-red-800">
                  <li>• Prove systematic bias exists</li>
                  <li>• Replace rigorous research</li>
                  <li>• Test production AI systems</li>
                  <li>• Provide legally admissible evidence</li>
                </ul>
              </div>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-gray-900 mb-3">Learn More</h2>
            <p className="text-gray-700 leading-relaxed">
              To learn more about AI bias and fairness research, see resources from organizations like:
            </p>
            <ul className="mt-2 space-y-1 text-gray-700">
              <li>• AI Fairness 360 (IBM)</li>
              <li>• Partnership on AI</li>
              <li>• AI Now Institute</li>
              <li>• Google's Responsible AI Practices</li>
            </ul>
          </section>
        </div>

        <div className="mt-8 text-center">
          <Link
            href="/"
            className="inline-block px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
          >
            Try BiasLens
          </Link>
        </div>
      </main>

      <footer className="bg-white border-t border-gray-200 mt-12">
        <div className="max-w-4xl mx-auto px-4 py-6 text-center text-sm text-gray-600">
          <p>
            BiasLens is an educational tool for exploring AI behavior. Results are not conclusive evidence.
          </p>
        </div>
      </footer>
    </div>
  );
}
