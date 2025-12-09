// User types
export interface User {
  id: string;
  email: string;
  name: string;
  created_at: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  email: string;
  password: string;
  name: string;
}

export interface AuthResponse {
  access_token: string;
  token_type: string;
}

// Material types
export enum DifficultyLevel {
  GRADE_5_7 = 'grade_5_7',
  GRADE_8_11 = 'grade_8_11',
  UNDERGRADUATE = 'undergraduate',
  PROFESSIONAL = 'professional',
}

export enum ContentLength {
  SHORT = 'short',
  MEDIUM = 'medium',
  DETAILED = 'detailed',
}

export enum PresentationStyle {
  ACADEMIC = 'academic',
  POPULAR = 'popular',
  INTERACTIVE = 'interactive',
}

export interface MaterialCreate {
  topic: string;
  difficulty_level: DifficultyLevel;
  content_length: ContentLength;
  presentation_style: PresentationStyle;
  language: string;
  keywords?: string;
}

export interface Material {
  id: string;
  user_id: string;
  title: string;
  topic: string;
  content: string;
  difficulty_level: DifficultyLevel;
  content_length: ContentLength;
  presentation_style: PresentationStyle;
  language: string;
  keywords?: string;
  created_at: string;
  updated_at: string;
}

// Test types
export enum TestDifficulty {
  EASY = 'easy',
  MEDIUM = 'medium',
  HARD = 'hard',
  MIXED = 'mixed',
}

export enum QuestionType {
  SINGLE_CHOICE = 'single_choice',
  MULTIPLE_CHOICE = 'multiple_choice',
  TRUE_FALSE = 'true_false',
  SHORT_ANSWER = 'short_answer',
}

export interface TestCreate {
  topic: string;
  total_questions: number;
  difficulty: TestDifficulty;
  language: string;
  single_choice_percent: number;
  multiple_choice_percent: number;
  true_false_percent: number;
  short_answer_percent: number;
  include_explanations: boolean;
}

export interface Question {
  id: string;
  test_id: string;
  question_text: string;
  question_type: QuestionType;
  options?: any;
  correct_answer: any;
  explanation?: string;
  points: number;
  order: number;
}

export interface Test {
  id: string;
  user_id: string;
  title: string;
  topic: string;
  total_questions: number;
  difficulty: TestDifficulty;
  language: string;
  single_choice_percent: number;
  multiple_choice_percent: number;
  true_false_percent: number;
  short_answer_percent: number;
  include_explanations: boolean;
  created_at: string;
  updated_at: string;
  questions: Question[];
}

export interface TestAttempt {
  id: string;
  test_id: string;
  user_id: string;
  answers: Record<string, any>;
  score?: number;
  total_points?: number;
  earned_points?: number;
  started_at: string;
  completed_at?: string;
}
