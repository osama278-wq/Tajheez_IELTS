import type {
  AnnotatedTranscriptToken,
  SpeakingAnalysisResult,
  SpeakingRubricBands,
} from '../types/speaking';
import { roundIeltsBand } from './ieltsScoring';

export const PART2_PREP_SECONDS = 60; // Strict 1-minute preparation
export const PART2_SPEAK_SECONDS = 120; // Strict 2-minute long turn

/**
 * Curated C1/C2 IELTS academic & sophisticated spoken vocabulary lexicon.
 * Maps canonical base stems to CEFR band level.
 */
export const C1_C2_LEXICON: Record<string, 'C1' | 'C2'> = {
  // C2 Sophisticated Academic & Abstract Lexis
  ubiquitous: 'C2',
  unprecedented: 'C2',
  paradigm: 'C2',
  catalyst: 'C2',
  ameliorate: 'C2',
  exacerbate: 'C2',
  discrepancy: 'C2',
  equilibrium: 'C2',
  proliferate: 'C2',
  proliferating: 'C2',
  proliferation: 'C2',
  conducive: 'C2',
  mitigate: 'C2',
  mitigating: 'C2',
  mitigation: 'C2',
  alleviate: 'C2',
  alleviating: 'C2',
  nuanced: 'C2',
  pragmatic: 'C2',
  imperative: 'C2',
  trajectory: 'C2',
  multifaceted: 'C2',
  juxtaposition: 'C2',
  ephemeral: 'C2',
  quintessential: 'C2',
  intrinsic: 'C2',
  intrinsically: 'C2',
  synergy: 'C2',
  dichotomy: 'C2',
  corroborate: 'C2',
  conundrum: 'C2',
  ramification: 'C2',
  ramifications: 'C2',
  detrimental: 'C2',
  indispensable: 'C2',
  paramount: 'C2',
  repercussion: 'C2',
  repercussions: 'C2',
  inextricably: 'C2',
  revitalize: 'C2',
  revitalise: 'C2',
  revitalization: 'C2',
  revitalisation: 'C2',
  gentrification: 'C2',
  interdisciplinary: 'C2',
  epistemological: 'C2',
  meticulous: 'C2',
  meticulously: 'C2',
  ambivalent: 'C2',
  cohesive: 'C2',
  cohesion: 'C2',
  consequently: 'C2',
  nevertheless: 'C2',
  nonetheless: 'C2',
  conversely: 'C2',
  predominantly: 'C2',
  inherently: 'C2',
  tangible: 'C2',
  intangible: 'C2',
  resilient: 'C2',
  resilience: 'C2',
  autonomous: 'C2',
  autonomy: 'C2',
  cognitive: 'C2',
  empirical: 'C2',
  scrutinize: 'C2',
  scrutinise: 'C2',
  disseminate: 'C2',
  dissemination: 'C2',

  // C1 High-Value IELTS Academic Vocabulary
  sustainable: 'C1',
  sustainability: 'C1',
  infrastructure: 'C1',
  architecture: 'C1',
  architectural: 'C1',
  aesthetic: 'C1',
  aesthetics: 'C1',
  aesthetically: 'C1',
  pedestrian: 'C1',
  pedestrians: 'C1',
  municipal: 'C1',
  metropolitan: 'C1',
  residential: 'C1',
  demographic: 'C1',
  demographics: 'C1',
  urbanization: 'C1',
  urbanisation: 'C1',
  preserve: 'C1',
  preserving: 'C1',
  preservation: 'C1',
  heritage: 'C1',
  landmark: 'C1',
  landmarks: 'C1',
  accessible: 'C1',
  accessibility: 'C1',
  allocate: 'C1',
  allocating: 'C1',
  allocation: 'C1',
  prioritize: 'C1',
  prioritise: 'C1',
  prioritizing: 'C1',
  prioritising: 'C1',
  comprehensive: 'C1',
  facilitate: 'C1',
  facilitating: 'C1',
  deteriorate: 'C1',
  deteriorating: 'C1',
  substantial: 'C1',
  substantially: 'C1',
  fundamental: 'C1',
  fundamentally: 'C1',
  innovative: 'C1',
  innovation: 'C1',
  perspective: 'C1',
  perspectives: 'C1',
  phenomenon: 'C1',
  phenomena: 'C1',
  coherent: 'C1',
  coherently: 'C1',
  integrate: 'C1',
  integrated: 'C1',
  integration: 'C1',
  implement: 'C1',
  implementing: 'C1',
  implementation: 'C1',
  significant: 'C1',
  significantly: 'C1',
  transform: 'C1',
  transformative: 'C1',
  transformation: 'C1',
  contemporary: 'C1',
  conventional: 'C1',
  methodology: 'C1',
  curriculum: 'C1',
  competence: 'C1',
  proficiency: 'C1',
  credible: 'C1',
  credibility: 'C1',
  scholarly: 'C1',
  misinformation: 'C1',
  automation: 'C1',
  interpersonal: 'C1',
  adaptability: 'C1',
  structured: 'C1',
  supervision: 'C1',
  demonstrable: 'C1',
  incentive: 'C1',
  incentives: 'C1',
  regulation: 'C1',
  regulations: 'C1',
  wellbeing: 'C1',
  vibrant: 'C1',
  congestion: 'C1',
  commute: 'C1',
  commuters: 'C1',
  redevelopment: 'C1',
  ecological: 'C1',
  environmental: 'C1',
  biodiversity: 'C1',
  productivity: 'C1',
  collaborative: 'C1',
  collaboration: 'C1',
  articulate: 'C1',
  emphasize: 'C1',
  emphasise: 'C1',
  furthermore: 'C1',
  moreover: 'C1',
  ultimately: 'C1',
  presumably: 'C1',
  notably: 'C1',
  inevitably: 'C1',
  simultaneously: 'C1',
  distinctive: 'C1',
  memorable: 'C1',
  engaging: 'C1',
  analytical: 'C1',
  critical: 'C1',
  evaluate: 'C1',
  evaluating: 'C1',
  evaluation: 'C1',
  synthesize: 'C1',
  synthesise: 'C1',
};

const MULTI_WORD_FILLERS = ['you know', 'i mean', 'sort of', 'kind of'];
const SINGLE_WORD_FILLERS = new Set(['um', 'uh', 'uhm', 'umm', 'er', 'erm', 'like']);

/**
 * Looks up whether a word (or simple inflected form) belongs to our C1/C2 academic lexicon.
 */
export function lookupAcademicLevel(rawWord: string): 'C1' | 'C2' | null {
  const clean = rawWord.toLowerCase().replace(/^[^a-z]+|[^a-z]+$/g, '');
  if (clean.length < 5) return null;

  if (C1_C2_LEXICON[clean]) return C1_C2_LEXICON[clean];

  // Try basic inflection stems (-s, -es, -ed, -d, -ing, -ly)
  const candidates: string[] = [];
  if (clean.endsWith('ies') && clean.length > 5) {
    candidates.push(clean.slice(0, -3) + 'y');
  }
  if (clean.endsWith('es') && clean.length > 5) {
    candidates.push(clean.slice(0, -2));
  }
  if (clean.endsWith('s') && clean.length > 5) {
    candidates.push(clean.slice(0, -1));
  }
  if (clean.endsWith('ed') && clean.length > 5) {
    candidates.push(clean.slice(0, -2), clean.slice(0, -1));
  }
  if (clean.endsWith('ing') && clean.length > 6) {
    candidates.push(clean.slice(0, -3), clean.slice(0, -3) + 'e');
  }
  if (clean.endsWith('ly') && clean.length > 6) {
    candidates.push(clean.slice(0, -2));
  }

  for (const cand of candidates) {
    if (C1_C2_LEXICON[cand]) return C1_C2_LEXICON[cand];
  }

  return null;
}

/**
 * Tokenizes a transcript into exact non-overlapping slices classified as plain, filler, or C1/C2 academic.
 * Concatenating all token.text values reconstructs the exact original transcript.
 */
export function tokenizeSpeakingTranscript(
  transcript: string,
): AnnotatedTranscriptToken[] {
  if (!transcript) return [];

  // Match multi-word fillers first, or individual word tokens, or non-word separators
  const multiFillerPattern = MULTI_WORD_FILLERS.map((p) =>
    p.replace(/\s+/g, '\\s+'),
  ).join('|');
  const masterRegex = new RegExp(
    `(\\b(?:${multiFillerPattern})\\b|[A-Za-z][A-Za-z'’-]*|[^A-Za-z]+)`,
    'gi',
  );

  const tokens: AnnotatedTranscriptToken[] = [];
  let match: RegExpExecArray | null;

  while ((match = masterRegex.exec(transcript)) !== null) {
    const raw = match[0];
    const lowerNorm = raw.toLowerCase().replace(/\s+/g, ' ').trim();

    if (MULTI_WORD_FILLERS.includes(lowerNorm)) {
      tokens.push({ text: raw, kind: 'filler' });
      continue;
    }

    if (/^[A-Za-z]/.test(raw)) {
      if (SINGLE_WORD_FILLERS.has(lowerNorm)) {
        tokens.push({ text: raw, kind: 'filler' });
        continue;
      }

      const level = lookupAcademicLevel(raw);
      if (level) {
        tokens.push({ text: raw, kind: 'academic', level });
        continue;
      }
    }

    // Merge consecutive plain tokens for clean DOM rendering
    const prev = tokens[tokens.length - 1];
    if (prev && prev.kind === 'plain') {
      prev.text += raw;
    } else {
      tokens.push({ text: raw, kind: 'plain' });
    }
  }

  return tokens;
}

/**
 * Analyzes a spoken transcript + speaking duration for WPM, filler words, and C1/C2 academic vocabulary.
 */
export function analyzeSpeakingTranscript(
  transcript: string,
  durationSeconds: number,
): SpeakingAnalysisResult {
  const cleaned = transcript.trim();
  const wordMatches = cleaned.match(/[A-Za-z0-9]+(?:['’-][A-Za-z0-9]+)*/g) ?? [];
  const wordCount = wordMatches.length;

  const safeDuration = Math.max(0, Math.round(durationSeconds));
  // If user pasted/typed a transcript without a live recording timer, estimate ~135 WPM only when duration > 0
  const wpm =
    wordCount > 0 && safeDuration >= 3
      ? Math.round((wordCount / safeDuration) * 60)
      : 0;

  let paceStatus: SpeakingAnalysisResult['paceStatus'] = 'idle';
  let paceLabel = 'Record speech to measure pace';

  if (wpm > 0) {
    if (wpm < 110) {
      paceStatus = 'slow';
      paceLabel = 'Deliberate / Slow (< 110 WPM)';
    } else if (wpm <= 160) {
      paceStatus = 'optimal';
      paceLabel = 'Optimal IELTS Pace (110–160 WPM)';
    } else {
      paceStatus = 'fast';
      paceLabel = 'Rapid Pace (> 160 WPM)';
    }
  }

  const annotatedTokens = tokenizeSpeakingTranscript(transcript);

  const fillerCounts = new Map<string, number>();
  const academicCounts = new Map<string, { count: number; level: 'C1' | 'C2' }>();
  let totalFillers = 0;

  for (const token of annotatedTokens) {
    if (token.kind === 'filler') {
      const key = token.text.toLowerCase().replace(/\s+/g, ' ').trim();
      fillerCounts.set(key, (fillerCounts.get(key) ?? 0) + 1);
      totalFillers += 1;
    } else if (token.kind === 'academic' && token.level) {
      const key = token.text.toLowerCase();
      const existing = academicCounts.get(key);
      if (existing) {
        existing.count += 1;
      } else {
        academicCounts.set(key, { count: 1, level: token.level });
      }
    }
  }

  const fillerBreakdown = Array.from(fillerCounts.entries())
    .map(([phrase, count]) => ({ phrase, count }))
    .sort((a, b) => b.count - a.count || a.phrase.localeCompare(b.phrase));

  const academicWords = Array.from(academicCounts.entries())
    .map(([word, info]) => ({ word, count: info.count, level: info.level }))
    .sort((a, b) => {
      if (a.level !== b.level) return a.level === 'C2' ? -1 : 1;
      return b.count - a.count || a.word.localeCompare(b.word);
    });

  const fillerRatePercent =
    wordCount > 0 ? Math.round((totalFillers / wordCount) * 1000) / 10 : 0;

  return {
    wordCount,
    durationSeconds: safeDuration,
    wpm,
    paceLabel,
    paceStatus,
    fillerCount: totalFillers,
    fillerRatePercent,
    fillerBreakdown,
    academicWords,
    uniqueAcademicCount: academicWords.length,
    annotatedTokens,
  };
}

/**
 * Computes official IELTS Speaking overall band across the 4 equal-weight criteria, rounded to 0.5.
 */
export function calculateSpeakingRubricBand(
  bands: SpeakingRubricBands,
): number {
  const mean =
    (bands.fluencyCoherence +
      bands.lexicalResource +
      bands.grammaticalRange +
      bands.pronunciation) /
    4;
  return roundIeltsBand(mean);
}

/**
 * Formats seconds into MM:SS.
 */
export function formatSpeakingTimer(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}
