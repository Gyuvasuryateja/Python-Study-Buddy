import type {
  DailyConceptRecord,
  PublicUser,
  PythonTopic,
  QuizAttemptRecord,
  QuizDifficulty,
  QuizRecord,
  StudyAnalyticsSummary,
  StudyNoteRecord,
  UserRole,
} from '../types/study';

export class ApiError extends Error {
  status: number;
  code: string;
  details?: Record<string, string[]>;

  constructor(
    status: number,
    message: string,
    code = 'API_ERROR',
    details?: Record<string, string[]>
  ) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

interface ErrorResponseShape {
  error?: {
    code?: string;
    message?: string;
    details?: Record<string, string[]>;
  };
}

async function request<T>(
  path: string,
  options: RequestInit & { token?: string | null } = {}
): Promise<T> {
  const { token, headers, ...rest } = options;
  const mergedHeaders: Record<string, string> = {
    ...(rest.body ? { 'Content-Type': 'application/json' } : {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(headers as Record<string, string> | undefined),
  };

  const response = await fetch(`/api${path}`, {
    ...rest,
    headers: mergedHeaders,
  });

  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    const errPayload = payload as ErrorResponseShape;
    throw new ApiError(
      response.status,
      errPayload.error?.message || `Request failed with status ${response.status}`,
      errPayload.error?.code || 'API_ERROR',
      errPayload.error?.details
    );
  }

  return payload as T;
}

export const api = {
  // Auth
  login(input: { email: string; password: string }) {
    return request<{ token: string; user: PublicUser }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(input),
    });
  },

  register(input: { name: string; email: string; password: string; role: UserRole }) {
    return request<{ token: string; user: PublicUser }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(input),
    });
  },

  // Study Notes
  listNotes(params?: { search?: string; subject?: string; bookmarked?: boolean }) {
    const qs = new URLSearchParams();
    if (params?.search?.trim()) qs.set('search', params.search.trim());
    if (params?.subject && params.subject !== 'All') qs.set('subject', params.subject);
    if (params?.bookmarked) qs.set('bookmarked', 'true');
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    return request<{ notes: StudyNoteRecord[] }>(`/notes${suffix}`);
  },

  generateSmartNote(
    input: {
      titleHint?: string;
      subject: PythonTopic;
      curriculumTopic?: string;
      rawContent: string;
    },
    token: string
  ) {
    return request<{ note: StudyNoteRecord; quiz: QuizRecord | null }>('/notes/generate', {
      method: 'POST',
      body: JSON.stringify(input),
      token,
    });
  },

  createManualNote(
    input: {
      title: string;
      subject: PythonTopic;
      curriculumTopic?: string;
      rawContent: string;
      summary: string;
      codeExample: string;
    },
    token: string
  ) {
    return request<{ note: StudyNoteRecord }>('/notes', {
      method: 'POST',
      body: JSON.stringify(input),
      token,
    });
  },

  updateNote(
    id: string,
    patch: Partial<{
      title: string;
      subject: PythonTopic;
      curriculumTopic: string;
      summary: string;
      codeExample: string;
      bookmarked: boolean;
      flashcardMastered: { flashcardId: string; mastered: boolean };
    }>,
    token: string
  ) {
    return request<{ note: StudyNoteRecord }>(`/notes/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(patch),
      token,
    });
  },

  askNoteTutor(noteId: string, question: string, token: string) {
    return request<{ note: StudyNoteRecord }>(`/notes/${encodeURIComponent(noteId)}/ask`, {
      method: 'POST',
      body: JSON.stringify({ question }),
      token,
    });
  },

  deleteNote(noteId: string, token: string) {
    return request<{ deletedId: string; title: string }>(`/notes/${encodeURIComponent(noteId)}`, {
      method: 'DELETE',
      token,
    });
  },

  // Quizzes
  listQuizzes(params?: { noteId?: string; subject?: string }) {
    const qs = new URLSearchParams();
    if (params?.noteId) qs.set('noteId', params.noteId);
    if (params?.subject && params.subject !== 'All') qs.set('subject', params.subject);
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    return request<{ quizzes: QuizRecord[] }>(`/quizzes${suffix}`);
  },

  generateQuiz(
    input: { noteId: string; difficulty: QuizDifficulty; questionCount: number },
    token: string
  ) {
    return request<{ quiz: QuizRecord }>('/quizzes/generate', {
      method: 'POST',
      body: JSON.stringify(input),
      token,
    });
  },

  generateModuleAssessment(
    input: {
      subject: PythonTopic;
      moduleTitle: string;
      focusTopic?: string;
      topics: string[];
      difficulty: QuizDifficulty;
      questionCount: number;
    },
    token: string
  ) {
    return request<{ quiz: QuizRecord }>('/quizzes/module-assessment', {
      method: 'POST',
      body: JSON.stringify(input),
      token,
    });
  },

  submitQuizAttempt(quizId: string, answers: number[], token: string) {
    return request<{ quiz: QuizRecord; attempt: QuizAttemptRecord }>(
      `/quizzes/${encodeURIComponent(quizId)}/attempt`,
      {
        method: 'POST',
        body: JSON.stringify({ answers }),
        token,
      }
    );
  },

  deleteQuiz(quizId: string, token: string) {
    return request<{ deletedId: string }>(`/quizzes/${encodeURIComponent(quizId)}`, {
      method: 'DELETE',
      token,
    });
  },

  getConceptOfTheDay(token?: string | null, date?: string) {
    const qs = new URLSearchParams();
    if (date) qs.set('date', date);
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    return request<{ dailyConcept: DailyConceptRecord }>(
      `/quizzes/concept-of-the-day${suffix}`,
      { token }
    );
  },

  submitConceptOfTheDay(
    input: { date?: string; selectedIndex: number },
    token?: string | null
  ) {
    return request<{ dailyConcept: DailyConceptRecord }>(
      '/quizzes/concept-of-the-day/submit',
      {
        method: 'POST',
        body: JSON.stringify(input),
        token,
      }
    );
  },

  // Progress Analytics
  getAnalyticsSummary() {
    return request<{ summary: StudyAnalyticsSummary }>('/analytics/summary');
  },
};
