import type {
  SpeakingCriterionMeta,
  SpeakingRubricChecklistItem,
  SpeakingTopicPack,
} from '../types/speaking';

export const SPEAKING_TOPIC_PACKS: SpeakingTopicPack[] = [
  {
    id: 'pack-urban-spaces',
    label: 'Exam Pack 1 · Urban Spaces & Architecture',
    themeTitle: 'Urban Design, Public Spaces & Sustainable Cities',
    part1Intro:
      'Good morning. In Part 1, I would like to ask you a few general questions about where you live and the places you visit regularly.',
    part1Questions: [
      'Could you tell me a little bit about the neighbourhood where you currently live?',
      'What kinds of public spaces, such as parks or plazas, do people enjoy using in your city?',
      'Do you prefer spending your free time in lively urban centres or quieter residential areas? Why?',
      'How has the architecture or streetscape of your hometown changed over the past ten years?',
      'If you could improve one aspect of public transport or pedestrian facilities in your area, what would it be?',
    ],
    part2CueCard: {
      topicPrompt:
        'Describe a public building, library, or urban space in your city that you find memorable.',
      bulletIntro: 'You should say:',
      bullets: [
        'where it is located and what it looks like',
        'when and why you first visited this place',
        'what people typically do when they go there',
      ],
      closingPrompt:
        'and explain why you find this particular space memorable.',
    },
    part3BridgeNote:
      'We have been talking about a memorable public building or urban space. Now let us consider broader questions about city planning, heritage architecture, and community wellbeing.',
    part3Questions: [
      'Why do you think well-designed public spaces are increasingly important in densely populated cities?',
      'Should municipal governments prioritize preserving historic buildings or demolishing them to construct high-density modern housing?',
      'To what extent does access to urban greenery and walkable streets influence residents’ mental wellbeing and social cohesion?',
      'How might the rise of remote work transform the design and function of traditional downtown districts over the next decade?',
      'Should ordinary citizens have a formal vote in major architectural and urban redevelopment projects, or should those decisions rest primarily with professional planners?',
    ],
  },
  {
    id: 'pack-lifelong-learning',
    label: 'Exam Pack 2 · Autonomous Learning & Technology',
    themeTitle: 'Lifelong Learning, Digital Knowledge & Modern Education',
    part1Intro:
      'Good morning. In Part 1, I would like to ask you some questions about your study habits, daily learning routines, and use of technology.',
    part1Questions: [
      'Are you currently working or studying, and what do you find most engaging about your field?',
      'Do you prefer learning from printed academic books or digital resources? Why?',
      'What time of day do you usually find it easiest to concentrate on challenging tasks?',
      'Have you recently picked up any practical skills outside of school or work?',
      'How do you avoid digital distractions when you need to focus deeply on a project?',
    ],
    part2CueCard: {
      topicPrompt:
        'Describe a complex skill or subject that you taught yourself outside of a traditional classroom.',
      bulletIntro: 'You should say:',
      bullets: [
        'what the skill or subject was and why you decided to learn it',
        'what resources or strategies you used to study independently',
        'what obstacles or setbacks you encountered along the way',
      ],
      closingPrompt:
        'and explain how mastering this skill has benefited your academic or personal life.',
    },
    part3BridgeNote:
      'You spoke about teaching yourself a complex skill independently. Let us now explore wider questions about lifelong education, digital literacy, and how societies evaluate expertise.',
    part3Questions: [
      'In what ways has open online access to lectures and research changed the role of traditional universities?',
      'Why do some individuals thrive in self-directed learning environments while others struggle without structured supervision?',
      'Do employers place too much emphasis on formal university degrees rather than demonstrable practical competence?',
      'How can educators help students distinguish credible scholarly evidence from misinformation in an era of information overload?',
      'Looking ahead twenty years, which human cognitive or interpersonal skills will remain most valuable despite rapid technological automation?',
    ],
  },
];

export const SPEAKING_CRITERIA_META: SpeakingCriterionMeta[] = [
  {
    key: 'fluencyCoherence',
    title: 'Fluency & Coherence',
    descriptorSummary: {
      '5': 'Maintains flow with noticeable hesitation, repetition, or overuse of basic fillers.',
      '6': 'Speaks at length with occasional language-related hesitation; uses standard connectives.',
      '7': 'Speaks at length without noticeable effort; uses a range of discourse markers flexibly.',
      '8': 'Speaks fluently with rare content-related hesitation; develops topics coherently and appropriately.',
      '9': 'Speaks effortlessly with fully natural cohesion and nuanced topic development.',
    },
  },
  {
    key: 'lexicalResource',
    title: 'Lexical Resource',
    descriptorSummary: {
      '5': 'Manages familiar topics with basic vocabulary; paraphrasing is limited.',
      '6': 'Wide enough vocabulary to discuss topics at length; generally paraphrases successfully.',
      '7': 'Uses less common and idiomatic vocabulary flexibly with awareness of style and collocation.',
      '8': 'Uses a wide academic and idiomatic resource readily to convey precise meaning.',
      '9': 'Uses vocabulary with full precision, subtlety, and idiomatic naturalness.',
    },
  },
  {
    key: 'grammaticalRange',
    title: 'Grammatical Range & Accuracy',
    descriptorSummary: {
      '5': 'Produces basic sentence forms accurately; complex structures often contain errors.',
      '6': 'Uses a mix of simple and complex structures with some errors that rarely impede clarity.',
      '7': 'Uses a range of complex structures flexibly; frequently produces error-free sentences.',
      '8': 'Uses a wide range of structures accurately; the majority of utterances are error-free.',
      '9': 'Uses full range of grammatical structures naturally and accurately throughout.',
    },
  },
  {
    key: 'pronunciation',
    title: 'Pronunciation',
    descriptorSummary: {
      '5': 'Generally intelligible, though mispronunciations or flat intonation cause occasional strain.',
      '6': 'Generally easy to understand; uses some effective stress and intonation features.',
      '7': 'Shows positive pronunciation features (chunking, rhythm, sentence stress); effortlessly understood.',
      '8': 'Uses a wide range of pronunciation features smoothly with subtle stress to convey nuance.',
      '9': 'Effortless intelligibility with precise intonation, rhythm, and natural connected speech.',
    },
  },
];

export const SPEAKING_RUBRIC_CHECKLIST: SpeakingRubricChecklistItem[] = [
  {
    id: 'sp-fc-1',
    criterion: 'fluencyCoherence',
    label: 'Maintained steady pace (110–160 WPM) without long unnatural pauses',
    bandHint: 'Band 7.0+',
  },
  {
    id: 'sp-fc-2',
    criterion: 'fluencyCoherence',
    label: 'Kept filler words ("um", "uh", "like", "you know") below 3% of spoken words',
    bandHint: 'Band 7.5+',
  },
  {
    id: 'sp-fc-3',
    criterion: 'fluencyCoherence',
    label: 'Used varied spoken discourse markers ("broadly speaking", "conversely", "that said")',
    bandHint: 'Band 8.0+',
  },
  {
    id: 'sp-lr-1',
    criterion: 'lexicalResource',
    label: 'Incorporated C1/C2 academic vocabulary naturally without sounding memorised',
    bandHint: 'Band 7.5+',
  },
  {
    id: 'sp-lr-2',
    criterion: 'lexicalResource',
    label: 'Paraphrased examiner questions rather than repeating identical phrasing',
    bandHint: 'Band 7.0+',
  },
  {
    id: 'sp-lr-3',
    criterion: 'lexicalResource',
    label: 'Used precise collocations and topic-specific expressions accurately',
    bandHint: 'Band 8.0+',
  },
  {
    id: 'sp-gr-1',
    criterion: 'grammaticalRange',
    label: 'Combined past, present, and hypothetical/conditional forms accurately across Parts 1–3',
    bandHint: 'Band 7.5+',
  },
  {
    id: 'sp-gr-2',
    criterion: 'grammaticalRange',
    label: 'Used relative clauses, passive voice, and hedging modals ("might", "tends to")',
    bandHint: 'Band 7.5+',
  },
  {
    id: 'sp-gr-3',
    criterion: 'grammaticalRange',
    label: 'Self-corrected minor slips smoothly without losing momentum',
    bandHint: 'Band 7.0+',
  },
  {
    id: 'sp-pr-1',
    criterion: 'pronunciation',
    label: 'Reviewed audio playback for clear word stress and vowel/consonant articulation',
    bandHint: 'Band 7.0+',
  },
  {
    id: 'sp-pr-2',
    criterion: 'pronunciation',
    label: 'Used rising and falling intonation to emphasise contrasts and key ideas',
    bandHint: 'Band 7.5+',
  },
  {
    id: 'sp-pr-3',
    criterion: 'pronunciation',
    label: 'Grouped words into natural thought chunks with clear pausing at clause boundaries',
    bandHint: 'Band 8.0+',
  },
];

export const SPEAKING_BAND_OPTIONS = [
  5.0, 5.5, 6.0, 6.5, 7.0, 7.5, 8.0, 8.5, 9.0,
] as const;

export function getSpeakingPackById(packId: string): SpeakingTopicPack {
  return (
    SPEAKING_TOPIC_PACKS.find((p) => p.id === packId) ?? SPEAKING_TOPIC_PACKS[0]
  );
}
