import { Router } from 'express';
import { z } from 'zod';
import { CURRICULUM_TOPICS_BY_MODULE } from '../data/pythonCurriculumTopics.ts';
import { requireAuth, type AuthenticatedRequest } from '../middleware/auth.ts';
import { AppError } from '../middleware/errorHandler.ts';
import { assertValidId, validateBody } from '../middleware/validate.ts';
import { PYTHON_TOPICS } from '../models/StudyNote.ts';
import { studyStore } from '../repositories/studyStore.ts';
import {
  askNoteTutorWithGemini,
  generateSmartNoteWithGemini,
} from '../services/geminiService.ts';

const generateNoteSchema = z.object({
  titleHint: z.string().trim().max(180).optional(),
  subject: z.enum(PYTHON_TOPICS),
  curriculumTopic: z.string().trim().max(140).optional(),
  rawContent: z
    .string()
    .trim()
    .min(10, 'Please enter at least 10 characters of Python notes or a topic prompt.')
    .max(30000, 'Input material cannot exceed 30,000 characters.'),
});

const createManualNoteSchema = z.object({
  title: z.string().trim().min(3).max(180),
  subject: z.enum(PYTHON_TOPICS),
  curriculumTopic: z.string().trim().max(140).optional(),
  rawContent: z.string().trim().min(10).max(30000),
  summary: z.string().trim().min(10).max(6000),
  codeExample: z.string().trim().max(15000).optional().default(''),
});

const updateNoteSchema = z.object({
  title: z.string().trim().min(3).max(180).optional(),
  subject: z.enum(PYTHON_TOPICS).optional(),
  curriculumTopic: z.string().trim().max(140).optional(),
  summary: z.string().trim().min(5).max(6000).optional(),
  codeExample: z.string().trim().max(15000).optional(),
  bookmarked: z.boolean().optional(),
  flashcardMastered: z
    .object({
      flashcardId: z.string().trim().min(1),
      mastered: z.boolean(),
    })
    .optional(),
});

const askTutorSchema = z.object({
  question: z
    .string()
    .trim()
    .min(3, 'Question must be at least 3 characters.')
    .max(600, 'Question cannot exceed 600 characters.'),
});

export const noteRoutes = Router();

noteRoutes.get('/', async (req, res, next) => {
  try {
    const querySchema = z.object({
      search: z.string().max(120).optional(),
      subject: z.string().max(60).optional(),
      bookmarked: z.enum(['true', 'false']).optional(),
    });
    const parsed = querySchema.safeParse(req.query);
    if (!parsed.success) {
      throw parsed.error;
    }

    const notes = await studyStore.listNotes({
      search: parsed.data.search,
      subject: parsed.data.subject,
      bookmarked: parsed.data.bookmarked === 'true',
    });
    res.json({ notes });
  } catch (err) {
    next(err);
  }
});

noteRoutes.get('/:id', async (req, res, next) => {
  try {
    const noteId = String(req.params.id);
    assertValidId(noteId, 'study note');
    const note = await studyStore.findNoteById(noteId);
    if (!note) {
      throw new AppError(404, 'Study note not found.', 'NOT_FOUND');
    }
    res.json({ note });
  } catch (err) {
    next(err);
  }
});

noteRoutes.post(
  '/generate',
  requireAuth,
  validateBody(generateNoteSchema),
  async (req: AuthenticatedRequest, res, next) => {
    try {
      const { titleHint, subject, curriculumTopic, rawContent } = req.body as z.infer<
        typeof generateNoteSchema
      >;

      const officialModuleTopics = CURRICULUM_TOPICS_BY_MODULE[subject] || [];
      const generated = await generateSmartNoteWithGemini({
        titleHint,
        subject,
        curriculumTopic,
        curriculumTopics: [...officialModuleTopics],
        rawContent,
      });

      const created = await studyStore.createNote({
        title: titleHint && titleHint.length >= 3 ? titleHint : generated.title,
        subject,
        curriculumTopic: curriculumTopic || titleHint || '',
        rawContent,
        summary: generated.summary,
        codeExample: generated.codeExample,
        workedExamples: generated.workedExamples,
        exampleQuestions: generated.exampleQuestions,
        keyConcepts: generated.keyConcepts,
        takeaways: generated.takeaways,
        flashcards: generated.flashcards,
        aiGenerated: true,
        authorId: req.user!.id,
        authorName: req.user!.name,
      });

      const quiz =
        generated.quizQuestions.length >= 5
          ? await studyStore.createQuiz({
              quizType: 'topic',
              noteId: created.id,
              noteTitle: created.title,
              subject,
              difficulty: 'Intermediate',
              questions: generated.quizQuestions,
              authorId: req.user!.id,
            })
          : null;

      res.status(201).json({ note: created, quiz });
    } catch (err) {
      next(err);
    }
  }
);

noteRoutes.post(
  '/',
  requireAuth,
  validateBody(createManualNoteSchema),
  async (req: AuthenticatedRequest, res, next) => {
    try {
      const body = req.body as z.infer<typeof createManualNoteSchema>;
      const created = await studyStore.createNote({
        ...body,
        aiGenerated: false,
        authorId: req.user!.id,
        authorName: req.user!.name,
      });
      res.status(201).json({ note: created });
    } catch (err) {
      next(err);
    }
  }
);

noteRoutes.patch(
  '/:id',
  requireAuth,
  validateBody(updateNoteSchema),
  async (req, res, next) => {
    try {
      const noteId = String(req.params.id);
      assertValidId(noteId, 'study note');
      const patch = req.body as z.infer<typeof updateNoteSchema>;
      if (patch.flashcardMastered) {
        assertValidId(patch.flashcardMastered.flashcardId, 'flashcard');
      }
      const updated = await studyStore.updateNote(noteId, patch);
      if (!updated) {
        throw new AppError(404, 'Study note not found.', 'NOT_FOUND');
      }
      res.json({ note: updated });
    } catch (err) {
      next(err);
    }
  }
);

noteRoutes.post(
  '/:id/ask',
  requireAuth,
  validateBody(askTutorSchema),
  async (req, res, next) => {
    try {
      const noteId = String(req.params.id);
      assertValidId(noteId, 'study note');
      const note = await studyStore.findNoteById(noteId);
      if (!note) {
        throw new AppError(404, 'Study note not found.', 'NOT_FOUND');
      }

      const { question } = req.body as z.infer<typeof askTutorSchema>;
      const answer = await askNoteTutorWithGemini({
        title: note.title,
        subject: note.subject,
        summary: note.summary,
        codeExample: note.codeExample,
        rawContent: note.rawContent,
        question,
      });

      const updated = await studyStore.addTutorEntry(noteId, { question, answer });
      res.status(201).json({ note: updated });
    } catch (err) {
      next(err);
    }
  }
);

noteRoutes.delete('/:id', requireAuth, async (req, res, next) => {
  try {
    const noteId = String(req.params.id);
    assertValidId(noteId, 'study note');
    const deleted = await studyStore.deleteNote(noteId);
    if (!deleted) {
      throw new AppError(404, 'Study note not found.', 'NOT_FOUND');
    }
    res.json({ deletedId: deleted.id, title: deleted.title });
  } catch (err) {
    next(err);
  }
});
