export interface Course {
  id: string;
  userId?: string; // Isolated for multi-user login
  name: string;
  description: string;
  createdAt: number;
  semester?: string; // e.g. "Grade 9 Semester 1", "Grade 10 Semester 2"
  grade?: string; // e.g. "Grade 9"
}

export interface UserAccount {
  username: string;
  passwordHash: string;
  grade: string;
  semester: string;
  language: string;
}

export type MaterialCategory = 'ppt' | 'textbook' | 'assessment' | 'homework';

export interface CourseMaterial {
  id: string;
  courseId: string;
  name: string;
  type: string; // e.g. "application/pdf", "text/plain", "image/png"
  category: MaterialCategory;
  size: number; // bytes
  text?: string; // parsed text contents
  base64?: string; // base64 encoded data
  uploadedAt: number;
  position?: number;
}

export interface Concept {
  term: string;
  definition: string;
  example: string;
}

export interface FormulaRule {
  name: string;
  details: string;
  useCase: string;
}

export interface Flashcard {
  question: string;
  answer: string;
}

export interface CourseSummary {
  courseId: string;
  overview: string;
  concepts: Concept[];
  formulaeOrRules: FormulaRule[];
  flashcards: Flashcard[];
  generatedAt: number;
}

export interface QuizQuestion {
  type?: 'multiple-choice' | 'typed';
  question: string;
  options: string[];
  correctAnswerIndex: number;
  correctAnswerText?: string;
  explanation: string;
}

export interface PracticeQuiz {
  id: string;
  courseId: string;
  difficulty: 'easy' | 'medium' | 'hard';
  quizType?: 'multiple-choice' | 'typed';
  questions: QuizQuestion[];
  generatedAt: number;
}

export interface ChatMessage {
  id: string;
  courseId: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
}

export interface ActiveExtraction {
  id: string;
  courseId: string;
  name: string;
  type: string;
  category: MaterialCategory;
  size: number;
  status: 'reading' | 'extracting' | 'success' | 'error';
  errorMessage?: string;
}
