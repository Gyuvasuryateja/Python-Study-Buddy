import mongoose, { Schema, type InferSchemaType } from 'mongoose';

export const PYTHON_TOPICS = [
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
] as const;

export type PythonTopic = (typeof PYTHON_TOPICS)[number];

const keyConceptSchema = new Schema(
  {
    term: { type: String, required: true, trim: true },
    definition: { type: String, required: true, trim: true },
    example: { type: String, default: '', trim: true },
    codeSnippet: { type: String, default: '', trim: true },
  },
  { _id: false }
);

const workedExampleSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    code: { type: String, required: true, trim: true },
    output: { type: String, default: '', trim: true },
    explanation: { type: String, required: true, trim: true },
  },
  { _id: false }
);

const exampleQuestionSchema = new Schema(
  {
    question: { type: String, required: true, trim: true },
    code: { type: String, default: '', trim: true },
    answer: { type: String, required: true, trim: true },
    explanation: { type: String, required: true, trim: true },
  },
  { _id: false }
);

const flashcardSchema = new Schema(
  {
    front: { type: String, required: true, trim: true },
    back: { type: String, required: true, trim: true },
    mastered: { type: Boolean, default: false },
  },
  { _id: true }
);

const tutorEntrySchema = new Schema(
  {
    question: { type: String, required: true, trim: true },
    answer: { type: String, required: true, trim: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

const studyNoteSchema = new Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      minlength: 3,
      maxlength: 180,
    },
    subject: {
      type: String,
      enum: PYTHON_TOPICS,
      default: '1. Programming Fundamentals',
    },
    curriculumTopic: {
      type: String,
      default: '',
      trim: true,
      maxlength: 140,
    },
    rawContent: {
      type: String,
      required: true,
      trim: true,
      minlength: 10,
      maxlength: 30000,
    },
    summary: {
      type: String,
      required: true,
      trim: true,
      maxlength: 6000,
    },
    codeExample: {
      type: String,
      default: '',
      trim: true,
      maxlength: 15000,
    },
    workedExamples: {
      type: [workedExampleSchema],
      default: [],
    },
    exampleQuestions: {
      type: [exampleQuestionSchema],
      default: [],
    },
    keyConcepts: {
      type: [keyConceptSchema],
      default: [],
    },
    takeaways: {
      type: [String],
      default: [],
    },
    flashcards: {
      type: [flashcardSchema],
      default: [],
    },
    tutorThread: {
      type: [tutorEntrySchema],
      default: [],
    },
    bookmarked: {
      type: Boolean,
      default: false,
    },
    aiGenerated: {
      type: Boolean,
      default: false,
    },
    authorId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    authorName: {
      type: String,
      default: 'StudyBuddy Python Library',
      trim: true,
    },
  },
  { timestamps: true }
);

studyNoteSchema.index({ subject: 1, updatedAt: -1 });
studyNoteSchema.index({ title: 'text', summary: 'text', rawContent: 'text' });

export type StudyNoteDoc = InferSchemaType<typeof studyNoteSchema> & {
  _id: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
};

export const StudyNoteModel =
  (mongoose.models.StudyNote as mongoose.Model<StudyNoteDoc>) ||
  mongoose.model<StudyNoteDoc>('StudyNote', studyNoteSchema);
