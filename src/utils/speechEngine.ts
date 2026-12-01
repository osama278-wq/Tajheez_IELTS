import type { SpeakerProfile } from '../types/listening';

export interface ResolvedVoiceInfo {
  voice: SpeechSynthesisVoice | null;
  label: string;
}

const FEMALE_NAME_HINTS = [
  'female',
  'samantha',
  'victoria',
  'karen',
  'moira',
  'serena',
  'martha',
  'kate',
  'libby',
  'sonia',
  'hazel',
  'susan',
  'fiona',
  'tessa',
  'google uk english female',
];

const MALE_NAME_HINTS = [
  'male',
  'daniel',
  'arthur',
  'oliver',
  'george',
  'ryan',
  'james',
  'alex',
  'fred',
  'gordon',
  'malcolm',
  'google uk english male',
];

/**
 * Selects the best available browser SpeechSynthesisVoice for a speaker profile,
 * prioritizing UK English (en-GB) and gender differentiation without external audio files.
 */
export function selectVoiceForSpeaker(
  speaker: SpeakerProfile,
  voices: SpeechSynthesisVoice[],
): ResolvedVoiceInfo {
  if (!voices || voices.length === 0) {
    return {
      voice: null,
      label: `Synthesized (${speaker.preferredLang})`,
    };
  }

  const englishVoices = voices.filter((v) =>
    v.lang.toLowerCase().startsWith('en'),
  );
  const pool = englishVoices.length > 0 ? englishVoices : voices;

  const langMatch = pool.filter(
    (v) => v.lang.toLowerCase() === speaker.preferredLang.toLowerCase(),
  );
  const ukPool = pool.filter((v) => v.lang.toLowerCase().startsWith('en-gb'));
  const candidates =
    langMatch.length > 0
      ? langMatch
      : ukPool.length > 0
        ? ukPool
        : pool;

  const hints =
    speaker.genderHint === 'female' ? FEMALE_NAME_HINTS : MALE_NAME_HINTS;

  const genderMatched = candidates.find((v) => {
    const lower = v.name.toLowerCase();
    return hints.some((hint) => lower.includes(hint));
  });

  if (genderMatched) {
    return {
      voice: genderMatched,
      label: `${genderMatched.name} (${genderMatched.lang})`,
    };
  }

  // Fallback: pick distinct index based on gender hint so two speakers still vary
  const fallbackIndex =
    speaker.genderHint === 'female' ? 0 : Math.min(1, candidates.length - 1);
  const chosen = candidates[fallbackIndex];

  return {
    voice: chosen,
    label: `${chosen.name} (${chosen.lang})`,
  };
}

export function isSpeechSynthesisAvailable(): boolean {
  return (
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof window.SpeechSynthesisUtterance !== 'undefined'
  );
}
