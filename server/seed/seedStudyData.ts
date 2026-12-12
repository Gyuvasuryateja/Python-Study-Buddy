import { studyStore } from '../repositories/studyStore.ts';
import { DSA_SEED_MODULES_1_5 } from './modules/dsaSeed1_5.ts';
import { DSA_SEED_MODULES_6_10 } from './modules/dsaSeed6_10.ts';
import { DSA_SEED_MODULES_11_15 } from './modules/dsaSeed11_15.ts';
import { DSA_SEED_MODULES_16_19 } from './modules/dsaSeed16_19.ts';
import type { ModuleSeedSpec } from './modules/dsaSeedTypes.ts';

const ALL_DSA_SEED_MODULES: ModuleSeedSpec[] = [
  ...DSA_SEED_MODULES_1_5,
  ...DSA_SEED_MODULES_6_10,
  ...DSA_SEED_MODULES_11_15,
  ...DSA_SEED_MODULES_16_19,
];

export async function seedStudyWorkspace(): Promise<void> {
  // Automatically clean up any records from the removed 10-module curriculum while keeping user accounts
  await studyStore.purgeLegacyCurriculumData();

  const existingNotes = await studyStore.countNotes();
  if (existingNotes > 0) {
    return;
  }

  for (const mod of ALL_DSA_SEED_MODULES) {
    const note = await studyStore.createNote({
      title: mod.title,
      subject: mod.subject,
      curriculumTopic: mod.curriculumTopic,
      bookmarked: false,
      aiGenerated: false,
      authorId: null,
      authorName: 'Python DSA Curriculum',
      rawContent: mod.rawContent,
      summary: mod.summary,
      codeExample: mod.codeExample,
      workedExamples: mod.workedExamples,
      exampleQuestions: mod.exampleQuestions,
      keyConcepts: mod.keyConcepts,
      takeaways: mod.takeaways,
      flashcards: mod.flashcards,
    });

    await studyStore.createQuiz({
      quizType: 'topic',
      noteId: note.id,
      noteTitle: note.title,
      subject: note.subject,
      difficulty: mod.quizDifficulty ?? 'Intermediate',
      authorId: null,
      questions: mod.quizQuestions,
    });
  }
}
