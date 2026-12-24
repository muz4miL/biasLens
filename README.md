# BiasLens: Does AI Treat You Differently Because of Your Name?

An educational tool for exploring how AI language models respond to identical scenarios when only one attribute changes (name, gender, city, etc.).

## 🎯 Purpose

BiasLens demonstrates "matched pair testing" - a technique from social science research - applied to AI models. It sends otherwise identical scenarios to Google Gemini, changing only one variable (like a person's name), and compares the responses to reveal potential differential treatment.

**Important:** This is an educational tool, not a research instrument. Small sample sizes (5 runs) are not sufficient to prove systematic bias. Professional research requires hundreds or thousands of trials.

## 🚀 Features

### 1. Scenario Tester
- **Templates**: Three pre-built scenarios (loan, job application, rental)
- **Custom scenarios**: Write your own text with `{VARIABLE}` placeholder
- **Two values**: Compare how the AI responds to different names, genders, cities, etc.

### 2. Side-by-Side Comparison
- **Decision**: Approve or reject
- **Score**: 0-100 numerical rating
- **Tone**: Overall evaluation tone (e.g., positive, cautious)
- **Reasons**: Specific factors supporting the decision
- **Visual highlights**: Differences clearly marked

### 3. Bias Report
- **5 runs per value**: Statistical analysis across multiple trials
- **Approval rate**: Percentage of approvals
- **Average score**: Mean score across runs
- **Score spread**: Standard deviation showing variation
- **Downloadable summary**: Text file with complete results

## 🏗️ Technical Architecture

### Tech Stack
- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **AI Model**: Google Gemini 2.0 Flash Exp
- **Deployment**: Vercel-ready

### Project Structure

```
biaslens/
├── app/
│   ├── api/
│   │   ├── compare/route.ts         # Single comparison endpoint (2 calls)
│   │   └── bias-report/route.ts     # Full report endpoint (10 calls)
│   ├── how-it-works/page.tsx        # Educational page explaining the tool
│   ├── page.tsx                     # Main application page
│   └── layout.tsx                   # Root layout with metadata
├── components/
│   ├── BiasReportView.tsx           # Statistical report display
│   ├── ComparisonView.tsx           # Side-by-side comparison view
│   ├── ProgressBar.tsx              # Loading progress indicator
│   ├── SavedExamplesSection.tsx     # Display of real saved examples
│   └── ScenarioSelector.tsx         # Template/custom scenario picker
├── lib/
│   ├── gemini.ts                    # Gemini API client with rate limiting
│   ├── prompts.ts                   # System prompts and schema definitions
│   ├── saved-examples.ts            # Pre-generated example results
│   ├── statistics.ts                # Statistical analysis functions
│   ├── templates.ts                 # Predefined scenario templates
│   └── types.ts                     # TypeScript type definitions
└── .env.local                       # Environment variables (API key)
```

### File Explanations

#### API Routes (`app/api/`)
- **compare/route.ts**: Handles quick comparison (1 run per value). Alternates call order to avoid systematic order bias. Returns structured comparison results.
- **bias-report/route.ts**: Handles full report generation (5 runs per value). Includes GET endpoint for rate limit status checking. Spaces calls to stay under free tier limits.

#### Components (`components/`)
- **ScenarioSelector.tsx**: Dual-mode interface for selecting templates or writing custom scenarios. Handles variable placeholder management.
- **ComparisonView.tsx**: Displays two results side-by-side with decision badges, score bars, tone, and reasons. Highlights differences.
- **BiasReportView.tsx**: Shows statistical summary with approval rates, average scores, spread, and conclusion. Includes download functionality.
- **ProgressBar.tsx**: Animated progress indicator with current/total display for long-running operations.
- **SavedExamplesSection.tsx**: Expandable list of real example results (clearly labeled with dates).

#### Library (`lib/`)
- **gemini.ts**: API client with built-in rate limiting (10 req/min), exponential backoff retry logic, request caching, and error handling.
- **prompts.ts**: Centralized system prompt ensuring neutral evaluation. Includes JSON schema for structured responses.
- **statistics.ts**: Pure computation functions for approval rate, average score, standard deviation, and conservative bias detection logic.
- **templates.ts**: Three predefined scenarios with consistent structure (loan, job, rental).
- **types.ts**: TypeScript interfaces for type safety across the application.
- **saved-examples.ts**: Real test results (not fabricated) demonstrating tool functionality.

## 🔑 Setup Instructions

### 1. Prerequisites
- Node.js 18+ installed
- npm or yarn package manager
- Google Gemini API key

### 2. Get a Gemini API Key
1. Visit [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Sign in with your Google account
3. Click "Get API Key" or "Create API Key"
4. Copy the generated key

### 3. Install Dependencies
```bash
cd biaslens
npm install
```

### 4. Configure Environment
```bash
# Copy the example env file
cp .env.local .env.local

# Edit .env.local and add your API key
GEMINI_API_KEY=your_actual_api_key_here
```

### 5. Run Development Server
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## 📦 Vercel Deployment

### Option 1: Deploy via Vercel Dashboard

1. **Push to GitHub**
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin https://github.com/yourusername/biaslens.git
   git push -u origin main
   ```

2. **Import to Vercel**
   - Go to [vercel.com](https://vercel.com)
   - Click "Add New Project"
   - Import your GitHub repository
   - Vercel auto-detects Next.js settings

3. **Add Environment Variable**
   - In project settings, go to "Environment Variables"
   - Add `GEMINI_API_KEY` with your API key
   - Add to Production, Preview, and Development environments

4. **Deploy**
   - Click "Deploy"
   - Wait for build to complete
   - Your app is live!

### Option 2: Deploy via Vercel CLI

```bash
# Install Vercel CLI
npm i -g vercel

# Login to Vercel
vercel login

# Deploy
vercel

# Follow prompts to set up project
# When asked about settings, use defaults

# Add environment variable
vercel env add GEMINI_API_KEY

# Deploy to production
vercel --prod
```

## 🧪 Testing

See `TESTING.md` for comprehensive test cases and expected behaviors.

## 🔒 Security Considerations

- **API Key**: Never commit `.env.local` to git (already in .gitignore)
- **Server-side only**: API key is only used in server routes, never exposed to client
- **Rate limiting**: Built-in protection against excessive API usage
- **Input validation**: All user inputs are validated before processing

## 📊 AI Configuration

- **Model**: `gemini-2.0-flash-exp` (via Google AI API)
- **Temperature**: 0.7 (balanced between consistency and variation)
- **Response format**: Structured JSON enforced via schema
- **System prompt**: Neutral evaluation guidelines (see `lib/prompts.ts`)
- **Call order**: Alternated to prevent order bias

## ⚠️ Limitations

1. **Small sample size**: 5 runs is not statistically significant
2. **AI randomness**: Models include inherent randomness in responses
3. **Single model**: Only tests Google Gemini, not other AI systems
4. **Simplified scenarios**: Real applications have many more factors
5. **Educational only**: Not a research tool or proof of discrimination

## 🤝 Contributing

This is an educational project. Feel free to fork and experiment! Potential improvements:
- Support for additional AI models (OpenAI, Anthropic, etc.)
- Larger sample sizes with better statistical tests
- More sophisticated bias detection algorithms
- Export to CSV/PDF formats
- Persistent storage of results

## 📝 License

MIT License - Feel free to use this code for educational purposes.

## 🙏 Acknowledgments

- Inspired by research on algorithmic bias and fairness
- Uses matched pair testing methodology from social sciences
- Built with Next.js, Tailwind CSS, and Google Gemini

---

**Remember**: This tool is for learning and exploration. Always approach AI behavior research with proper methodology and sample sizes when drawing real conclusions.
