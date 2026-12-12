import assert from 'node:assert/strict';
import http from 'node:http';
import { after, before, describe, test } from 'node:test';
import { createExpressApp } from '../server/app.ts';
import { connectDatabase } from '../server/config/db.ts';
import { CURRICULUM_TOPICS_BY_MODULE } from '../server/data/pythonCurriculumTopics.ts';
import { PYTHON_TOPICS } from '../server/models/StudyNote.ts';
import { setStudyMemoryOnlyStore } from '../server/repositories/studyStore.ts';
import { seedStudyWorkspace } from '../server/seed/seedStudyData.ts';
import { resetDailyConceptMemoryCache } from '../server/services/dailyConceptService.ts';
import { PYTHON_CURRICULUM } from '../src/data/pythonCurriculum.ts';
import { getTopicGuide } from '../src/data/topicGuides/index.ts';

let server: http.Server;
let baseUrl = '';
let authToken = '';
let createdNoteId = '';
let seededQuizId = '';

async function requestJson(
  path: string,
  options: { method?: string; body?: unknown; token?: string } = {}
): Promise<{ status: number; data: Record<string, unknown> }> {
  const res = await fetch(`${baseUrl}${path}`, {
    method: options.method || 'GET',
    headers: {
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...(options.token ? { Authorization: `Bearer ${options.token}` } : {}),
    },
    ...(options.body ? { body: JSON.stringify(options.body) } : {}),
  });
  const data = (await res.json()) as Record<string, unknown>;
  return { status: res.status, data };
}

describe('Python Study Buddy Express API & Data Store Integration Tests', () => {
  before(async () => {
    setStudyMemoryOnlyStore(true);
    await connectDatabase({ forceEmbedded: true });
    await seedStudyWorkspace();

    const app = createExpressApp();
    await new Promise<void>((resolve) => {
      server = app.listen(0, '127.0.0.1', () => {
        const addr = server.address();
        if (addr && typeof addr !== 'string') {
          baseUrl = `http://127.0.0.1:${addr.port}/api`;
        }
        resolve();
      });
    });
  });

  after(async () => {
    if (server) {
      await new Promise<void>((resolve, reject) => {
        server.close((err) => (err ? reject(err) : resolve()));
      });
    }
  });

  test('GET /api/health returns StudyBuddy API status', async () => {
    const { status, data } = await requestJson('/health');
    assert.equal(status, 200);
    assert.equal(data.ok, true);
    assert.equal(data.service, 'studybuddy-api');
  });

  test('GET /api/notes and GET /api/quizzes return authentic Python DSA reference notes for all 19 modules without fake attempts', async () => {
    const [notesRes, quizzesRes, summaryRes] = await Promise.all([
      requestJson('/notes'),
      requestJson('/quizzes'),
      requestJson('/analytics/summary'),
    ]);
    assert.equal(notesRes.status, 200);
    assert.equal(quizzesRes.status, 200);
    assert.equal(summaryRes.status, 200);

    const notes = notesRes.data.notes as Array<{
      id: string;
      title: string;
      subject: string;
      curriculumTopic: string;
      summary: string;
      codeExample: string;
      workedExamples: Array<{ title: string; code: string; output: string; explanation: string }>;
      exampleQuestions: Array<{ question: string; code: string; answer: string; explanation: string }>;
      flashcards: Array<{ id: string; front: string; back: string }>;
    }>;
    const quizzes = quizzesRes.data.quizzes as Array<{
      id: string;
      subject: string;
      quizType: string;
      attempts: unknown[];
      questions: Array<{ options: string[]; codeSnippet: string }>;
    }>;
    assert.equal(notes.length, 19);
    assert.equal(quizzes.length, 19);
    const noteSubjects = new Set(notes.map((n) => n.subject));
    const quizSubjects = new Set(quizzes.map((q) => q.subject));
    for (const topic of PYTHON_TOPICS) {
      assert.ok(noteSubjects.has(topic), `Missing seeded note for ${topic}`);
      assert.ok(quizSubjects.has(topic), `Missing seeded quiz for ${topic}`);
    }
    for (const note of notes) {
      assert.ok((PYTHON_TOPICS as readonly string[]).includes(note.subject));
      assert.ok(note.curriculumTopic.length > 0);
      assert.ok(
        CURRICULUM_TOPICS_BY_MODULE[note.subject as keyof typeof CURRICULUM_TOPICS_BY_MODULE].includes(
          note.curriculumTopic
        ),
        `Seeded note ${note.subject} has non-curriculum topic "${note.curriculumTopic}"`
      );
      assert.ok(note.summary.split('\n\n').length >= 2, `Note ${note.id} should have multi-paragraph summary`);
      assert.ok(note.codeExample.length > 0);
      assert.ok(
        Array.isArray(note.workedExamples) && note.workedExamples.length >= 2,
        `Note ${note.id} must include at least 2 workedExamples`
      );
      assert.ok(
        Array.isArray(note.exampleQuestions) && note.exampleQuestions.length >= 2,
        `Note ${note.id} must include at least 2 exampleQuestions`
      );
      assert.ok(note.flashcards.length >= 10, `Note ${note.id} (${note.subject}) has fewer than 10 flashcards (${note.flashcards.length})`);
      for (const card of note.flashcards) {
        assert.ok(
          card.front.includes('```python') || card.front.includes('```sql'),
          `Flashcard ${card.id} front missing code block`
        );
        const frontLower = card.front.toLowerCase();
        assert.ok(
          ['error', 'bug', 'flaw', 'trap', 'mistake', 'failure', 'crash', 'pitfall', 'infinite loop', 'misidentified', 'misconception', 'inefficiency', 'find the'].some((kw) =>
            frontLower.includes(kw)
          ),
          `Flashcard ${card.id} front should ask to find the error or bug`
        );
        assert.ok(card.back.length > 0, `Flashcard ${card.id} back is empty`);
      }
    }
    for (const quiz of quizzes) {
      assert.equal(quiz.attempts.length, 0);
      assert.equal(quiz.quizType, 'topic');
      assert.ok(quiz.questions.length >= 5, `Quiz ${quiz.id} has fewer than 5 questions`);
      for (const q of quiz.questions) {
        assert.equal(q.options.length, 5);
        assert.ok(q.codeSnippet.length > 0);
      }
    }

    const summary = summaryRes.data.summary as {
      totals: { totalAttempts: number; averageQuizScore: number; totalFlashcards: number };
      bySubject: Array<{ subject: string; notes: number; quizzes: number }>;
    };
    assert.equal(summary.totals.totalAttempts, 0);
    assert.equal(summary.totals.averageQuizScore, 0);
    assert.ok(summary.totals.totalFlashcards >= 190);
    assert.equal(summary.bySubject.length, 19);
    assert.deepEqual(
      summary.bySubject.map((r) => r.subject),
      [...PYTHON_TOPICS]
    );
    seededQuizId = quizzes[0].id;
  });

  test('Every topic in all 19 PYTHON_CURRICULUM modules resolves to a deep guide with multiple examples and questions', () => {
    let totalChecked = 0;
    for (const mod of PYTHON_CURRICULUM) {
      for (const grp of mod.groups) {
        for (const topic of grp.topics) {
          const guide = getTopicGuide(topic, mod.moduleTopic);
          assert.ok(guide, `Missing topic guide for ${mod.moduleTopic} -> ${topic}`);
          assert.ok(guide.summary.length > 20, `Empty summary for ${topic}`);
          assert.ok(guide.explanation.length >= 2, `Need 2+ paragraphs for ${topic}`);
          assert.ok(guide.examples.length >= 2, `Need 2+ worked examples for ${topic}`);
          assert.ok(guide.exampleQuestions.length >= 2, `Need 2+ exampleQuestions for ${topic}`);
          totalChecked += 1;
        }
      }
    }
    assert.equal(totalChecked, 287);
  });

  test('Unauthenticated mutations return 401 and fake demo login route is absent', async () => {
    const noteRes = await requestJson('/notes', {
      method: 'POST',
      body: {
        title: 'Unauthorized Python Note',
        subject: '3. Arrays',
        rawContent: 'Kadane algorithm finds the maximum contiguous subarray sum in O(n).',
        summary: 'Summary of Kadane maximum subarray pattern.',
      },
    });
    assert.equal(noteRes.status, 401);
    assert.equal((noteRes.data.error as { code: string }).code, 'UNAUTHORIZED');

    const demoRes = await requestJson('/auth/demo', { method: 'POST' });
    assert.equal(demoRes.status, 404);
  });

  test('Learner registration, duplicate prevention, and login work', async () => {
    const reg = await requestJson('/auth/register', {
      method: 'POST',
      body: {
        name: 'Aarav Mehta',
        email: 'aarav@pythonstudy.dev',
        password: 'PythonPassword123',
        role: 'Intermediate Python Developer',
      },
    });
    assert.equal(reg.status, 201);
    assert.ok(typeof reg.data.token === 'string');

    const dup = await requestJson('/auth/register', {
      method: 'POST',
      body: {
        name: 'Aarav Duplicate',
        email: 'aarav@pythonstudy.dev',
        password: 'PythonPassword123',
      },
    });
    assert.equal(dup.status, 409);

    const login = await requestJson('/auth/login', {
      method: 'POST',
      body: {
        email: 'aarav@pythonstudy.dev',
        password: 'PythonPassword123',
      },
    });
    assert.equal(login.status, 200);
    authToken = login.data.token as string;
  });

  test('Validation blocks non-Python topics, short inputs, invalid IDs, and NoSQL operator payloads', async () => {
    const nonPythonTopic = await requestJson('/notes', {
      method: 'POST',
      token: authToken,
      body: {
        title: 'Thermodynamics Study Note',
        subject: 'Physics',
        rawContent: 'Energy conservation laws in isolated systems.',
        summary: 'Summary of thermodynamics laws.',
      },
    });
    assert.equal(nonPythonTopic.status, 400);

    const shortBody = await requestJson('/notes', {
      method: 'POST',
      token: authToken,
      body: {
        title: 'ab',
        subject: '18. Dynamic Programming (DP)',
        rawContent: 'short',
        summary: 'short',
      },
    });
    assert.equal(shortBody.status, 400);
    assert.notEqual((shortBody.data.error as { message: string }).message, 'Invalid request payload.');

    const operatorInjection = await requestJson('/notes', {
      method: 'POST',
      token: authToken,
      body: {
        title: { $ne: '' },
        subject: '18. Dynamic Programming (DP)',
        rawContent: 'Memoization and bottom-up tabulation solve overlapping subproblems cleanly.',
        summary: 'Dynamic programming patterns for Knapsack and LIS.',
      },
    });
    assert.equal(operatorInjection.status, 400);

    const badId = await requestJson('/notes/invalid-object-id');
    assert.equal(badId.status, 400);
  });

  test('Manual Python note creation with curriculumTopic, codeExample editing, bookmarking, and delete work cleanly', async () => {
    const createRes = await requestJson('/notes', {
      method: 'POST',
      token: authToken,
      body: {
        title: 'Dijkstra Priority Queue Shortest Path',
        subject: '16. Graphs',
        curriculumTopic: "Dijkstra's Algorithm",
        rawContent:
          'Dijkstra uses a min-heap via heapq with lazy stale-distance skipping to compute shortest paths in non-negative weighted graphs.',
        summary:
          'Compare lazy Dijkstra priority queue relaxation against Bellman-Ford for weighted shortest path graphs.',
        codeExample:
          'import heapq\n\ndef dijkstra(adj, src):\n    dist = {src: 0}\n    pq = [(0, src)]\n    while pq:\n        d, u = heapq.heappop(pq)\n        if d > dist[u]: continue\n        for v, w in adj[u]:\n            if d + w < dist.get(v, 10**18):\n                dist[v] = d + w\n                heapq.heappush(pq, (dist[v], v))\n    return dist',
      },
    });
    assert.equal(createRes.status, 201);
    const created = createRes.data.note as {
      id: string;
      curriculumTopic: string;
      bookmarked: boolean;
      aiGenerated: boolean;
      codeExample: string;
      authorName: string;
    };
    createdNoteId = created.id;
    assert.equal(created.curriculumTopic, "Dijkstra's Algorithm");
    assert.equal(created.bookmarked, false);
    assert.equal(created.aiGenerated, false);
    assert.equal(created.authorName, 'Aarav Mehta');
    assert.ok(created.codeExample.includes('heapq.heappop'));

    const patchRes = await requestJson(`/notes/${createdNoteId}`, {
      method: 'PATCH',
      token: authToken,
      body: {
        bookmarked: true,
        curriculumTopic: 'Bellman-Ford Algorithm',
        summary: 'Updated summary covering negative edges with Bellman-Ford V-1 relaxation passes.',
        codeExample: 'for _ in range(n - 1):\n    pass',
      },
    });
    assert.equal(patchRes.status, 200);
    const updated = patchRes.data.note as {
      bookmarked: boolean;
      curriculumTopic: string;
      summary: string;
      codeExample: string;
    };
    assert.equal(updated.bookmarked, true);
    assert.equal(updated.curriculumTopic, 'Bellman-Ford Algorithm');
    assert.ok(updated.summary.includes('Bellman-Ford'));
    assert.ok(updated.codeExample.includes('range(n - 1)'));

    const delRes = await requestJson(`/notes/${createdNoteId}`, {
      method: 'DELETE',
      token: authToken,
    });
    assert.equal(delRes.status, 200);

    const afterDelete = await requestJson(`/notes/${createdNoteId}`);
    assert.equal(afterDelete.status, 404);
  });

  test('Quiz attempt grading supports 5 options (A-E), rejects out-of-range answers, and validates module assessments', async () => {
    const unauthAssess = await requestJson('/quizzes/module-assessment', {
      method: 'POST',
      body: {
        subject: '1. Programming Fundamentals',
        moduleTitle: 'Programming Fundamentals',
        topics: ['Variables and data types', 'For and while loops'],
        focusTopic: 'Variables and data types',
      },
    });
    assert.equal(unauthAssess.status, 401);

    const invalidModuleAssess = await requestJson('/quizzes/module-assessment', {
      method: 'POST',
      token: authToken,
      body: {
        subject: 'NonPythonModule',
        moduleTitle: 'Invalid',
        topics: ['Variables and data types'],
      },
    });
    assert.equal(invalidModuleAssess.status, 400);

    const offSyllabusTopicRes = await requestJson('/quizzes/module-assessment', {
      method: 'POST',
      token: authToken,
      body: {
        subject: '1. Programming Fundamentals',
        moduleTitle: 'Programming Fundamentals',
        topics: ['Variables and data types'],
        focusTopic: 'Quantum Physics',
        questionCount: 5,
      },
    });
    assert.equal(offSyllabusTopicRes.status, 400);
    assert.equal((offSyllabusTopicRes.data.error as { code: string }).code, 'INVALID_CURRICULUM_TOPIC');

    const tooFewQuestionsRes = await requestJson('/quizzes/generate', {
      method: 'POST',
      token: authToken,
      body: {
        noteId: seededQuizId,
        difficulty: 'Intermediate',
        questionCount: 3,
      },
    });
    assert.equal(tooFewQuestionsRes.status, 400);

    const quizRes = await requestJson(`/quizzes/${seededQuizId}`);
    assert.equal(quizRes.status, 200);
    const quiz = quizRes.data.quiz as {
      questions: Array<{ correctIndex: number; options: string[] }>;
    };
    const outOfRangeAnswers = quiz.questions.map(() => 5);
    const badAttemptRes = await requestJson(`/quizzes/${seededQuizId}/attempt`, {
      method: 'POST',
      token: authToken,
      body: { answers: outOfRangeAnswers },
    });
    assert.equal(badAttemptRes.status, 400);

    // Selecting option E (index 4) is accepted as valid 5-option input
    const optionEAnswers = quiz.questions.map(() => 4);
    const optionERes = await requestJson(`/quizzes/${seededQuizId}/attempt`, {
      method: 'POST',
      token: authToken,
      body: { answers: optionEAnswers },
    });
    assert.equal(optionERes.status, 201);

    const perfectAnswers = quiz.questions.map((q) => q.correctIndex);
    const attemptRes = await requestJson(`/quizzes/${seededQuizId}/attempt`, {
      method: 'POST',
      token: authToken,
      body: { answers: perfectAnswers },
    });
    assert.equal(attemptRes.status, 201);
    const attempt = attemptRes.data.attempt as {
      percentage: number;
      score: number;
      total: number;
      learnerName: string;
    };
    assert.equal(attempt.percentage, 100);
    assert.equal(attempt.score, attempt.total);
    assert.equal(attempt.learnerName, 'Aarav Mehta');

    const summaryRes = await requestJson('/analytics/summary');
    assert.equal(summaryRes.status, 200);
    const summary = summaryRes.data.summary as {
      totals: { totalAttempts: number; averageQuizScore: number | null };
    };
    assert.equal(summary.totals.totalAttempts, 2);
    assert.equal(summary.totals.averageQuizScore, 50);
  });

  test('Concept of the Day updates daily per single Python topic and reveals solution only after completion', async () => {
    resetDailyConceptMemoryCache();

    const day1Res = await requestJson('/quizzes/concept-of-the-day?date=2026-12-09');
    const day2Res = await requestJson('/quizzes/concept-of-the-day?date=2026-12-10');
    assert.equal(day1Res.status, 200);
    assert.equal(day2Res.status, 200);

    const day1 = day1Res.data.dailyConcept as {
      date: string;
      subject: string;
      topic: string;
      completed: boolean;
      solution: null | Record<string, unknown>;
      question: { prompt: string; codeSnippet: string; options: string[] };
    };
    const day2 = day2Res.data.dailyConcept as typeof day1;

    assert.equal(day1.date, '2026-12-09');
    assert.equal(day2.date, '2026-12-10');
    assert.notEqual(day1.topic, day2.topic);
    assert.equal(day1.question.options.length, 5);
    assert.equal(day2.question.options.length, 5);
    assert.equal(day1.completed, false);
    assert.equal(day1.solution, null);

    const badDateRes = await requestJson('/quizzes/concept-of-the-day?date=2026-99-99');
    assert.equal(badDateRes.status, 400);

    const badChoiceRes = await requestJson('/quizzes/concept-of-the-day/submit', {
      method: 'POST',
      token: authToken,
      body: { date: '2026-12-09', selectedIndex: 5 },
    });
    assert.equal(badChoiceRes.status, 400);

    const submitRes = await requestJson('/quizzes/concept-of-the-day/submit', {
      method: 'POST',
      token: authToken,
      body: { date: '2026-12-09', selectedIndex: 1 },
    });
    assert.equal(submitRes.status, 201);

    const solved = submitRes.data.dailyConcept as {
      completed: boolean;
      selectedIndex: number;
      learnerName: string;
      solution: {
        correctIndex: number;
        conceptSummary: string;
        explanation: string;
        solutionCode: string;
        solutionOutput: string;
        keyTakeaway: string;
      } | null;
    };
    assert.equal(solved.completed, true);
    assert.equal(solved.selectedIndex, 1);
    assert.equal(solved.learnerName, 'Aarav Mehta');
    assert.ok(solved.solution);
    assert.ok(solved.solution.solutionCode.length > 0);
    assert.ok(solved.solution.explanation.length > 0);
    assert.ok(solved.solution.keyTakeaway.length > 0);

    // Same authenticated learner keeps completion & solution on refresh; guest stays uncompleted
    const reloadAuth = await requestJson('/quizzes/concept-of-the-day?date=2026-12-09', {
      token: authToken,
    });
    assert.equal((reloadAuth.data.dailyConcept as { completed: boolean }).completed, true);

    const reloadGuest = await requestJson('/quizzes/concept-of-the-day?date=2026-12-09');
    assert.equal((reloadGuest.data.dailyConcept as { completed: boolean }).completed, false);
    assert.equal((reloadGuest.data.dailyConcept as { solution: null }).solution, null);
  });
});
