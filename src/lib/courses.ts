export interface Link {
  label: string;
  url: string;
}

export interface Session {
  number: number;
  title: string;
  summary: string[];
  keyPoints: string[];
  formulas?: { name: string; formula: string }[];
  links: Link[];
}

export interface Question {
  id: string;
  session: number;
  question: string;
  options: string[];
  answer: number;
  hint: string;
  explanation: string;
}

export interface Course {
  slug: string;
  title: string;
  code: string;
  description: string;
  sessions: Session[];
  questions: Question[];
}

// Every JSON file in src/data/courses is one course (validated by scripts/validate-data.mjs).
const modules = import.meta.glob<Course>('../data/courses/*.json', { eager: true, import: 'default' });

export const courses: Course[] = Object.values(modules).sort((a, b) => a.title.localeCompare(b.title, 'id'));
