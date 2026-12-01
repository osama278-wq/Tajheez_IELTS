export type SpeakingPartId = 'part1' | 'part2' | 'part3';

export type SpeakingCriterionKey =
  | 'fluencyCoherence'
  | 'lexicalResource'
  | 'grammaticalRange'
  | 'pronunciation';

export type Part2Phase = 'idle' | 'prep' | 'speaking' | 'completed';

export interface SpeakingCueCard {
  topicPrompt: string;
  bulletIntro: string;
  bullets: string[];
  closingPrompt: string;
}

export interface SpeakingTopicPack {
  id: string;
  label: string;
  themeTitle: string;
  part1Intro: string;
  part1Questions: string[];
  part2CueCard: SpeakingCueCard;
  part3BridgeNote: string;
  part3Questions: string[];
}

export interface SpeakingRubricBands {
  fluencyCoherence: number;
  lexicalResource: number;
  grammaticalRange: number;
  pronunciation: number;
}

export interface SpeakingRubricChecklistItem {
  id: string;
  criterion: SpeakingCriterionKey;
  label: string;
  bandHint: string;
}

export interface SpeakingCriterionMeta {
  key: SpeakingCriterionKey;
  title: string;
  descriptorSummary: Record<string, string>;
}

export interface AnnotatedTranscriptToken {
  text: string;
  kind: 'plain' | 'filler' | 'academic';
  level?: 'C1' | 'C2';
}

export interface SpeakingAnalysisResult {
  wordCount: number;
  durationSeconds: number;
  wpm: number;
  paceLabel: string;
  paceStatus: 'idle' | 'slow' | 'optimal' | 'fast';
  fillerCount: number;
  fillerRatePercent: number;
  fillerBreakdown: Array<{ phrase: string; count: number }>;
  academicWords: Array<{ word: string; count: number; level: 'C1' | 'C2' }>;
  uniqueAcademicCount: number;
  annotatedTokens: AnnotatedTranscriptToken[];
}

export interface SpeakingPartRecord {
  transcript: string;
  durationSeconds: number;
  updatedAtIso: string | null;
}

export interface SpeakingWorkspaceState {
  packId: string;
  activePart: SpeakingPartId;
  part1QuestionIdx: number;
  part3QuestionIdx: number;
  part2Notes: string;
  records: Record<SpeakingPartId, SpeakingPartRecord>;
  rubricBands: SpeakingRubricBands;
  checkedDescriptorIds: string[];
}
