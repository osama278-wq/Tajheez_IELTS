import type { SkillId } from '../types/ielts';

export interface ModuleSectionSpec {
  code: string;
  title: string;
  timing: string;
  description: string;
}

export interface ModuleBlueprint {
  id: SkillId;
  name: string;
  shortName: string;
  durationLabel: string;
  formatSummary: string;
  scoringMode: 'raw40' | 'criteria4';
  criteriaLabels?: [string, string, string, string];
  overview: string;
  sections: ModuleSectionSpec[];
  upcomingMilestones: string[];
}

export const MODULE_BLUEPRINTS: Record<SkillId, ModuleBlueprint> = {
  listening: {
    id: 'listening',
    name: 'Listening Practice Module',
    shortName: 'Listening',
    durationLabel: '30 min audio + 10 min transfer',
    formatSummary: '4 recordings · 40 questions',
    scoringMode: 'raw40',
    overview:
      'Train comprehension across everyday dialogues, university briefings, and academic lectures with progressive distraction control and exact spelling verification.',
    sections: [
      {
        code: 'Part 1',
        title: 'Everyday Social Dialogue',
        timing: 'Questions 1–10',
        description:
          'Two speakers handling practical arrangements such as accommodation inquiries, course registration, or travel bookings.',
      },
      {
        code: 'Part 2',
        title: 'Everyday Monologue',
        timing: 'Questions 11–20',
        description:
          'Single speaker presenting local facilities, campus orientations, museum tours, or map-labelling guidance.',
      },
      {
        code: 'Part 3',
        title: 'Academic Discussion',
        timing: 'Questions 21–30',
        description:
          'Two to four speakers in an educational context discussing research methodology, assignment feedback, or dissertation proposals.',
      },
      {
        code: 'Part 4',
        title: 'University Lecture',
        timing: 'Questions 31–40',
        description:
          'Continuous academic monologue requiring note completion, signposting recognition, and detailed factual synthesis.',
      },
    ],
    upcomingMilestones: [
      'Interactive multi-accent audio player with single-play exam lock and transcript review',
      'Timed gap-fill, multiple-choice, and campus map-labelling question sets',
      'Automated spelling, pluralization, and word-limit answer validator',
    ],
  },
  reading: {
    id: 'reading',
    name: 'Academic Reading Module',
    shortName: 'Academic Reading',
    durationLabel: '60 minutes total',
    formatSummary: '3 long passages · 40 questions',
    scoringMode: 'raw40',
    overview:
      'Develop skimming, scanning, and logical inference across university-level journals, historical analyses, and scientific reviews.',
    sections: [
      {
        code: 'Passage 1',
        title: 'Factual & Descriptive Text',
        timing: 'Recommended 18 min · Q1–13',
        description:
          'Accessible academic prose testing sentence completion, table completion, and True / False / Not Given precision.',
      },
      {
        code: 'Passage 2',
        title: 'Discursive & Analytical Text',
        timing: 'Recommended 20 min · Q14–26',
        description:
          'Structured argument exploring research studies, paragraph heading matching, and locating specific information.',
      },
      {
        code: 'Passage 3',
        title: 'Complex Argumentative Text',
        timing: 'Recommended 22 min · Q27–40',
        description:
          'Dense scholarly exposition assessing Yes / No / Not Given judgements, writer claims, and summary completion.',
      },
    ],
    upcomingMilestones: [
      'Split-pane reading workbench with synchronized text highlighter and margin notes',
      'Full interactive True/False/Not Given, Matching Headings, and Summary drills',
      'Evidence-linked answer review showing exact supporting sentences in each passage',
    ],
  },
  writing: {
    id: 'writing',
    name: 'Academic Writing Module',
    shortName: 'Academic Writing',
    durationLabel: '60 minutes total',
    formatSummary: 'Task 1 (150+ words) · Task 2 (250+ words)',
    scoringMode: 'criteria4',
    criteriaLabels: [
      'Task Achievement / Response',
      'Coherence & Cohesion',
      'Lexical Resource',
      'Grammatical Range & Accuracy',
    ],
    overview:
      'Master visual data synthesis for Task 1 and persuasive academic argumentation for Task 2 under official four-criterion band descriptors.',
    sections: [
      {
        code: 'Task 1',
        title: 'Visual Data & Process Report',
        timing: '20 minutes · Minimum 150 words · 33% weight',
        description:
          'Summarize, compare, and highlight key trends from line graphs, bar charts, tables, maps, or process diagrams in an objective academic register.',
      },
      {
        code: 'Task 2',
        title: 'Academic Discursive Essay',
        timing: '40 minutes · Minimum 250 words · 67% weight',
        description:
          'Present a clear thesis, logically sequenced body paragraphs, and nuanced counter-arguments across opinion, discussion, or problem-solution prompts.',
      },
    ],
    upcomingMilestones: [
      'Distraction-free writing editor with live word count, paragraph structure guide, and timer',
      'Interactive Band 6–9 rubric self-assessment checklist with annotated model essays',
      'Built-in academic collocation and linking-device reference drawer',
    ],
  },
  speaking: {
    id: 'speaking',
    name: 'Speaking Simulator Module',
    shortName: 'Speaking Simulator',
    durationLabel: '11–14 minutes total',
    formatSummary: '3 structured interview parts',
    scoringMode: 'criteria4',
    criteriaLabels: [
      'Fluency & Coherence',
      'Lexical Resource',
      'Grammatical Range & Accuracy',
      'Pronunciation',
    ],
    overview:
      'Practice spontaneous articulation, 1-minute cue-card planning, and abstract academic discussion using official examiner timing protocols.',
    sections: [
      {
        code: 'Part 1',
        title: 'Introduction & Familiar Topics',
        timing: '4–5 minutes',
        description:
          'Concise, natural responses to everyday questions covering studies, hometown, daily routines, and personal interests.',
      },
      {
        code: 'Part 2',
        title: 'Individual Long Turn (Cue Card)',
        timing: '1 min prep + 2 min speech',
        description:
          'Structured monologue based on a topic card with four guiding bullet points, evaluated for sustained coherence and lexical variety.',
      },
      {
        code: 'Part 3',
        title: 'Two-Way Abstract Discussion',
        timing: '4–5 minutes',
        description:
          'In-depth analytical exchange extending the Part 2 theme into societal trends, policy trade-offs, and future projections.',
      },
    ],
    upcomingMilestones: [
      'Timed cue-card generator with automatic 60-second scratchpad and 2-minute speech countdown',
      'In-browser audio recorder with playback review for self-evaluation',
      'Topic-sorted Band 8+ follow-up question bank and discourse marker cues',
    ],
  },
};
