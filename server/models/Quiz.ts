import mongoose, { Schema, type InferSchemaType } from 'mongoose';
import { PYTHON_TOPICS } from './StudyNote.ts';

export const QUIZ_DIFFICULTIES = ['Foundations', 'Intermediate', 'Exam Ready'] as const;
export type QuizDifficulty = (typeof QUIZ_DIFFICULTIES)[number];

export const QUIZ_TYPES = ['topic', 'module-assessment'] as const;
export type QuizType = (typeof QUIZ_TYPES)[number];

const quizQuestionSchema = new Schema(
  {
    prompt: { type: String, required: true, trim: true },
    codeSnippet: { type: String, default: '', trim: true },
    options: { type: [String], required: true },
    correctIndex: { type: Number, required: true, min: 0, max: 4 },
    explanation: { type: String, required: true, trim: true },
  },
  { _id: true }
);

const quizAttemptSchema = new Schema(
  {
    score: { type: Number, required: true, min: 0 },
    total: { type: Number, required: true, min: 1 },
    percentage: { type: Number, required: true, min: 0, max: 100 },
    answers: { type: [Number], required: true },
    learnerName: { type: String, required: true, trim: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

const quizSchema = new Schema(
  {
    quizType: {
      type: String,
      enum: QUIZ_TYPES,
      default: 'topic',
    },
    noteId: {
      type: Schema.Types.ObjectId,
      ref: 'StudyNote',
      default: null,
    },
    noteTitle: {
      type: String,
      required: true,
      trim: true,
    },
    subject: {
      type: String,
      enum: PYTHON_TOPICS,
      default: '1. Programming Fundamentals',
    },
    difficulty: {
      type: String,
      enum: QUIZ_DIFFICULTIES,
      default: 'Intermediate',
    },
    questions: {
      type: [quizQuestionSchema],
      default: [],
    },
    attempts: {
      type: [quizAttemptSchema],
      default: [],
    },
    authorId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
  },
  { timestamps: true }
);

quizSchema.index({ noteId: 1, createdAt: -1 });
quizSchema.index({ subject: 1, quizType: 1, createdAt: -1 });

export type QuizDoc = InferSchemaType<typeof quizSchema> & {
  _id: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
};

export const QuizModel =
  (mongoose.models.Quiz as mongoose.Model<QuizDoc>) ||
  mongoose.model<QuizDoc>('Quiz', quizSchema);
