import type { User } from "./User";

export type Question = {
  question: string;
  answer: string;
  wrong?: boolean;
  correctAnswer?: string;
  topic: string;
};
export type Questions = { questions: [] | Question[] };

export type Submission = {
  student: User;
  questions: Question[];
  summary: string;
  strongTopics: [] | string[];
  weakTopics: [] | string[];
};

export type Submissions = [] | Submission[];
