import fs from 'node:fs';
import path from 'node:path';
import mongoose from 'mongoose';
import { getStorageMode } from '../config/db.ts';
import { escapeRegex } from '../middleware/validate.ts';
import { QuizModel, type QuizDifficulty, type QuizType } from '../models/Quiz.ts';
import { PYTHON_TOPICS, StudyNoteModel, type PythonTopic } from '../models/StudyNote.ts';
import { UserModel, type UserRole } from '../models/User.ts';

export interface PublicUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  createdAt: string;
}

export interface StoredUser extends PublicUser {
  passwordHash: string;
  passwordSalt: string;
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

interface EmbeddedStudyState {
  users: StoredUser[];
  notes: StudyNoteRecord[];
  quizzes: QuizRecord[];
}

const DATA_FILE = path.resolve(process.cwd(), '.data', 'python-studybuddy.json');
let memoryOnlyMode = false;

let embeddedState: EmbeddedStudyState = {
  users: [],
  notes: [],
  quizzes: [],
};

export function setStudyMemoryOnlyStore(enabled: boolean): void {
  memoryOnlyMode = enabled;
  if (enabled) {
    embeddedState = { users: [], notes: [], quizzes: [] };
  }
}

export function loadStudyStateFromDisk(): void {
  if (memoryOnlyMode) return;
  try {
    if (fs.existsSync(DATA_FILE)) {
      const raw = fs.readFileSync(DATA_FILE, 'utf-8');
      const parsed = JSON.parse(raw) as EmbeddedStudyState;
      if (parsed && Array.isArray(parsed.users) && Array.isArray(parsed.notes)) {
        const parsedQuizzes = Array.isArray(parsed.quizzes) ? parsed.quizzes : [];
        const validSubjects = new Set<string>(PYTHON_TOPICS);
        const hasLegacySubjects =
          parsed.notes.some((n) => !n || !validSubjects.has(n.subject)) ||
          parsedQuizzes.some((q) => !q || !validSubjects.has(q.subject));

        if (hasLegacySubjects) {
          // Curriculum migrated to the 19-module DSA roadmap; keep registered user accounts and re-seed notes/quizzes cleanly
          embeddedState = {
            users: parsed.users,
            notes: [],
            quizzes: [],
          };
          persistEmbeddedState();
          return;
        }

        let repairedTopic = false;
        const normalizedNotes = parsed.notes.map((n) => {
          let curriculumTopic = n.curriculumTopic || '';
          if (n.subject === '8. Two Pointers and Sliding Window' && curriculumTopic === 'Sliding Window') {
            curriculumTopic = 'Opposite direction pointers';
            repairedTopic = true;
          }
          return {
            ...n,
            curriculumTopic,
            codeExample: n.codeExample || '',
            workedExamples: Array.isArray(n.workedExamples) ? n.workedExamples : [],
            exampleQuestions: Array.isArray(n.exampleQuestions) ? n.exampleQuestions : [],
            keyConcepts: Array.isArray(n.keyConcepts) ? n.keyConcepts : [],
            takeaways: Array.isArray(n.takeaways) ? n.takeaways : [],
            flashcards: Array.isArray(n.flashcards) ? n.flashcards : [],
            tutorThread: Array.isArray(n.tutorThread) ? n.tutorThread : [],
          };
        });

        embeddedState = {
          users: parsed.users,
          notes: normalizedNotes,
          quizzes: parsedQuizzes,
        };
        if (repairedTopic || !Array.isArray(parsed.quizzes)) {
          persistEmbeddedState();
        }
      }
    }
  } catch (err) {
    console.warn('[studyStore] Could not read local store, starting fresh:', err);
  }
}

function persistEmbeddedState(): void {
  if (memoryOnlyMode) return;
  const dir = path.dirname(DATA_FILE);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  fs.writeFileSync(DATA_FILE, JSON.stringify(embeddedState, null, 2), 'utf-8');
}

function newId(): string {
  return new mongoose.Types.ObjectId().toString();
}

function toPublicUser(user: {
  _id?: unknown;
  id?: string;
  name: string;
  email: string;
  role: UserRole;
  createdAt: Date | string;
}): PublicUser {
  const id = user.id ?? String(user._id);
  return {
    id,
    name: user.name,
    email: user.email,
    role: user.role,
    createdAt: typeof user.createdAt === 'string' ? user.createdAt : user.createdAt.toISOString(),
  };
}

function mapMongoNoteDoc(doc: {
  _id: unknown;
  title: string;
  subject: PythonTopic;
  curriculumTopic?: string;
  rawContent: string;
  summary: string;
  codeExample?: string;
  workedExamples?: Array<{ title: string; code: string; output?: string; explanation: string }>;
  exampleQuestions?: Array<{ question: string; code?: string; answer: string; explanation: string }>;
  keyConcepts?: Array<{ term: string; definition: string; example?: string; codeSnippet?: string }>;
  takeaways?: string[];
  flashcards?: Array<{ _id: unknown; front: string; back: string; mastered?: boolean }>;
  tutorThread?: Array<{ _id: unknown; question: string; answer: string; createdAt: Date | string }>;
  bookmarked?: boolean;
  aiGenerated?: boolean;
  authorId?: unknown;
  authorName?: string;
  createdAt: Date | string;
  updatedAt: Date | string;
}): StudyNoteRecord {
  return {
    id: String(doc._id),
    title: doc.title,
    subject: doc.subject,
    curriculumTopic: doc.curriculumTopic || '',
    rawContent: doc.rawContent,
    summary: doc.summary,
    codeExample: doc.codeExample || '',
    workedExamples: (doc.workedExamples || []).map((ex) => ({
      title: ex.title,
      code: ex.code,
      output: ex.output || '',
      explanation: ex.explanation,
    })),
    exampleQuestions: (doc.exampleQuestions || []).map((eq) => ({
      question: eq.question,
      code: eq.code || '',
      answer: eq.answer,
      explanation: eq.explanation,
    })),
    keyConcepts: (doc.keyConcepts || []).map((c) => ({
      term: c.term,
      definition: c.definition,
      example: c.example || '',
      codeSnippet: c.codeSnippet || '',
    })),
    takeaways: [...(doc.takeaways || [])],
    flashcards: (doc.flashcards || []).map((f) => ({
      id: String(f._id),
      front: f.front,
      back: f.back,
      mastered: Boolean(f.mastered),
    })),
    tutorThread: (doc.tutorThread || []).map((t) => ({
      id: String(t._id),
      question: t.question,
      answer: t.answer,
      createdAt: typeof t.createdAt === 'string' ? t.createdAt : new Date(t.createdAt).toISOString(),
    })),
    bookmarked: Boolean(doc.bookmarked),
    aiGenerated: Boolean(doc.aiGenerated),
    authorId: doc.authorId ? String(doc.authorId) : null,
    authorName: doc.authorName || 'Python Curriculum',
    createdAt: typeof doc.createdAt === 'string' ? doc.createdAt : doc.createdAt.toISOString(),
    updatedAt: typeof doc.updatedAt === 'string' ? doc.updatedAt : doc.updatedAt.toISOString(),
  };
}

function mapMongoQuizDoc(doc: {
  _id: unknown;
  quizType?: string;
  noteId?: unknown;
  noteTitle: string;
  subject: PythonTopic;
  difficulty: QuizDifficulty;
  questions?: Array<{
    _id: unknown;
    prompt: string;
    codeSnippet?: string;
    options: string[];
    correctIndex: number;
    explanation: string;
  }>;
  attempts?: Array<{
    _id: unknown;
    score: number;
    total: number;
    percentage: number;
    answers: number[];
    learnerName: string;
    createdAt: Date | string;
  }>;
  authorId?: unknown;
  createdAt: Date | string;
  updatedAt: Date | string;
}): QuizRecord {
  return {
    id: String(doc._id),
    quizType: (doc.quizType as QuizType) || 'topic',
    noteId: doc.noteId ? String(doc.noteId) : null,
    noteTitle: doc.noteTitle,
    subject: doc.subject,
    difficulty: doc.difficulty,
    questions: (doc.questions || []).map((q) => ({
      id: String(q._id),
      prompt: q.prompt,
      codeSnippet: q.codeSnippet || '',
      options: [...q.options],
      correctIndex: q.correctIndex,
      explanation: q.explanation,
    })),
    attempts: (doc.attempts || []).map((a) => ({
      id: String(a._id),
      score: a.score,
      total: a.total,
      percentage: a.percentage,
      answers: [...a.answers],
      learnerName: a.learnerName,
      completedAt: typeof a.createdAt === 'string' ? a.createdAt : new Date(a.createdAt).toISOString(),
    })),
    authorId: doc.authorId ? String(doc.authorId) : null,
    createdAt: typeof doc.createdAt === 'string' ? doc.createdAt : doc.createdAt.toISOString(),
    updatedAt: typeof doc.updatedAt === 'string' ? doc.updatedAt : doc.updatedAt.toISOString(),
  };
}

export const studyStore = {
  async purgeLegacyCurriculumData(): Promise<void> {
    const validSubjects = [...PYTHON_TOPICS];
    if (getStorageMode() === 'mongodb') {
      await Promise.all([
        StudyNoteModel.deleteMany({ subject: { $nin: validSubjects } }),
        QuizModel.deleteMany({ subject: { $nin: validSubjects } }),
      ]);
      return;
    }

    const validSet = new Set<string>(validSubjects);
    const prevNotes = embeddedState.notes.length;
    const prevQuizzes = embeddedState.quizzes.length;
    embeddedState.notes = embeddedState.notes.filter((n) => validSet.has(n.subject));
    embeddedState.quizzes = embeddedState.quizzes.filter((q) => validSet.has(q.subject));
    if (
      embeddedState.notes.length !== prevNotes ||
      embeddedState.quizzes.length !== prevQuizzes
    ) {
      persistEmbeddedState();
    }
  },

  async countNotes(): Promise<number> {
    if (getStorageMode() === 'mongodb') {
      return StudyNoteModel.countDocuments();
    }
    return embeddedState.notes.length;
  },

  async findUserByEmail(email: string): Promise<StoredUser | null> {
    const normalized = email.toLowerCase().trim();
    if (getStorageMode() === 'mongodb') {
      const doc = await UserModel.findOne({ email: normalized })
        .select('+passwordHash +passwordSalt')
        .lean();
      if (!doc) return null;
      return {
        ...toPublicUser(doc),
        passwordHash: doc.passwordHash,
        passwordSalt: doc.passwordSalt,
      };
    }
    const found = embeddedState.users.find((u) => u.email === normalized);
    return found ? { ...found } : null;
  },

  async findUserById(id: string): Promise<PublicUser | null> {
    if (getStorageMode() === 'mongodb') {
      if (!mongoose.Types.ObjectId.isValid(id)) return null;
      const doc = await UserModel.findById(id).lean();
      return doc ? toPublicUser(doc) : null;
    }
    const found = embeddedState.users.find((u) => u.id === id);
    return found ? toPublicUser(found) : null;
  },

  async createUser(input: {
    name: string;
    email: string;
    role: UserRole;
    passwordHash: string;
    passwordSalt: string;
  }): Promise<PublicUser> {
    const email = input.email.toLowerCase().trim();
    if (getStorageMode() === 'mongodb') {
      const created = await UserModel.create({
        name: input.name.trim(),
        email,
        role: input.role,
        passwordHash: input.passwordHash,
        passwordSalt: input.passwordSalt,
      });
      return toPublicUser(created);
    }

    if (embeddedState.users.some((u) => u.email === email)) {
      const err = new Error('Duplicate email') as Error & { code: number };
      err.code = 11000;
      throw err;
    }

    const user: StoredUser = {
      id: newId(),
      name: input.name.trim(),
      email,
      role: input.role,
      passwordHash: input.passwordHash,
      passwordSalt: input.passwordSalt,
      createdAt: new Date().toISOString(),
    };
    embeddedState.users.push(user);
    persistEmbeddedState();
    return toPublicUser(user);
  },

  async listNotes(filters?: {
    search?: string;
    subject?: string;
    bookmarked?: boolean;
  }): Promise<StudyNoteRecord[]> {
    if (getStorageMode() === 'mongodb') {
      const query: Record<string, unknown> = {};
      if (filters?.subject && filters.subject !== 'All') {
        query.subject = filters.subject;
      }
      if (filters?.bookmarked) {
        query.bookmarked = true;
      }
      if (filters?.search && filters.search.trim()) {
        const rx = new RegExp(escapeRegex(filters.search.trim()), 'i');
        query.$or = [
          { title: rx },
          { curriculumTopic: rx },
          { summary: rx },
          { rawContent: rx },
          { codeExample: rx },
        ];
      }

      const docs = await StudyNoteModel.find(query).sort({ updatedAt: -1 }).lean();

      return docs.map((doc) => mapMongoNoteDoc(doc));
    }

    let items = [...embeddedState.notes];
    if (filters?.subject && filters.subject !== 'All') {
      items = items.filter((n) => n.subject === filters.subject);
    }
    if (filters?.bookmarked) {
      items = items.filter((n) => n.bookmarked);
    }
    if (filters?.search && filters.search.trim()) {
      const q = filters.search.trim().toLowerCase();
      items = items.filter(
        (n) =>
          n.title.toLowerCase().includes(q) ||
          n.curriculumTopic.toLowerCase().includes(q) ||
          n.summary.toLowerCase().includes(q) ||
          n.rawContent.toLowerCase().includes(q) ||
          n.codeExample.toLowerCase().includes(q)
      );
    }

    return items.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  },

  async findNoteById(id: string): Promise<StudyNoteRecord | null> {
    if (!mongoose.Types.ObjectId.isValid(id)) return null;
    if (getStorageMode() === 'mongodb') {
      const doc = await StudyNoteModel.findById(id).lean();
      return doc ? mapMongoNoteDoc(doc) : null;
    }
    return embeddedState.notes.find((n) => n.id === id) || null;
  },

  async createNote(input: {
    title: string;
    subject: PythonTopic;
    curriculumTopic?: string;
    rawContent: string;
    summary: string;
    codeExample?: string;
    workedExamples?: WorkedExampleRecord[];
    exampleQuestions?: ExampleQuestionRecord[];
    keyConcepts?: KeyConceptRecord[];
    takeaways?: string[];
    flashcards?: Array<{ front: string; back: string; mastered?: boolean }>;
    aiGenerated?: boolean;
    bookmarked?: boolean;
    authorId: string | null;
    authorName: string;
  }): Promise<StudyNoteRecord> {
    const flashcards = (input.flashcards || []).map((f) => ({
      id: newId(),
      front: f.front.trim(),
      back: f.back.trim(),
      mastered: Boolean(f.mastered),
    }));

    if (getStorageMode() === 'mongodb') {
      const created = await StudyNoteModel.create({
        title: input.title.trim(),
        subject: input.subject,
        curriculumTopic: (input.curriculumTopic || '').trim(),
        rawContent: input.rawContent.trim(),
        summary: input.summary.trim(),
        codeExample: (input.codeExample || '').trim(),
        workedExamples: input.workedExamples || [],
        exampleQuestions: input.exampleQuestions || [],
        keyConcepts: input.keyConcepts || [],
        takeaways: input.takeaways || [],
        flashcards: flashcards.map((f) => ({
          _id: new mongoose.Types.ObjectId(f.id),
          front: f.front,
          back: f.back,
          mastered: f.mastered,
        })),
        bookmarked: Boolean(input.bookmarked),
        aiGenerated: Boolean(input.aiGenerated),
        authorId: input.authorId ? new mongoose.Types.ObjectId(input.authorId) : null,
        authorName: input.authorName,
      });
      const loaded = await this.findNoteById(String(created._id));
      if (!loaded) throw new Error('Failed to load created note');
      return loaded;
    }

    const now = new Date().toISOString();
    const record: StudyNoteRecord = {
      id: newId(),
      title: input.title.trim(),
      subject: input.subject,
      curriculumTopic: (input.curriculumTopic || '').trim(),
      rawContent: input.rawContent.trim(),
      summary: input.summary.trim(),
      codeExample: (input.codeExample || '').trim(),
      workedExamples: input.workedExamples || [],
      exampleQuestions: input.exampleQuestions || [],
      keyConcepts: input.keyConcepts || [],
      takeaways: input.takeaways || [],
      flashcards,
      tutorThread: [],
      bookmarked: Boolean(input.bookmarked),
      aiGenerated: Boolean(input.aiGenerated),
      authorId: input.authorId,
      authorName: input.authorName,
      createdAt: now,
      updatedAt: now,
    };
    embeddedState.notes.unshift(record);
    persistEmbeddedState();
    return record;
  },

  async updateNote(
    id: string,
    patch: Partial<{
      title: string;
      subject: PythonTopic;
      curriculumTopic: string;
      summary: string;
      codeExample: string;
      bookmarked: boolean;
      flashcardMastered: { flashcardId: string; mastered: boolean };
    }>
  ): Promise<StudyNoteRecord | null> {
    if (getStorageMode() === 'mongodb') {
      const doc = await StudyNoteModel.findById(id);
      if (!doc) return null;
      if (patch.title !== undefined) doc.title = patch.title.trim();
      if (patch.subject !== undefined) doc.subject = patch.subject;
      if (patch.curriculumTopic !== undefined) doc.curriculumTopic = patch.curriculumTopic.trim();
      if (patch.summary !== undefined) doc.summary = patch.summary.trim();
      if (patch.codeExample !== undefined) doc.codeExample = patch.codeExample.trim();
      if (patch.bookmarked !== undefined) doc.bookmarked = patch.bookmarked;
      if (patch.flashcardMastered) {
        const card = doc.flashcards.find(
          (f) => String(f._id) === patch.flashcardMastered!.flashcardId
        );
        if (card) {
          card.mastered = patch.flashcardMastered.mastered;
        }
      }
      await doc.save();
      return this.findNoteById(id);
    }

    const note = embeddedState.notes.find((n) => n.id === id);
    if (!note) return null;
    if (patch.title !== undefined) note.title = patch.title.trim();
    if (patch.subject !== undefined) note.subject = patch.subject;
    if (patch.curriculumTopic !== undefined) note.curriculumTopic = patch.curriculumTopic.trim();
    if (patch.summary !== undefined) note.summary = patch.summary.trim();
    if (patch.codeExample !== undefined) note.codeExample = patch.codeExample.trim();
    if (patch.bookmarked !== undefined) note.bookmarked = patch.bookmarked;
    if (patch.flashcardMastered) {
      const card = note.flashcards.find((f) => f.id === patch.flashcardMastered!.flashcardId);
      if (card) {
        card.mastered = patch.flashcardMastered.mastered;
      }
    }
    note.updatedAt = new Date().toISOString();
    persistEmbeddedState();
    return this.findNoteById(id);
  },

  async addTutorEntry(
    noteId: string,
    entry: { question: string; answer: string }
  ): Promise<StudyNoteRecord | null> {
    if (getStorageMode() === 'mongodb') {
      const updated = await StudyNoteModel.findByIdAndUpdate(
        noteId,
        {
          $push: {
            tutorThread: {
              question: entry.question.trim(),
              answer: entry.answer.trim(),
            },
          },
        },
        { new: true }
      );
      if (!updated) return null;
      return this.findNoteById(noteId);
    }

    const note = embeddedState.notes.find((n) => n.id === noteId);
    if (!note) return null;
    const now = new Date().toISOString();
    note.tutorThread.push({
      id: newId(),
      question: entry.question.trim(),
      answer: entry.answer.trim(),
      createdAt: now,
    });
    note.updatedAt = now;
    persistEmbeddedState();
    return this.findNoteById(noteId);
  },

  async deleteNote(id: string): Promise<StudyNoteRecord | null> {
    const existing = await this.findNoteById(id);
    if (!existing) return null;

    if (getStorageMode() === 'mongodb') {
      await Promise.all([
        StudyNoteModel.findByIdAndDelete(id),
        QuizModel.deleteMany({ noteId: new mongoose.Types.ObjectId(id) }),
      ]);
      return existing;
    }

    embeddedState.notes = embeddedState.notes.filter((n) => n.id !== id);
    embeddedState.quizzes = embeddedState.quizzes.filter((q) => q.noteId !== id);
    persistEmbeddedState();
    return existing;
  },

  async listQuizzes(filters?: { noteId?: string; subject?: string }): Promise<QuizRecord[]> {
    if (getStorageMode() === 'mongodb') {
      const query: Record<string, unknown> = {};
      if (filters?.noteId && mongoose.Types.ObjectId.isValid(filters.noteId)) {
        query.noteId = new mongoose.Types.ObjectId(filters.noteId);
      }
      if (filters?.subject && filters.subject !== 'All') {
        query.subject = filters.subject;
      }

      const docs = await QuizModel.find(query).sort({ createdAt: -1 }).lean();
      return docs.map((doc) => mapMongoQuizDoc(doc));
    }

    let items = [...embeddedState.quizzes];
    if (filters?.noteId) {
      items = items.filter((q) => q.noteId === filters.noteId);
    }
    if (filters?.subject && filters.subject !== 'All') {
      items = items.filter((q) => q.subject === filters.subject);
    }
    return items.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },

  async findQuizById(id: string): Promise<QuizRecord | null> {
    if (!mongoose.Types.ObjectId.isValid(id)) return null;
    if (getStorageMode() === 'mongodb') {
      const doc = await QuizModel.findById(id).lean();
      return doc ? mapMongoQuizDoc(doc) : null;
    }
    return embeddedState.quizzes.find((q) => q.id === id) || null;
  },

  async createQuiz(input: {
    quizType?: QuizType;
    noteId: string | null;
    noteTitle: string;
    subject: PythonTopic;
    difficulty: QuizDifficulty;
    questions: Array<{
      prompt: string;
      codeSnippet?: string;
      options: string[];
      correctIndex: number;
      explanation: string;
    }>;
    authorId: string | null;
  }): Promise<QuizRecord> {
    const questions = input.questions.map((q) => ({
      id: newId(),
      prompt: q.prompt.trim(),
      codeSnippet: (q.codeSnippet || '').trim(),
      options: q.options.map((o) => o.trim()),
      correctIndex: q.correctIndex,
      explanation: q.explanation.trim(),
    }));

    const quizType: QuizType = input.quizType || 'topic';

    if (getStorageMode() === 'mongodb') {
      const created = await QuizModel.create({
        quizType,
        noteId: input.noteId ? new mongoose.Types.ObjectId(input.noteId) : null,
        noteTitle: input.noteTitle,
        subject: input.subject,
        difficulty: input.difficulty,
        questions: questions.map((q) => ({
          _id: new mongoose.Types.ObjectId(q.id),
          prompt: q.prompt,
          codeSnippet: q.codeSnippet,
          options: q.options,
          correctIndex: q.correctIndex,
          explanation: q.explanation,
        })),
        attempts: [],
        authorId: input.authorId ? new mongoose.Types.ObjectId(input.authorId) : null,
      });
      const loaded = await this.findQuizById(String(created._id));
      if (!loaded) throw new Error('Failed to load created quiz');
      return loaded;
    }

    const now = new Date().toISOString();
    const record: QuizRecord = {
      id: newId(),
      quizType,
      noteId: input.noteId,
      noteTitle: input.noteTitle,
      subject: input.subject,
      difficulty: input.difficulty,
      questions,
      attempts: [],
      authorId: input.authorId,
      createdAt: now,
      updatedAt: now,
    };
    embeddedState.quizzes.unshift(record);
    persistEmbeddedState();
    return record;
  },

  async recordQuizAttempt(
    quizId: string,
    input: { answers: number[]; learnerName: string }
  ): Promise<{ quiz: QuizRecord; attempt: QuizAttemptRecord } | null> {
    const quiz = await this.findQuizById(quizId);
    if (!quiz) return null;

    const total = quiz.questions.length;
    let score = 0;
    for (let i = 0; i < total; i++) {
      if (input.answers[i] === quiz.questions[i].correctIndex) {
        score += 1;
      }
    }
    const percentage = total === 0 ? 0 : Math.round((score / total) * 100);
    const attemptId = newId();
    const now = new Date().toISOString();

    if (getStorageMode() === 'mongodb') {
      await QuizModel.findByIdAndUpdate(quizId, {
        $push: {
          attempts: {
            _id: new mongoose.Types.ObjectId(attemptId),
            score,
            total,
            percentage,
            answers: input.answers,
            learnerName: input.learnerName,
          },
        },
      });
      const updated = await this.findQuizById(quizId);
      if (!updated) return null;
      const attempt = updated.attempts.find((a) => a.id === attemptId) || {
        id: attemptId,
        score,
        total,
        percentage,
        answers: input.answers,
        learnerName: input.learnerName,
        completedAt: now,
      };
      return { quiz: updated, attempt };
    }

    const target = embeddedState.quizzes.find((q) => q.id === quizId);
    if (!target) return null;
    const attempt: QuizAttemptRecord = {
      id: attemptId,
      score,
      total,
      percentage,
      answers: input.answers,
      learnerName: input.learnerName,
      completedAt: now,
    };
    target.attempts.push(attempt);
    target.updatedAt = now;
    persistEmbeddedState();
    return { quiz: target, attempt };
  },

  async deleteQuiz(id: string): Promise<QuizRecord | null> {
    const existing = await this.findQuizById(id);
    if (!existing) return null;

    if (getStorageMode() === 'mongodb') {
      await QuizModel.findByIdAndDelete(id);
      return existing;
    }

    embeddedState.quizzes = embeddedState.quizzes.filter((q) => q.id !== id);
    persistEmbeddedState();
    return existing;
  },

  async getStudyAnalytics(): Promise<StudyAnalyticsSummary> {
    const [notes, quizzes] = await Promise.all([this.listNotes(), this.listQuizzes()]);

    const totalFlashcards = notes.reduce((acc, n) => acc + n.flashcards.length, 0);
    const masteredFlashcards = notes.reduce(
      (acc, n) => acc + n.flashcards.filter((f) => f.mastered).length,
      0
    );

    const allAttempts: StudyAnalyticsSummary['recentAttempts'] = [];
    for (const quiz of quizzes) {
      for (const att of quiz.attempts) {
        allAttempts.push({
          id: att.id,
          quizId: quiz.id,
          noteTitle: quiz.noteTitle,
          subject: quiz.subject,
          difficulty: quiz.difficulty,
          score: att.score,
          total: att.total,
          percentage: att.percentage,
          learnerName: att.learnerName,
          completedAt: att.completedAt,
        });
      }
    }

    allAttempts.sort((a, b) => b.completedAt.localeCompare(a.completedAt));

    const averageQuizScore =
      allAttempts.length === 0
        ? 0
        : Math.round(
            allAttempts.reduce((sum, a) => sum + a.percentage, 0) / allAttempts.length
          );

    const bySubject = PYTHON_TOPICS.map((subject) => {
      const subNotes = notes.filter((n) => n.subject === subject);
      const subQuizzes = quizzes.filter((q) => q.subject === subject);
      const subAttempts = allAttempts.filter((a) => a.subject === subject);
      const avgScore =
        subAttempts.length === 0
          ? null
          : Math.round(
              subAttempts.reduce((sum, a) => sum + a.percentage, 0) / subAttempts.length
            );
      const totalCards = subNotes.reduce((acc, n) => acc + n.flashcards.length, 0);
      const masteredCards = subNotes.reduce(
        (acc, n) => acc + n.flashcards.filter((f) => f.mastered).length,
        0
      );
      return {
        subject,
        notes: subNotes.length,
        quizzes: subQuizzes.length,
        avgScore,
        masteredCards,
        totalCards,
      };
    });

    return {
      totals: {
        totalNotes: notes.length,
        bookmarkedNotes: notes.filter((n) => n.bookmarked).length,
        totalFlashcards,
        masteredFlashcards,
        totalQuizzes: quizzes.length,
        totalAttempts: allAttempts.length,
        averageQuizScore,
      },
      bySubject,
      recentAttempts: allAttempts.slice(0, 12),
    };
  },
};
