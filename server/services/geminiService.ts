import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import { AppError } from '../middleware/errorHandler.ts';
import type { QuizDifficulty } from '../models/Quiz.ts';
import type { PythonTopic } from '../models/StudyNote.ts';

const GEMINI_MODEL = 'gemini-4-hydrogen';
const MAX_GEMINI_ATTEMPTS = 3;

function getGeminiClient(): GoogleGenAI {
  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new AppError(
      503,
      'Gemini API key is not configured on the server. Set GEMINI_API_KEY in Settings > Secrets (or your local .env file).',
      'GEMINI_NOT_CONFIGURED'
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function getErrorStatus(err: unknown): number | undefined {
  if (typeof err === 'object' && err !== null && 'status' in err) {
    const raw = (err as { status?: unknown }).status;
    if (typeof raw === 'number' && Number.isFinite(raw)) {
      return raw;
    }
  }
  return undefined;
}

function extractReadableErrorMessage(err: unknown): string {
  const raw = err instanceof Error ? err.message : String(err);
  const trimmed = raw.trim();
  if (trimmed.startsWith('{')) {
    try {
      const parsed = JSON.parse(trimmed) as { error?: { message?: string }; message?: string };
      if (parsed?.error?.message) return parsed.error.message;
      if (parsed?.message) return parsed.message;
    } catch {
      // fall back to raw message
    }
  }
  return raw;
}

function isRetryableGeminiError(err: unknown): boolean {
  if (err instanceof AppError) {
    return err.code === 'GEMINI_EMPTY_RESPONSE' || err.code === 'GEMINI_PARSE_ERROR' || err.code === 'GEMINI_QUOTA_ERROR';
  }
  const status = getErrorStatus(err);
  if (status === 429 || (status !== undefined && status >= 500)) {
    return true;
  }
  const lower = extractReadableErrorMessage(err).toLowerCase();
  return (
    lower.includes('resource_exhausted') ||
    lower.includes('429') ||
    lower.includes('unavailable') ||
    lower.includes('internal') ||
    lower.includes('deadline') ||
    lower.includes('timeout') ||
    lower.includes('timed out') ||
    lower.includes('fetch failed') ||
    lower.includes('econnreset') ||
    lower.includes('etimedout') ||
    lower.includes('socket hang up') ||
    lower.includes('503') ||
    lower.includes('502') ||
    lower.includes('500') ||
    lower.includes('504')
  );
}

async function withGeminiRetry<T>(operation: () => Promise<T>): Promise<T> {
  let lastError: unknown;
  for (let attempt = 1; attempt <= MAX_GEMINI_ATTEMPTS; attempt++) {
    try {
      return await operation();
    } catch (err) {
      lastError = err;
      if (attempt >= MAX_GEMINI_ATTEMPTS || !isRetryableGeminiError(err)) {
        throw err;
      }
      const delayMs = 600 * Math.pow(2, attempt - 1);
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
  }
  throw lastError;
}

function parseGeminiJson<T>(rawText: string | undefined, emptyMessage: string): T {
  const trimmed = (rawText ?? '').trim();
  if (!trimmed) {
    throw new AppError(502, emptyMessage, 'GEMINI_EMPTY_RESPONSE');
  }

  let cleaned = trimmed;
  if (cleaned.startsWith('```')) {
    cleaned = cleaned.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();
  }

  try {
    return JSON.parse(cleaned) as T;
  } catch {
    const firstBrace = cleaned.indexOf('{');
    const firstBracket = cleaned.indexOf('[');
    const startIdx =
      firstBrace === -1
        ? firstBracket
        : firstBracket === -1
          ? firstBrace
          : Math.min(firstBrace, firstBracket);
    const lastIdx = Math.max(cleaned.lastIndexOf('}'), cleaned.lastIndexOf(']'));
    if (startIdx !== -1 && lastIdx > startIdx) {
      try {
        return JSON.parse(cleaned.slice(startIdx, lastIdx + 1)) as T;
      } catch {
        // fall through to parse error
      }
    }
    throw new AppError(
      502,
      'Gemini returned malformed structured JSON. Please try again.',
      'GEMINI_PARSE_ERROR'
    );
  }
}

function handleGeminiError(err: unknown): never {
  if (err instanceof AppError) {
    throw err;
  }
  const status = getErrorStatus(err);
  const message = extractReadableErrorMessage(err);
  const lower = message.toLowerCase();

  if (
    status === 401 ||
    status === 403 ||
    lower.includes('api_key_invalid') ||
    lower.includes('api key not valid') ||
    lower.includes('permission_denied') ||
    lower.includes('403')
  ) {
    throw new AppError(
      403,
      'Gemini API rejected the configured key. Please verify GEMINI_API_KEY in Settings > Secrets.',
      'GEMINI_AUTH_ERROR'
    );
  }
  if (status === 429 || lower.includes('resource_exhausted') || lower.includes('429')) {
    throw new AppError(
      429,
      'Gemini API rate limit or quota exceeded. Please wait a moment and try again.',
      'GEMINI_QUOTA_ERROR'
    );
  }
  if (status === 404 || lower.includes('not_found') || lower.includes('404')) {
    throw new AppError(
      502,
      'Configured Gemini model was unavailable. Please try again shortly.',
      'GEMINI_MODEL_ERROR'
    );
  }

  throw new AppError(502, `Gemini generation failed: ${message}`, 'GEMINI_UPSTREAM_ERROR');
}

export interface GeneratedQuizQuestion {
  prompt: string;
  codeSnippet: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface GeneratedNotePayload {
  title: string;
  summary: string;
  codeExample: string;
  workedExamples: Array<{
    title: string;
    code: string;
    output: string;
    explanation: string;
  }>;
  exampleQuestions: Array<{
    question: string;
    code: string;
    answer: string;
    explanation: string;
  }>;
  keyConcepts: Array<{
    term: string;
    definition: string;
    example: string;
    codeSnippet: string;
  }>;
  takeaways: string[];
  flashcards: Array<{ front: string; back: string }>;
  quizQuestions: GeneratedQuizQuestion[];
}

function normalizeFiveOptionQuestions(
  rawQuestions: GeneratedQuizQuestion[],
  limit: number
): GeneratedQuizQuestion[] {
  return rawQuestions.slice(0, limit).map((q) => {
    const options = Array.isArray(q.options) ? q.options.slice(0, 5).map((o) => String(o)) : [];
    const fallbacks = [
      'Raises TypeError at runtime',
      'Raises ValueError at runtime',
      'Returns None',
      'SyntaxError',
      'None of the above',
    ];
    let fbIdx = 0;
    while (options.length < 5) {
      options.push(fallbacks[fbIdx++] || `Option ${options.length + 1}`);
    }
    const safeIndex =
      Number.isInteger(q.correctIndex) && q.correctIndex >= 0 && q.correctIndex < 5
        ? q.correctIndex
        : 0;
    return {
      prompt: String(q.prompt || '').trim(),
      codeSnippet: String(q.codeSnippet || '').trim(),
      options,
      correctIndex: safeIndex,
      explanation: String(q.explanation || '').trim(),
    };
  });
}

export async function generateSmartNoteWithGemini(input: {
  titleHint?: string;
  subject: PythonTopic;
  curriculumTopic?: string;
  curriculumTopics?: string[];
  rawContent: string;
}): Promise<GeneratedNotePayload> {
  const ai = getGeminiClient();

  try {
    const allowedScope = input.curriculumTopic
      ? `Target Curriculum Topic: ${input.curriculumTopic}`
      : input.curriculumTopics && input.curriculumTopics.length > 0
        ? `Allowed Module Curriculum Topics:\n- ${input.curriculumTopics.join('\n- ')}`
        : '';

    const prompt = [
      `Python Module: ${input.subject}`,
      allowedScope,
      input.titleHint ? `Requested Title: ${input.titleHint}` : '',
      'Student Input / Python Topic or Code Notes:',
      input.rawContent,
    ]
      .filter(Boolean)
      .join('\n\n');

    return await withGeminiRetry(async () => {
      const response = await ai.models.generateContent({
        model: GEMINI_MODEL,
        contents: prompt,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          systemInstruction:
            'You are an expert Python instructor and textbook author. Transform the user input into deeply informative, idiomatic Python 3.11+ study notes AND an immediate programming practice quiz. Provide: (1) a clear title, (2) a rich multi-paragraph explanation in summary (3-4 thorough paragraphs covering mental model, internals, syntax, and practical trade-offs), (3) a thorough runnable primary Python codeExample, (4) 3-4 workedExamples (each with title, runnable code, expected stdout output, and step-by-step explanation), (5) 3-4 exampleQuestions (each with a realistic programming/output/debugging question, Python code, concise answer, and step-by-step explanation), (6) 5-6 keyConcepts each with term, thorough definition, real-world example, and Python codeSnippet, (7) 5-6 high-yield takeaways and common pitfalls, (8) AT LEAST 10 (10 to 12) Python code-debugging flashcards where EVERY card front asks the learner to find the error in a concrete buggy Python snippet wrapped in ```python ... ``` fences (e.g. "Find the error in this Python code:\\n\\n```python\\n...\\n```"), and EVERY card back states the exact exception/bug cause and provides the corrected ```python ... ``` code, and (9) AT LEAST 5 (5 to 6) programming-based objective quizQuestions strictly scoped to the specified Python curriculum topic(s), each with codeSnippet, EXACTLY 5 distinct options (A-E), correctIndex (0-4), and explanation.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              summary: { type: Type.STRING },
              codeExample: { type: Type.STRING },
              workedExamples: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    code: { type: Type.STRING },
                    output: { type: Type.STRING },
                    explanation: { type: Type.STRING },
                  },
                  required: ['title', 'code', 'output', 'explanation'],
                },
              },
              exampleQuestions: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    question: { type: Type.STRING },
                    code: { type: Type.STRING },
                    answer: { type: Type.STRING },
                    explanation: { type: Type.STRING },
                  },
                  required: ['question', 'code', 'answer', 'explanation'],
                },
              },
              keyConcepts: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    term: { type: Type.STRING },
                    definition: { type: Type.STRING },
                    example: { type: Type.STRING },
                    codeSnippet: { type: Type.STRING },
                  },
                  required: ['term', 'definition', 'example', 'codeSnippet'],
                },
              },
              takeaways: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              flashcards: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    front: { type: Type.STRING },
                    back: { type: Type.STRING },
                  },
                  required: ['front', 'back'],
                },
              },
              quizQuestions: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    prompt: { type: Type.STRING },
                    codeSnippet: { type: Type.STRING },
                    options: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING },
                    },
                    correctIndex: { type: Type.INTEGER },
                    explanation: { type: Type.STRING },
                  },
                  required: ['prompt', 'codeSnippet', 'options', 'correctIndex', 'explanation'],
                },
              },
            },
            required: [
              'title',
              'summary',
              'codeExample',
              'workedExamples',
              'exampleQuestions',
              'keyConcepts',
              'takeaways',
              'flashcards',
              'quizQuestions',
            ],
          },
        },
      });

      const parsed = parseGeminiJson<GeneratedNotePayload>(
        response.text,
        'Gemini returned an empty response.'
      );
      if (!parsed.title || !parsed.summary || !Array.isArray(parsed.keyConcepts)) {
        throw new AppError(502, 'Gemini returned malformed study note JSON.', 'GEMINI_PARSE_ERROR');
      }

      return {
        ...parsed,
        codeExample: String(parsed.codeExample || ''),
        workedExamples: Array.isArray(parsed.workedExamples) ? parsed.workedExamples : [],
        exampleQuestions: Array.isArray(parsed.exampleQuestions) ? parsed.exampleQuestions : [],
        takeaways: Array.isArray(parsed.takeaways) ? parsed.takeaways : [],
        flashcards: Array.isArray(parsed.flashcards) ? parsed.flashcards : [],
        quizQuestions: Array.isArray(parsed.quizQuestions)
          ? normalizeFiveOptionQuestions(
              parsed.quizQuestions,
              Math.max(5, parsed.quizQuestions.length)
            )
          : [],
      };
    });
  } catch (err) {
    handleGeminiError(err);
  }
}

export async function generateQuizWithGemini(input: {
  title: string;
  subject: PythonTopic;
  curriculumTopic?: string;
  curriculumTopics?: string[];
  summary: string;
  codeExample: string;
  keyConcepts: Array<{ term: string; definition: string }>;
  rawContent: string;
  difficulty: QuizDifficulty;
  questionCount: number;
}): Promise<GeneratedQuizQuestion[]> {
  const ai = getGeminiClient();
  const targetCount = Math.max(5, input.questionCount);

  try {
    const conceptsText = input.keyConcepts
      .map((c) => `- ${c.term}: ${c.definition}`)
      .join('\n');

    const syllabusScope =
      input.curriculumTopics && input.curriculumTopics.length > 0
        ? `Official Syllabus Topics for ${input.subject}:\n- ${input.curriculumTopics.join('\n- ')}`
        : '';

    const prompt = [
      `Create at least ${targetCount} (exactly ${targetCount}) programming-based Python objective questions at "${input.difficulty}" difficulty.`,
      `Note Title: ${input.title}`,
      `Module: ${input.subject}`,
      input.curriculumTopic ? `Curriculum Topic Focus: ${input.curriculumTopic}` : '',
      syllabusScope,
      `Summary: ${input.summary}`,
      input.codeExample ? `Reference Python Code:\n${input.codeExample}` : '',
      conceptsText ? `Key Concepts:\n${conceptsText}` : '',
      `Source Notes:\n${input.rawContent.slice(0, 4000)}`,
    ]
      .filter(Boolean)
      .join('\n\n');

    return await withGeminiRetry(async () => {
      const response = await ai.models.generateContent({
        model: GEMINI_MODEL,
        contents: prompt,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          systemInstruction:
            'You are a senior Python educator creating strictly programming-based objective assessments. Ask questions ONLY about the specified Python DSA curriculum topics from the learner’s 19-module Python DSA Learning Path (do not ask off-syllabus or unrelated trivia). Every question must test practical Python programming knowledge (output prediction, code debugging, runtime behavior, API usage, or algorithmic complexity), include a Python codeSnippet (if relevant, or empty string), provide EXACTLY 5 distinct options (A through E), a zero-based correctIndex (0 to 4), and a clear explanation. Always return at least the requested number of questions (minimum 5).',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                prompt: { type: Type.STRING },
                codeSnippet: { type: Type.STRING },
                options: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
                correctIndex: { type: Type.INTEGER },
                explanation: { type: Type.STRING },
              },
              required: ['prompt', 'codeSnippet', 'options', 'correctIndex', 'explanation'],
            },
          },
        },
      });

      const parsed = parseGeminiJson<GeneratedQuizQuestion[]>(
        response.text,
        'Gemini returned an empty quiz response.'
      );
      if (!Array.isArray(parsed) || parsed.length < 5) {
        throw new AppError(
          502,
          'Gemini returned fewer than 5 valid quiz questions. Please try again.',
          'GEMINI_PARSE_ERROR'
        );
      }

      return normalizeFiveOptionQuestions(parsed, targetCount);
    });
  } catch (err) {
    handleGeminiError(err);
  }
}

export async function generateModuleAssessmentWithGemini(input: {
  subject: PythonTopic;
  moduleTitle: string;
  topics: string[];
  difficulty: QuizDifficulty;
  questionCount: number;
  notesContext?: string;
}): Promise<GeneratedQuizQuestion[]> {
  const ai = getGeminiClient();
  const targetCount = Math.max(5, input.questionCount);

  try {
    const prompt = [
      `Create a Python Programming Assessment with exactly ${targetCount} objective questions (minimum 5) at "${input.difficulty}" difficulty.`,
      `Module: ${input.subject} (${input.moduleTitle})`,
      `Approved Python Curriculum Topics to Assess (stay strictly within these topics):\n- ${input.topics.join('\n- ')}`,
      input.notesContext ? `Learner Notes Summary in this Module:\n${input.notesContext}` : '',
    ]
      .filter(Boolean)
      .join('\n\n');

    return await withGeminiRetry(async () => {
      const response = await ai.models.generateContent({
        model: GEMINI_MODEL,
        contents: prompt,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          systemInstruction:
            'You are a lead Python curriculum examiner building a programming mastery quiz. Write realistic, code-grounded Python 3 objective questions ONLY covering the approved Python curriculum topics listed in the prompt. Every question must include a Python codeSnippet demonstrating the scenario (or empty string if purely syntactic), EXACTLY 5 distinct answer options (0 to 4), a zero-based correctIndex (0 to 4), and a thorough explanation. Always return at least 5 questions matching the requested count.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                prompt: { type: Type.STRING },
                codeSnippet: { type: Type.STRING },
                options: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
                correctIndex: { type: Type.INTEGER },
                explanation: { type: Type.STRING },
              },
              required: ['prompt', 'codeSnippet', 'options', 'correctIndex', 'explanation'],
            },
          },
        },
      });

      const parsed = parseGeminiJson<GeneratedQuizQuestion[]>(
        response.text,
        'Gemini returned an empty module assessment response.'
      );
      if (!Array.isArray(parsed) || parsed.length < 5) {
        throw new AppError(
          502,
          'Gemini returned fewer than 5 valid module assessment questions. Please try again.',
          'GEMINI_PARSE_ERROR'
        );
      }

      return normalizeFiveOptionQuestions(parsed, targetCount);
    });
  } catch (err) {
    handleGeminiError(err);
  }
}

export async function askNoteTutorWithGemini(input: {
  title: string;
  subject: PythonTopic;
  summary: string;
  codeExample: string;
  rawContent: string;
  question: string;
}): Promise<string> {
  const ai = getGeminiClient();

  try {
    const prompt = [
      `Python Study Note: ${input.title} (${input.subject})`,
      `Summary: ${input.summary}`,
      input.codeExample ? `Code Example:\n${input.codeExample}` : '',
      `Reference Material:\n${input.rawContent.slice(0, 4000)}`,
      `Student Question: ${input.question}`,
    ]
      .filter(Boolean)
      .join('\n\n');

    return await withGeminiRetry(async () => {
      const response = await ai.models.generateContent({
        model: GEMINI_MODEL,
        contents: prompt,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          systemInstruction:
            'You are an experienced Python mentor. Answer the student question clearly and accurately in Python 3, grounding your explanation in the provided study note and including a short, idiomatic Python code example when helpful.',
        },
      });

      const answer = (response.text ?? '').trim();
      if (!answer) {
        throw new AppError(502, 'Gemini returned an empty tutor response.', 'GEMINI_EMPTY_RESPONSE');
      }
      return answer;
    });
  } catch (err) {
    handleGeminiError(err);
  }
}

export interface GeneratedConceptOfTheDayPayload {
  conceptTitle: string;
  conceptSummary: string;
  prompt: string;
  codeSnippet: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  solutionCode: string;
  solutionOutput: string;
  keyTakeaway: string;
}

export async function generateConceptOfTheDayWithGemini(input: {
  date: string;
  subject: PythonTopic;
  topic: string;
  referenceSummary?: string;
  referenceCode?: string;
}): Promise<GeneratedConceptOfTheDayPayload> {
  const ai = getGeminiClient();

  try {
    const prompt = [
      `Daily Challenge Date: ${input.date}`,
      `Python Module: ${input.subject}`,
      `Target Single Topic: ${input.topic}`,
      input.referenceSummary ? `Reference Context:\n${input.referenceSummary}` : '',
      input.referenceCode ? `Reference Code Snippet:\n${input.referenceCode}` : '',
      'Create ONE focused "Concept of the Day" Python programming challenge strictly on this single topic, with 5 options (A-E) AND a complete runnable solution + explanation.',
    ]
      .filter(Boolean)
      .join('\n\n');

    return await withGeminiRetry(async () => {
      const response = await ai.models.generateContent({
        model: GEMINI_MODEL,
        contents: prompt,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          systemInstruction:
            'You are a senior Python educator designing the daily "Concept of the Day" programming challenge. Focus strictly on the single specified Python topic. Return JSON containing: (1) conceptTitle, (2) conceptSummary (2 concise sentences explaining the core mental model), (3) prompt (a programming/output/debugging question), (4) codeSnippet (clean Python code for the question), (5) options (EXACTLY 5 distinct choices A-E), (6) correctIndex (0-4), (7) explanation (step-by-step why the right option works and why distractors fail), (8) solutionCode (complete runnable Python 3.11+ solution snippet), (9) solutionOutput (exact stdout produced by solutionCode), and (10) keyTakeaway (one memorable best practice).',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              conceptTitle: { type: Type.STRING },
              conceptSummary: { type: Type.STRING },
              prompt: { type: Type.STRING },
              codeSnippet: { type: Type.STRING },
              options: { type: Type.ARRAY, items: { type: Type.STRING } },
              correctIndex: { type: Type.INTEGER },
              explanation: { type: Type.STRING },
              solutionCode: { type: Type.STRING },
              solutionOutput: { type: Type.STRING },
              keyTakeaway: { type: Type.STRING },
            },
            required: [
              'conceptTitle',
              'conceptSummary',
              'prompt',
              'codeSnippet',
              'options',
              'correctIndex',
              'explanation',
              'solutionCode',
              'solutionOutput',
              'keyTakeaway',
            ],
          },
        },
      });

      const parsed = parseGeminiJson<GeneratedConceptOfTheDayPayload>(
        response.text,
        'Gemini returned an empty Concept of the Day.'
      );
      const normalized = normalizeFiveOptionQuestions(
        [
          {
            prompt: parsed.prompt,
            codeSnippet: parsed.codeSnippet,
            options: parsed.options,
            correctIndex: parsed.correctIndex,
            explanation: parsed.explanation,
          },
        ],
        1
      )[0];

      return {
        conceptTitle: String(parsed.conceptTitle || input.topic).trim(),
        conceptSummary: String(parsed.conceptSummary || '').trim(),
        prompt: normalized.prompt,
        codeSnippet: normalized.codeSnippet,
        options: normalized.options,
        correctIndex: normalized.correctIndex,
        explanation: normalized.explanation,
        solutionCode: String(parsed.solutionCode || normalized.codeSnippet).trim(),
        solutionOutput: String(parsed.solutionOutput || '').trim(),
        keyTakeaway: String(parsed.keyTakeaway || '').trim(),
      };
    });
  } catch (err) {
    handleGeminiError(err);
  }
}
