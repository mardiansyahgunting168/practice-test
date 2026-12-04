# Exam Practice

A mobile-friendly study and exam-practice site, built with [Astro](https://astro.build) and deployed to GitHub Pages.

**Live site:** https://mardiansyahgunting168.github.io/practice-test/

## Features

- **Course overview.** Every course gets its own page: one consolidated list of key points, then a summary of each session with formulas and study links.
- **Practice quiz.** About 100 multiple-choice questions per course. Practice the whole course or one session.
- **Instant feedback.** A wrong answer shows a hint and the reasoning behind the correct answer.
- **Review mistakes.** Questions you answered wrong can be retried on their own. The last score is saved in the browser.

## How it works

The site is data-driven. Each course is one JSON file in `src/data/courses/`. You only add the module. At build time the site picks up every file in that folder and generates the following automatically:

- a card on the home page
- the course page at `/<slug>/`
- the practice quiz at `/<slug>/latihan/`

No page, route or menu needs to be edited by hand.

## Adding a course

1. Create `src/data/courses/<slug>.json`. The file name must match the `slug` field.
2. Fill it in with the schema below.
3. Run `npm run validate` to check the file.
4. Commit and push to `main`. The site rebuilds and deploys itself.

```jsonc
{
  "slug": "course-slug",
  "title": "Course Title",
  "code": "ABCD1234",
  "description": "One-paragraph course description.",
  "sessions": [
    {
      "number": 1,
      "title": "Session title",
      "summary": ["Paragraph 1", "Paragraph 2"],
      "keyPoints": ["Key point 1", "Key point 2"],
      "formulas": [{ "name": "Formula name", "formula": "A = B × C" }], // optional
      "links": [{ "label": "Video", "url": "https://..." }]
    }
  ],
  "questions": [
    {
      "id": "cs-001",
      "session": 1,
      "question": "Question text ...",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "answer": 0,
      "hint": "Nudge towards the right answer.",
      "explanation": "Why the correct answer is correct."
    }
  ]
}
```

`npm run validate` (`scripts/validate-data.mjs`) enforces these rules:

- All required fields are present.
- Each session number is unique.
- Each question belongs to an existing session.
- Each question has exactly 4 distinct options and an `answer` index from 0 to 3.
- A course has at least 90 questions.
- No two questions in a course have the same text.
- No option refers to other options, such as "all of the above", because options are shuffled.

## Development

Requires Node.js 24.

```sh
npm install
npm run dev        # http://localhost:4321/practice-test/
npm run build      # validate data, then build the static site into dist/
npm run preview    # serve the production build locally
```

## Project structure

```text
src/
├── data/courses/   # one JSON file per course (the only place content lives)
├── lib/            # course loading, quiz logic, link helpers
├── layouts/        # shared page layout
├── pages/          # home, course page, practice quiz
└── styles/         # global styles
scripts/
└── validate-data.mjs
```

## Deployment

`.github/workflows/deploy.yml` runs on every push to `main`. It validates the data, builds the site and deploys it to GitHub Pages. Pull requests are built but not deployed.

One-time setup: set **Settings → Pages → Source** to **GitHub Actions**.

Raw course material (`.docx`, `.pptx`) stays local and is not committed. The site uses only the summaries in `src/data/courses/`.
