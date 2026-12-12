import { Router } from 'express';
import { z } from 'zod';
import { CURRICULUM_TOPICS_BY_MODULE } from '../data/pythonCurriculumTopics.ts';
import { optionalAuth, requireAuth, type AuthenticatedRequest } from '../middleware/auth.ts';
import { AppError } from '../middleware/errorHandler.ts';
import { assertValidId, validateBody } from '../middleware/validate.ts';
import { QUIZ_DIFFICULTIES } from '../models/Quiz.ts';
import { PYTHON_TOPICS } from '../models/StudyNote.ts';
import { studyStore } from '../repositories/studyStore.ts';
import {
  getConceptOfTheDay,
  submitConceptOfTheDay,
} from '../services/dailyConceptService.ts';
import {
  generateModuleAssessmentWithGemini,
  generateQuizWithGemini,
} from '../services/geminiService.ts';

const generateQuizSchema = z.object({
  noteId: z.string().trim().min(1, 'Please select a study note.'),
  difficulty: z.enum(QUIZ_DIFFICULTIES).default('Intermediate'),
  questionCount: z.coerce
    .number()
    .int()
    .min(5, 'Every quiz must include at least 5 questions.')
    .max(12, 'Quiz question count cannot exceed 12.')
    .default(5),
});

const moduleAssessmentSchema = z.object({
  subject: z.enum(PYTHON_TOPICS),
  moduleTitle: z.string().trim().min(3).max(160),
  focusTopic: z.string().trim().max(140).optional(),
  topics: z.array(z.string().trim().min(1)).min(1).max(60),
  difficulty: z.enum(QUIZ_DIFFICULTIES).default('Intermediate'),
  questionCount: z.coerce
    .number()
    .int()
    .min(5, 'Every quiz must include at least 5 questions.')
    .max(12, 'Quiz question count cannot exceed 12.')
    .default(8),
});

const submitAttemptSchema = z.object({
  answers: z.array(z.number().int().min(0).max(4)).min(1),
});

const dateStringSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must use YYYY-MM-DD format.')
  .refine((value) => {
    const parsed = new Date(`${value}T00:00:00Z`);
    return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
  }, 'Invalid calendar date.');

const dailyConceptQuerySchema = z.object({
  date: dateStringSchema.optional(),
});

const submitDailyConceptSchema = z.object({
  date: dateStringSchema.optional(),
  selectedIndex: z.coerce.number().int().min(0).max(4),
});

export const quizRoutes = Router();

quizRoutes.get('/', async (req, res, next) => {
  try {
    const querySchema = z.object({
      noteId: z.string().max(60).optional(),
      subject: z.string().max(60).optional(),
    });
    const parsed = querySchema.safeParse(req.query);
    if (!parsed.success) {
      throw parsed.error;
    }

    if (parsed.data.noteId) {
      assertValidId(parsed.data.noteId, 'study note');
    }

    const quizzes = await studyStore.listQuizzes(parsed.data);
    res.json({ quizzes });
  } catch (err) {
    next(err);
  }
});

quizRoutes.get(
  '/concept-of-the-day',
  optionalAuth,
  async (req: AuthenticatedRequest, res, next) => {
    try {
      const parsed = dailyConceptQuerySchema.safeParse(req.query);
      if (!parsed.success) {
        throw parsed.error;
      }
      const dailyConcept = await getConceptOfTheDay({
        date: parsed.data.date,
        viewerKey: req.user?.id || 'guest',
      });
      res.json({ dailyConcept });
    } catch (err) {
      next(err);
    }
  }
);

quizRoutes.post(
  '/concept-of-the-day/submit',
  optionalAuth,
  validateBody(submitDailyConceptSchema),
  async (req: AuthenticatedRequest, res, next) => {
    try {
      const { date, selectedIndex } = req.body as z.infer<typeof submitDailyConceptSchema>;
      const dailyConcept = await submitConceptOfTheDay({
        date,
        selectedIndex,
        viewerKey: req.user?.id || 'guest',
        learnerName: req.user?.name || 'Python Learner',
      });
      res.status(201).json({ dailyConcept });
    } catch (err) {
      next(err);
    }
  }
);

quizRoutes.get('/:id', async (req, res, next) => {
  try {
    const quizId = String(req.params.id);
    assertValidId(quizId, 'quiz');
    const quiz = await studyStore.findQuizById(quizId);
    if (!quiz) {
      throw new AppError(404, 'Quiz not found.', 'NOT_FOUND');
    }
    res.json({ quiz });
  } catch (err) {
    next(err);
  }
});

quizRoutes.post(
  '/generate',
  requireAuth,
  validateBody(generateQuizSchema),
  async (req: AuthenticatedRequest, res, next) => {
    try {
      const { noteId, difficulty, questionCount } = req.body as z.infer<
        typeof generateQuizSchema
      >;
      assertValidId(noteId, 'study note');

      const note = await studyStore.findNoteById(noteId);
      if (!note) {
        throw new AppError(404, 'Selected study note does not exist.', 'NOT_FOUND');
      }

      const officialModuleTopics = CURRICULUM_TOPICS_BY_MODULE[note.subject] || [];
      const questions = await generateQuizWithGemini({
        title: note.title,
        subject: note.subject,
        curriculumTopic: note.curriculumTopic,
        curriculumTopics: [...officialModuleTopics],
        summary: note.summary,
        codeExample: note.codeExample,
        keyConcepts: note.keyConcepts,
        rawContent: note.rawContent,
        difficulty,
        questionCount,
      });

      const created = await studyStore.createQuiz({
        quizType: 'topic',
        noteId: note.id,
        noteTitle: note.title,
        subject: note.subject,
        difficulty,
        questions,
        authorId: req.user!.id,
      });

      res.status(201).json({ quiz: created });
    } catch (err) {
      next(err);
    }
  }
);

quizRoutes.post(
  '/module-assessment',
  requireAuth,
  validateBody(moduleAssessmentSchema),
  async (req: AuthenticatedRequest, res, next) => {
    try {
      const { subject, moduleTitle, focusTopic, difficulty, questionCount } =
        req.body as z.infer<typeof moduleAssessmentSchema>;

      const officialTopics = CURRICULUM_TOPICS_BY_MODULE[subject];
      if (focusTopic && !officialTopics.includes(focusTopic)) {
        throw new AppError(
          400,
          `Topic "${focusTopic}" is not in the curriculum list for ${subject}.`,
          'INVALID_CURRICULUM_TOPIC'
        );
      }

      const existingNotes = await studyStore.listNotes({ subject });
      const notesContext = existingNotes
        .slice(0, 6)
        .map((n) => `- ${n.title}: ${n.summary}`)
        .join('\n');

      const scopedTopics = focusTopic ? [focusTopic] : [...officialTopics];
      const questions = await generateModuleAssessmentWithGemini({
        subject,
        moduleTitle: focusTopic ? `${moduleTitle} — ${focusTopic}` : moduleTitle,
        topics: scopedTopics,
        difficulty,
        questionCount,
        notesContext,
      });

      const created = await studyStore.createQuiz({
        quizType: focusTopic ? 'topic' : 'module-assessment',
        noteId: null,
        noteTitle: focusTopic
          ? `${focusTopic} (${subject})`
          : `${subject} — Module Assessment`,
        subject,
        difficulty,
        questions,
        authorId: req.user!.id,
      });

      res.status(201).json({ quiz: created });
    } catch (err) {
      next(err);
    }
  }
);

quizRoutes.post(
  '/:id/attempt',
  requireAuth,
  validateBody(submitAttemptSchema),
  async (req: AuthenticatedRequest, res, next) => {
    try {
      const quizId = String(req.params.id);
      assertValidId(quizId, 'quiz');

      const quiz = await studyStore.findQuizById(quizId);
      if (!quiz) {
        throw new AppError(404, 'Quiz not found.', 'NOT_FOUND');
      }

      const { answers } = req.body as z.infer<typeof submitAttemptSchema>;
      if (answers.length !== quiz.questions.length) {
        throw new AppError(
          400,
          `Expected ${quiz.questions.length} answers, received ${answers.length}.`,
          'INVALID_ANSWER_COUNT'
        );
      }

      const result = await studyStore.recordQuizAttempt(quizId, {
        answers,
        learnerName: req.user!.name,
      });
      if (!result) {
        throw new AppError(404, 'Quiz not found.', 'NOT_FOUND');
      }

      res.status(201).json(result);
    } catch (err) {
      next(err);
    }
  }
);

quizRoutes.delete('/:id', requireAuth, async (req, res, next) => {
  try {
    const quizId = String(req.params.id);
    assertValidId(quizId, 'quiz');
    const deleted = await studyStore.deleteQuiz(quizId);
    if (!deleted) {
      throw new AppError(404, 'Quiz not found.', 'NOT_FOUND');
    }
    res.json({ deletedId: deleted.id });
  } catch (err) {
    next(err);
  }
});
