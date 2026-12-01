# Pathway AI Academy

i wnat to make a ai course gneerator porject name Pathway-SI i wnat a proper ui with lkanding page login and sign up page so when user login or sign up they should have dashboard,home, ai cours egeneewtor with animated video and quiz sections and assesmnmet like leet code and at last rpoogress and certification create the whiole porject

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/2b778d1f-8473-4e3b-be9c-4eb992d796af).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```

## AI provider fallback

AI requests run on the server. Set provider credentials in the root `.env` file; do not expose secret keys in client-side variables such as `VITE_*`.

The backend tries the provider named by `AI_PROVIDER` first (`grok`/`groq`, `gemini`/`google`, `ollama`, or `huggingface`), then falls back to other configured providers. Groq and Gemini need their respective API key variables. Ollama uses `OLLAMA_BASE_URL` and `OLLAMA_MODEL` and must be reachable from the server. Hugging Face fallback is enabled when both `HUGGINGFACE_API_KEY` and `HUGGINGFACE_MODEL` are set. Optional model variables are `GROQ_MODEL` and `GEMINI_MODEL`.

Course generation is restricted to IT and technology topics. The server checks the request before generation and validates the generated course before saving it; non-technology topics are rejected.

Courses can be translated into a user-entered language from the course page. Translations are generated server-side with the configured AI provider fallback and saved alongside the original course; coding source and tests remain unchanged.

## Personalized learning model

Pathway-SI includes a small logistic-regression learner model; it is separate from the text-generation APIs and runs in the app. It estimates coding-assignment test-case pass rates from quiz performance, lesson completion, assignment difficulty, and previous assignment outcomes. The Progress page uses the estimate to suggest trying an assignment or reviewing a weaker quiz lesson.

The model starts with baseline weights and fits them to the learner's own coding submissions as they submit assignments. Each submission contributes the fraction of tests passed and a snapshot of the learner's progress. The most recent 100 examples are stored in that course's existing `courses.progress` JSON; no new table or AI-provider request is needed. The model is course-specific, so predictions improve as a learner submits more work in that course. With little data, estimates are only a rough prototype—not a validated measure of ability.

The Progress page also identifies low-scoring lessons and schedules quiz reviews using the latest quiz date, score, and attempt count. Review intervals are shorter after weaker scores and lengthen after repeated stronger attempts. This adaptive review plan uses local progress data and does not require an external model or database migration.
