import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import { roundIeltsBand } from './src/utils/ieltsScoring';
import {
  validateEvaluationPayload,
  type EvaluateWritingPayload,
} from './src/utils/writingUtils';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const WRITING_EVALUATION_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    overallBand: {
      type: Type.NUMBER,
      description: 'Overall IELTS Writing task band score from 0.0 to 9.0 in 0.5 increments.',
    },
    examinerSummary: {
      type: Type.STRING,
      description: 'Concise 2-3 sentence official IELTS Examiner summary of performance.',
    },
    criteria: {
      type: Type.OBJECT,
      properties: {
        taskAchievement: {
          type: Type.OBJECT,
          properties: {
            band: { type: Type.NUMBER },
            strengths: { type: Type.STRING },
            improvements: { type: Type.STRING },
          },
          required: ['band', 'strengths', 'improvements'],
        },
        coherenceCohesion: {
          type: Type.OBJECT,
          properties: {
            band: { type: Type.NUMBER },
            strengths: { type: Type.STRING },
            improvements: { type: Type.STRING },
          },
          required: ['band', 'strengths', 'improvements'],
        },
        lexicalResource: {
          type: Type.OBJECT,
          properties: {
            band: { type: Type.NUMBER },
            strengths: { type: Type.STRING },
            improvements: { type: Type.STRING },
          },
          required: ['band', 'strengths', 'improvements'],
        },
        grammaticalRange: {
          type: Type.OBJECT,
          properties: {
            band: { type: Type.NUMBER },
            strengths: { type: Type.STRING },
            improvements: { type: Type.STRING },
          },
          required: ['band', 'strengths', 'improvements'],
        },
      },
      required: [
        'taskAchievement',
        'coherenceCohesion',
        'lexicalResource',
        'grammaticalRange',
      ],
    },
    corrections: {
      type: Type.ARRAY,
      description: 'Up to 6 specific sentence or phrase corrections from the candidate text.',
      items: {
        type: Type.OBJECT,
        properties: {
          original: { type: Type.STRING },
          corrected: { type: Type.STRING },
          category: {
            type: Type.STRING,
            description: 'One of: Grammar, Lexical, Coherence, Task',
          },
          explanation: { type: Type.STRING },
        },
        required: ['original', 'corrected', 'category', 'explanation'],
      },
    },
    modelAnswerBand85: {
      type: Type.STRING,
      description:
        'A complete, authentic Band 8.5+ academic rewritten model response directly answering the prompt.',
    },
  },
  required: [
    'overallBand',
    'examinerSummary',
    'criteria',
    'corrections',
    'modelAnswerBand85',
  ],
};

function clampBand(val: unknown): number {
  const num = typeof val === 'number' && Number.isFinite(val) ? val : 6.0;
  return roundIeltsBand(Math.min(9, Math.max(0, num)));
}

function normalizeCategory(
  val: unknown,
): 'Grammar' | 'Lexical' | 'Coherence' | 'Task' {
  if (
    val === 'Grammar' ||
    val === 'Lexical' ||
    val === 'Coherence' ||
    val === 'Task'
  ) {
    return val;
  }
  return 'Grammar';
}

async function generateWithRetry<T>(
  fn: () => Promise<T>,
  maxRetries = 2,
): Promise<T> {
  let attempt = 0;
  let lastError: unknown;
  while (attempt <= maxRetries) {
    try {
      return await fn();
    } catch (err) {
      lastError = err;
      const status =
        typeof err === 'object' && err !== null && 'status' in err
          ? Number((err as { status?: number }).status)
          : 0;
      const retryable = status === 429 || status === 503 || status === 500;
      if (!retryable || attempt === maxRetries) {
        throw err;
      }
      const delayMs = 600 * Math.pow(2, attempt);
      await new Promise((resolve) => setTimeout(resolve, delayMs));
      attempt += 1;
    }
  }
  throw lastError;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '100kb' }));

  app.post('/api/writing/evaluate', async (req, res) => {
    const body = (req.body ?? {}) as Partial<EvaluateWritingPayload>;
    const validation = validateEvaluationPayload(body);

    if (!validation.valid) {
      res.status(400).json({ error: validation.error });
      return;
    }

    const apiKey = process.env.GEMINI_API_KEY?.trim();
    if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
      res.status(503).json({
        error:
          'Gemini API key is not configured on the server. Please add your GEMINI_API_KEY in Settings > Secrets to enable AI Examiner Feedback.',
      });
      return;
    }

    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });

    const isTask1 = body.taskId === 'task1';
    const taskLabel = isTask1
      ? 'IELTS Academic Writing Task 1 (minimum 150 words)'
      : 'IELTS Academic Writing Task 2 (minimum 250 words)';
    const firstCriterionLabel = isTask1 ? 'Task Achievement' : 'Task Response';

    const userPrompt = [
      `Task: ${taskLabel}`,
      `Prompt Title: ${body.promptTitle ?? 'Academic Writing Task'}`,
      `Official Prompt: ${body.promptBody}`,
      body.visualDataSummary
        ? `Reference Visual Data (must verify factual accuracy against this): ${body.visualDataSummary}`
        : null,
      `Candidate Word Count: ${validation.wordCount} words (Required minimum: ${body.minWords ?? (isTask1 ? 150 : 250)} words)`,
      '',
      '--- CANDIDATE RESPONSE ---',
      body.essayText,
      '--- END CANDIDATE RESPONSE ---',
    ]
      .filter(Boolean)
      .join('\n');

    try {
      const response = await generateWithRetry(() =>
        ai.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents: userPrompt,
          config: {
            systemInstruction: `You are a certified senior IELTS Academic Writing Examiner.
Evaluate the candidate's response strictly and objectively using the official IELTS public band descriptors across:
1. ${firstCriterionLabel} (key: taskAchievement)
2. Coherence and Cohesion (key: coherenceCohesion)
3. Lexical Resource (key: lexicalResource)
4. Grammatical Range and Accuracy (key: grammaticalRange)

Rules:
- Penalize under-length responses fairly under ${firstCriterionLabel} if below the minimum word count (${isTask1 ? 150 : 250} words).
- Quote 2 to 4 concise excerpts from the candidate's essay in 'corrections' with crisp Band 8.5+ rewrites and brief 1-sentence explanations.
- Keep each criterion's 'strengths' and 'improvements' to 1–2 crisp sentences.
- Write a complete, well-paragraphed Band 8.5+ model answer in 'modelAnswerBand85' (${isTask1 ? '160–190 words' : '260–290 words'}) separated cleanly by blank lines between paragraphs.
- Keep all output 100% formal academic English.`,
            responseMimeType: 'application/json',
            responseSchema: WRITING_EVALUATION_SCHEMA,
            thinkingConfig: {
              thinkingLevel: ThinkingLevel.LOW,
            },
          },
        }),
      );

      const rawJson = (response.text ?? '')
        .trim()
        .replace(/^```(?:json)?\s*/i, '')
        .replace(/\s*```$/i, '')
        .trim();
      if (!rawJson) {
        res.status(502).json({
          error:
            'The AI examiner returned an empty evaluation. Please try again.',
        });
        return;
      }

      const parsed = JSON.parse(rawJson);
      const criteria = {
        taskAchievement: {
          band: clampBand(parsed?.criteria?.taskAchievement?.band),
          strengths: String(parsed?.criteria?.taskAchievement?.strengths ?? ''),
          improvements: String(
            parsed?.criteria?.taskAchievement?.improvements ?? '',
          ),
        },
        coherenceCohesion: {
          band: clampBand(parsed?.criteria?.coherenceCohesion?.band),
          strengths: String(
            parsed?.criteria?.coherenceCohesion?.strengths ?? '',
          ),
          improvements: String(
            parsed?.criteria?.coherenceCohesion?.improvements ?? '',
          ),
        },
        lexicalResource: {
          band: clampBand(parsed?.criteria?.lexicalResource?.band),
          strengths: String(parsed?.criteria?.lexicalResource?.strengths ?? ''),
          improvements: String(
            parsed?.criteria?.lexicalResource?.improvements ?? '',
          ),
        },
        grammaticalRange: {
          band: clampBand(parsed?.criteria?.grammaticalRange?.band),
          strengths: String(
            parsed?.criteria?.grammaticalRange?.strengths ?? '',
          ),
          improvements: String(
            parsed?.criteria?.grammaticalRange?.improvements ?? '',
          ),
        },
      };

      const computedOverall = roundIeltsBand(
        (criteria.taskAchievement.band +
          criteria.coherenceCohesion.band +
          criteria.lexicalResource.band +
          criteria.grammaticalRange.band) /
          4,
      );

      const corrections = Array.isArray(parsed?.corrections)
        ? parsed.corrections.slice(0, 6).map((item: Record<string, unknown>) => ({
            original: String(item?.original ?? ''),
            corrected: String(item?.corrected ?? ''),
            category: normalizeCategory(item?.category),
            explanation: String(item?.explanation ?? ''),
          }))
        : [];

      res.json({
        overallBand: computedOverall,
        examinerSummary: String(parsed?.examinerSummary ?? ''),
        criteria,
        corrections,
        modelAnswerBand85: String(parsed?.modelAnswerBand85 ?? ''),
        evaluatedAtIso: new Date().toISOString(),
        wordCountAtEvaluation: validation.wordCount,
        promptId: body.promptId ?? '',
      });
    } catch (err: unknown) {
      const status =
        typeof err === 'object' && err !== null && 'status' in err
          ? Number((err as { status?: number }).status)
          : 500;
      const errMessage =
        err instanceof Error ? err.message : 'Unknown examiner error';

      if (
        status === 400 ||
        status === 403 ||
        errMessage.includes('API_KEY_INVALID') ||
        errMessage.includes('PERMISSION_DENIED')
      ) {
        res.status(status === 403 ? 403 : 400).json({
          error:
            'Gemini API authentication failed. Please verify your GEMINI_API_KEY in Settings > Secrets.',
        });
        return;
      }
      if (status === 429 || errMessage.includes('RESOURCE_EXHAUSTED')) {
        res.status(429).json({
          error:
            'Gemini API rate limit or quota reached. Please wait a moment and try again, or check your quota in Settings > Secrets.',
        });
        return;
      }

      res.status(502).json({
        error:
          'Unable to complete AI Examiner evaluation right now. Please try again in a moment.',
      });
    }
  });

  if (process.env.NODE_ENV === 'production') {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);

    app.use('*', async (req, res, next) => {
      try {
        const indexHtmlPath = path.resolve(__dirname, 'index.html');
        let html = fs.readFileSync(indexHtmlPath, 'utf-8');
        html = await vite.transformIndexHtml(req.originalUrl, html);
        res.status(200).set({ 'Content-Type': 'text/html' }).end(html);
      } catch (e) {
        next(e);
      }
    });
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`Meridian IELTS server listening on http://0.0.0.0:${port}`);
  });
}

startServer();
