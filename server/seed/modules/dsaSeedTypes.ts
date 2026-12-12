import type { QuizDifficulty } from '../../models/Quiz.ts';
import type { PythonTopic } from '../../models/StudyNote.ts';
import type {
  ExampleQuestionRecord,
  KeyConceptRecord,
  WorkedExampleRecord,
} from '../../repositories/studyStore.ts';

export interface SeedFlashcardSpec {
  front: string;
  back: string;
}

export interface SeedQuizQuestionSpec {
  prompt: string;
  codeSnippet: string;
  options: [string, string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3 | 4;
  explanation: string;
}

export interface ModuleSeedSpec {
  title: string;
  subject: PythonTopic;
  curriculumTopic: string;
  rawContent: string;
  summary: string;
  codeExample: string;
  keyConcepts: [KeyConceptRecord, KeyConceptRecord, KeyConceptRecord];
  takeaways: [string, string, string];
  workedExamples: [WorkedExampleRecord, WorkedExampleRecord, WorkedExampleRecord];
  exampleQuestions: [ExampleQuestionRecord, ExampleQuestionRecord, ExampleQuestionRecord];
  flashcards: SeedFlashcardSpec[]; // >= 10 Python code-error / debugging flashcards
  quizDifficulty?: QuizDifficulty;
  quizQuestions: SeedQuizQuestionSpec[]; // >= 5 five-option questions
}
