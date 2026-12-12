export type UserRole =
  | 'Beginner Python Learner'
  | 'Intermediate Python Developer'
  | 'Data / ML Student'
  | 'Backend Engineer';

export type PythonTopic =
  | '1. Programming Fundamentals'
  | '2. Time and Space Complexity'
  | '3. Arrays'
  | '4. Strings'
  | '5. Searching Algorithms'
  | '6. Sorting Algorithms'
  | '7. Hashing'
  | '8. Two Pointers and Sliding Window'
  | '9. Linked Lists'
  | '10. Stack and Queue'
  | '11. Recursion and Backtracking'
  | '12. Trees'
  | '13. Binary Search Trees (BST)'
  | '14. Heap and Priority Queue'
  | '15. Trie'
  | '16. Graphs'
  | '17. Greedy Algorithms'
  | '18. Dynamic Programming (DP)'
  | '19. Advanced DSA Topics';

export type QuizDifficulty = 'Foundations' | 'Intermediate' | 'Exam Ready';

export type WorkspaceView = 'curriculum' | 'notes' | 'quizzes' | 'flashcards' | 'progress';

export interface PublicUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  createdAt: string;
}

export interface KeyConceptRecord {
  term: string;
  definition: string;
  example: string;
  codeSnippet: string;
}

export interface WorkedExampleRecord {
  title: string;
  code: string;
  output: string;
  explanation: string;
}

export interface ExampleQuestionRecord {
  question: string;
  code?: string;
  answer: string;
  explanation: string;
}

export interface FlashcardRecord {
  id: string;
  front: string;
  back: string;
  mastered: boolean;
}

export interface TutorEntryRecord {
  id: string;
  question: string;
  answer: string;
  createdAt: string;
}

export interface StudyNoteRecord {
  id: string;
  title: string;
  subject: PythonTopic;
  curriculumTopic: string;
  rawContent: string;
  summary: string;
  codeExample: string;
  workedExamples: WorkedExampleRecord[];
  exampleQuestions: ExampleQuestionRecord[];
  keyConcepts: KeyConceptRecord[];
  takeaways: string[];
  flashcards: FlashcardRecord[];
  tutorThread: TutorEntryRecord[];
  bookmarked: boolean;
  aiGenerated: boolean;
  authorId: string | null;
  authorName: string;
  createdAt: string;
  updatedAt: string;
}

export type QuizType = 'topic' | 'module-assessment';

export interface QuizQuestionRecord {
  id: string;
  prompt: string;
  codeSnippet: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface QuizAttemptRecord {
  id: string;
  score: number;
  total: number;
  percentage: number;
  answers: number[];
  learnerName: string;
  completedAt: string;
}

export interface QuizRecord {
  id: string;
  quizType: QuizType;
  noteId: string | null;
  noteTitle: string;
  subject: PythonTopic;
  difficulty: QuizDifficulty;
  questions: QuizQuestionRecord[];
  attempts: QuizAttemptRecord[];
  authorId: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface DailyConceptRecord {
  date: string;
  subject: PythonTopic;
  topic: string;
  conceptTitle: string;
  source: 'gemini' | 'curriculum';
  question: {
    prompt: string;
    codeSnippet: string;
    options: string[];
  };
  completed: boolean;
  selectedIndex: number | null;
  isCorrect: boolean | null;
  completedAt: string | null;
  learnerName: string | null;
  solution: {
    correctIndex: number;
    conceptSummary: string;
    explanation: string;
    solutionCode: string;
    solutionOutput: string;
    keyTakeaway: string;
  } | null;
}

export interface StudyAnalyticsSummary {
  totals: {
    totalNotes: number;
    bookmarkedNotes: number;
    totalFlashcards: number;
    masteredFlashcards: number;
    totalQuizzes: number;
    totalAttempts: number;
    averageQuizScore: number;
  };
  bySubject: Array<{
    subject: string;
    notes: number;
    quizzes: number;
    avgScore: number | null;
    masteredCards: number;
    totalCards: number;
  }>;
  recentAttempts: Array<{
    id: string;
    quizId: string;
    noteTitle: string;
    subject: PythonTopic;
    difficulty: QuizDifficulty;
    score: number;
    total: number;
    percentage: number;
    learnerName: string;
    completedAt: string;
  }>;
}

export const PYTHON_TOPICS: PythonTopic[] = [
  '1. Programming Fundamentals',
  '2. Time and Space Complexity',
  '3. Arrays',
  '4. Strings',
  '5. Searching Algorithms',
  '6. Sorting Algorithms',
  '7. Hashing',
  '8. Two Pointers and Sliding Window',
  '9. Linked Lists',
  '10. Stack and Queue',
  '11. Recursion and Backtracking',
  '12. Trees',
  '13. Binary Search Trees (BST)',
  '14. Heap and Priority Queue',
  '15. Trie',
  '16. Graphs',
  '17. Greedy Algorithms',
  '18. Dynamic Programming (DP)',
  '19. Advanced DSA Topics',
];

export const QUIZ_DIFFICULTIES: QuizDifficulty[] = ['Foundations', 'Intermediate', 'Exam Ready'];
