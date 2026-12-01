import type {
  RubricChecklistItem,
  WritingCriterionMeta,
  WritingPromptItem,
} from '../types/writing';

export interface RenewableCountryDatum {
  country: string;
  y2010: number;
  y2017: number;
  y2024: number;
}

export const RENEWABLE_CHART_DATA: RenewableCountryDatum[] = [
  { country: 'Denmark', y2010: 32, y2017: 65, y2024: 84 },
  { country: 'Germany', y2010: 17, y2017: 34, y2024: 58 },
  { country: 'Spain', y2010: 33, y2017: 39, y2024: 56 },
  { country: 'United Kingdom', y2010: 7, y2017: 29, y2024: 49 },
];

export interface ProcessStageDatum {
  step: number;
  title: string;
  detail: string;
  metric: string;
}

export const CARBON_CAPTURE_STAGES: ProcessStageDatum[] = [
  {
    step: 1,
    title: 'Ambient Air Intake',
    detail: 'Industrial fan arrays draw atmospheric air into collector units.',
    metric: '~420 ppm CO₂',
  },
  {
    step: 2,
    title: 'Sorbent Binding',
    detail: 'CO₂ binds selectively to solid amine filters; clean air exits.',
    metric: 'Ambient temp',
  },
  {
    step: 3,
    title: 'Thermal Desorption',
    detail: 'Filters are heated with low-carbon steam to release pure CO₂ gas.',
    metric: '100°C heat',
  },
  {
    step: 4,
    title: 'Dissolution & Injection',
    detail: 'Purified CO₂ is dissolved in water and pumped into deep basalt rock.',
    metric: '800–1,000 m depth',
  },
  {
    step: 5,
    title: 'Carbonate Mineralization',
    detail: 'Carbonated water reacts with basalt minerals to form solid stone.',
    metric: '< 2 years permanent',
  },
];

export const WRITING_PROMPTS: WritingPromptItem[] = [
  {
    id: 't1-renewables',
    taskId: 'task1',
    label: 'Bar Chart · Renewable Electricity',
    category: 'Grouped Bar Chart',
    title: 'Share of Electricity Generated from Renewable Sources (2010–2024)',
    instruction:
      'You should spend about 20 minutes on this task. Write at least 150 words.',
    promptBody:
      'The chart below shows the percentage of total national electricity generated from renewable sources in four European countries in 2010, 2017, and 2024. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
    minWords: 150,
    recommendedMinutes: 20,
    visualType: 'renewable_chart',
    visualDataSummary:
      'Grouped Bar Chart — Share of national electricity from renewable sources (%): Denmark (2010: 32%, 2017: 65%, 2024: 84%); Germany (2010: 17%, 2017: 34%, 2024: 58%); Spain (2010: 33%, 2017: 39%, 2024: 56%); United Kingdom (2010: 7%, 2017: 29%, 2024: 49%). Overall: all four countries increased sharply; Denmark led by 2024 (84%), while the UK showed the steepest relative seven-fold rise from 7% to 49%.',
    planningTips: [
      'Open with a paraphrased introduction stating what the chart compares and the time period.',
      'Include a clear overview paragraph highlighting the overall upward trend and the highest/lowest performers without listing every figure.',
      'Group body paragraphs logically (e.g., leaders vs. rapid climbers) and cite accurate comparative figures.',
    ],
    sampleBand85ModelAnswer:
      'The grouped bar chart compares the proportion of national electricity derived from renewable sources across Denmark, Germany, Spain, and the United Kingdom in 2010, 2017, and 2024.\n\nOverall, all four European nations recorded substantial expansion in clean power generation over the fourteen-year period. Denmark consistently outpaced its peers to reach a commanding majority by 2024, whereas the United Kingdom achieved the most pronounced proportional surge despite starting from the lowest baseline.\n\nIn 2010, Spain and Denmark led the cohort with virtually identical renewable shares of 33% and 32%, respectively. However, their subsequent trajectories diverged markedly. Denmark more than doubled its share to 65% by 2017 before climbing to 84% in 2024. Conversely, Spain experienced relatively modest interim growth to 39% in 2017, followed by a stronger acceleration to 56% by the end of the timeframe.\n\nGermany and the United Kingdom began from considerably lower positions yet demonstrated sustained decarbonization momentum. Germany doubled its renewable output from 17% in 2010 to 34% in 2017 and surpassed Spain slightly at 58% in 2024. Meanwhile, the United Kingdom registered a remarkable seven-fold increase, rising from just 7% in 2010 to 29% in 2017 and reaching nearly half of total electricity supply (49%) by 2024.',
  },
  {
    id: 't1-carbon-process',
    taskId: 'task1',
    label: 'Process Diagram · Carbon Capture',
    category: 'Technical Process Diagram',
    title: 'Direct Air Carbon Capture and Subsurface Mineralization',
    instruction:
      'You should spend about 20 minutes on this task. Write at least 150 words.',
    promptBody:
      'The diagram below illustrates the industrial process used to capture carbon dioxide directly from ambient air and store it permanently underground. Summarise the information by selecting and reporting the main features, and describe each stage clearly.',
    minWords: 150,
    recommendedMinutes: 20,
    visualType: 'carbon_process',
    visualDataSummary:
      '5-Stage Technical Process Diagram — Direct Air Carbon Capture & Mineralization: Stage 1 Ambient Air Intake (industrial fan arrays draw ~420 ppm CO₂ air into collector units); Stage 2 Sorbent Binding (CO₂ binds selectively to solid amine filters at ambient temp while clean air exits); Stage 3 Thermal Desorption (filters heated to 100°C using low-carbon steam to release pure CO₂ gas, regenerating filters); Stage 4 Dissolution & Injection (purified CO₂ dissolved in water and pumped 800–1,000 m down into deep basalt rock); Stage 5 Carbonate Mineralization (carbonated water reacts with basalt minerals, turning into solid carbonate stone permanently in under 2 years).',
    planningTips: [
      'State the total number of stages (five linear stages from atmospheric capture to permanent rock formation) in your overview.',
      'Use passive voice structures accurately (e.g., "is drawn into", "is heated to 100°C", "is injected underground").',
      'Link sequential steps with natural signposting ("Subsequently", "Following thermal desorption", "In the final phase").',
    ],
    sampleBand85ModelAnswer:
      'The diagram outlines the five-stage industrial process by which atmospheric carbon dioxide is extracted from ambient air and permanently sequestered within deep geological formations.\n\nOverall, the sequence transforms dilute airborne carbon into solid mineral stone through a closed-loop capture phase followed by subsurface injection, achieving permanent storage in under two years.\n\nIn the initial intake stage, industrial fan arrays draw ambient air containing approximately 420 parts per million of carbon dioxide into large collector units. Next, during sorbent binding, the incoming air passes across solid amine filters at ambient temperature; carbon dioxide molecules adhere selectively to the filter media while purified, carbon-depleted air is vented back into the atmosphere.\n\nOnce the filters become saturated, thermal desorption is initiated by applying low-carbon steam heated to 100 degrees Celsius. This releases concentrated, pure carbon dioxide gas while regenerating the sorbent filters for continuous reuse. Subsequently, the purified gas is dissolved in water and pumped to a depth of between 800 and 1,000 metres into porous basalt strata. In the final stage, carbonate mineralization occurs as the carbonated water reacts chemically with surrounding basalt minerals, crystallizing into stable carbonate rock within two years.',
  },
  {
    id: 't2-opinion-automation',
    taskId: 'task2',
    label: 'Opinion · Automated Assessment',
    category: 'Opinion (Agree / Disagree)',
    title: 'Higher Education & Automated Assessment',
    instruction:
      'You should spend about 40 minutes on this task. Write at least 250 words.',
    promptBody:
      'Some educators argue that universities should replace traditional written examinations with continuous project-based assessment to better reflect real-world problem solving. To what extent do you agree or disagree? Give reasons for your answer and include any relevant examples from your own knowledge or experience.',
    minWords: 250,
    recommendedMinutes: 40,
    planningTips: [
      'State a clear, consistent thesis position in your introduction (full agreement, disagreement, or qualified balance).',
      'Develop two well-supported main body paragraphs, each anchored by one central topic sentence and a concrete academic example.',
      'Conclude by synthesising your position without introducing entirely new arguments.',
    ],
    sampleBand85ModelAnswer:
      'Whether higher education institutions should abolish timed written examinations in favour of continuous project-based evaluation has become a focal debate in modern pedagogy. While applied coursework undeniably cultivates collaborative problem-solving, I contend that a hybrid assessment framework remains far superior to completely abandoning formal examinations.\n\nProponents of continuous assessment persuasively note that workplace challenges rarely resemble isolated three-hour memory tests. Long-term research projects, laboratory simulations, and iterative design portfolios compel undergraduates to synthesise interdisciplinary evidence, revise flawed assumptions, and communicate findings clearly. In fields such as software engineering or urban planning, evaluating a student solely through closed-book recall fails to capture authentic analytical competence.\n\nNevertheless, dispensing entirely with invigilated examinations carries serious risks to academic rigour and equity. Without controlled assessment conditions, verifying individual authorship becomes increasingly difficult, particularly given the proliferation of automated writing tools and uneven contributions within group assignments. Furthermore, disciplines such as medicine, structural engineering, and law require practitioners to internalise foundational principles rapidly under pressure; structured examinations provide an objective benchmark of core conceptual mastery.\n\nIn conclusion, although universities should substantially expand project-based evaluation to mirror contemporary professional demands, retaining targeted examinations alongside applied coursework ensures both practical readiness and uncompromised academic integrity.',
  },
  {
    id: 't2-discussion-cities',
    taskId: 'task2',
    label: 'Discussion · Car-Free Urban Centres',
    category: 'Discussion (Both Views)',
    title: 'Private Vehicles in Historic Metropolitan Centres',
    instruction:
      'You should spend about 40 minutes on this task. Write at least 250 words.',
    promptBody:
      'Some people believe that banning private cars from historic city centres is essential to protect public health and heritage architecture, while others contend that such restrictions harm local businesses and limit commuter mobility. Discuss both views and give your own opinion.',
    minWords: 250,
    recommendedMinutes: 40,
    planningTips: [
      'Address BOTH perspectives thoroughly before articulating your own reasoned stance.',
      'Use formal academic hedging and concession ("While merchants rightly fear reduced footfall...", "Nevertheless, empirical urban evidence suggests...").',
      'Maintain balanced paragraph proportions and avoid informal contractions.',
    ],
    sampleBand85ModelAnswer:
      'The proposal to exclude private motor vehicles from historic metropolitan cores divides urban stakeholders. While opponents caution against commercial disruption and reduced commuter convenience, I firmly believe that pedestrianising heritage districts yields decisive long-term dividends for public health, architectural conservation, and local vitality.\n\nCritics of car-free zones raise legitimate logistical concerns, particularly regarding suburban commuters and independent retailers. Small business owners frequently apprehend that restricting curbside parking will deter affluent motorists and complicate freight deliveries. Similarly, residents with limited mobility or those living beyond reliable rail corridors may feel disenfranchised if municipal restrictions are enacted without commensurate public transit upgrades.\n\nConversely, compelling empirical evidence demonstrates that curbing vehicular congestion dramatically lowers ambient nitrogen dioxide and fine particulate matter, alleviating respiratory illness among urban populations. Equally vital, vibration and acidic exhaust accelerate the erosion of irreplaceable masonry and historic facades. Contrary to merchant anxieties, longitudinal case studies from cities such as Ghent, Oslo, and Madrid indicate that well-designed pedestrian precincts actually increase retail footfall by fostering safer, quieter streetscapes conducive to leisure spending.\n\nUltimately, provided municipalities synchronize vehicle bans with accessible electric shuttles, off-peak delivery windows, and peripheral park-and-ride hubs, reclaiming historic city centres from private traffic represents an unequivocally progressive urban policy.',
  },
  {
    id: 't2-problem-water',
    taskId: 'task2',
    label: 'Problem / Solution · Urban Water Scarcity',
    category: 'Problem & Solution',
    title: 'Freshwater Scarcity in Rapidly Expanding Megacities',
    instruction:
      'You should spend about 40 minutes on this task. Write at least 250 words.',
    promptBody:
      'Many rapidly growing metropolitan regions around the world are experiencing severe freshwater shortages. What are the primary causes of this trend, and what practical measures could governments and municipalities implement to address it?',
    minWords: 250,
    recommendedMinutes: 40,
    planningTips: [
      'Dedicate one body paragraph to two distinct root causes (e.g., aging distribution leakage and climate-driven drought) and a second body paragraph to matching policy solutions.',
      'Ensure each proposed solution directly addresses the causes you identified rather than listing generic advice.',
      'Use precise academic collocations ("municipal infrastructure", "tiered pricing mechanisms", "greywater reclamation").',
    ],
    sampleBand85ModelAnswer:
      'Acute freshwater scarcity has emerged as one of the most pressing infrastructural vulnerabilities confronting rapidly expanding megacities. This crisis stems primarily from antiquated distribution networks compounded by accelerating climatic volatility, yet coordinated municipal reforms can substantially restore hydrological resilience.\n\nTwo structural factors account for the bulk of urban water deficits. First, many sprawling metropolitan grids rely on decades-old pipelines that lose between twenty and forty percent of treated water through undetected subterranean leakage before it ever reaches households. Second, intensified heatwaves and erratic monsoon patterns driven by global warming have depleted regional reservoirs and over-extracted aquifers precisely when dense urban migration pushes residential and industrial demand to unprecedented highs.\n\nAddressing these root causes requires targeted engineering investment paired with demand-side governance. Municipalities should deploy acoustic pressure sensors and automated shut-off valves across primary mains to pinpoint and repair leaks systematically. Simultaneously, cities can diversify supply by mandating greywater reclamation in new commercial developments and scaling up energy-efficient desalination or potable reuse facilities. Complementing physical upgrades, tiered pricing mechanisms—protecting an affordable baseline allocation while penalising extravagant consumption—create a transparent economic incentive for household conservation.\n\nIn summary, urban water insecurity is neither inevitable nor insurmountable; by modernising leaking pipelines, recycling non-potable wastewater, and implementing equitable conservation tariffs, megacities can safeguard reliable freshwater supplies for future generations.',
  },
];

export const WRITING_CRITERIA_META: WritingCriterionMeta[] = [
  {
    key: 'taskAchievement',
    task1Title: 'Task Achievement',
    task2Title: 'Task Response',
    shortLabel: 'TA / TR',
    descriptorSummary: {
      '5': 'Partially addresses the task; overview or clear position may be unclear or repetitive.',
      '6': 'Addresses all parts of the prompt; presents an overview/position with adequate main ideas.',
      '7': 'Covers requirements clearly; highlights key features or presents a well-developed, clear position.',
      '8': 'Sufficiently and thoroughly addresses all parts with well-extended, directly relevant support.',
      '9': 'Fully satisfies all requirements with nuanced, fully extended, and compelling academic insight.',
    },
  },
  {
    key: 'coherenceCohesion',
    task1Title: 'Coherence & Cohesion',
    task2Title: 'Coherence & Cohesion',
    shortLabel: 'C & C',
    descriptorSummary: {
      '5': 'Some organisation is evident, but progression lacks clarity and linking devices are overused.',
      '6': 'Arranges information coherently with clear overall progression; cohesive devices are effective though occasionally mechanical.',
      '7': 'Logically organises ideas with clear paragraphing and natural use of a range of cohesive devices.',
      '8': 'Sequences information seamlessly; manages all aspects of cohesion and paragraphing skilfully.',
      '9': 'Cohesion attracts no attention; paragraphing and progression operate effortlessly.',
    },
  },
  {
    key: 'lexicalResource',
    task1Title: 'Lexical Resource',
    task2Title: 'Lexical Resource',
    shortLabel: 'Lexical',
    descriptorSummary: {
      '5': 'Limited range of vocabulary; noticeable errors in word choice or spelling.',
      '6': 'Adequate vocabulary for the task; attempts less common academic lexis with occasional inaccuracy.',
      '7': 'Sufficient range to allow flexibility and precision; uses less common collocations with rare errors.',
      '8': 'Wide, fluent resource conveying precise meaning skilfully with uncommon academic expressions.',
      '9': 'Full sophistication and natural control of lexical features; rare minor slips only.',
    },
  },
  {
    key: 'grammaticalRange',
    task1Title: 'Grammatical Range & Accuracy',
    task2Title: 'Grammatical Range & Accuracy',
    shortLabel: 'Grammar',
    descriptorSummary: {
      '5': 'Limited range of structures; complex sentences are less accurate and punctuation may be faulty.',
      '6': 'Uses a mix of simple and complex sentence forms; errors occur but rarely impede communication.',
      '7': 'Uses a variety of complex structures with frequent error-free sentences and sound punctuation.',
      '8': 'Wide range of structures used flexibly; the vast majority of sentences are completely error-free.',
      '9': 'Full range of structures deployed with natural precision and sustained grammatical accuracy.',
    },
  },
];

export const TASK1_RUBRIC_CHECKLIST: RubricChecklistItem[] = [
  {
    id: 't1-ta-1',
    criterion: 'taskAchievement',
    label: 'Met the 150-word minimum and paraphrased the task prompt accurately',
    bandHint: 'Band 6.5+',
  },
  {
    id: 't1-ta-2',
    criterion: 'taskAchievement',
    label: 'Included a distinct overview paragraph summarising the main trends/stages',
    bandHint: 'Band 7.0+',
  },
  {
    id: 't1-ta-3',
    criterion: 'taskAchievement',
    label: 'Selected key comparative figures/stages accurately without speculation or personal opinion',
    bandHint: 'Band 7.5+',
  },
  {
    id: 't1-cc-1',
    criterion: 'coherenceCohesion',
    label: 'Grouped data or process steps logically into 3–4 focused paragraphs',
    bandHint: 'Band 7.0+',
  },
  {
    id: 't1-cc-2',
    criterion: 'coherenceCohesion',
    label: 'Used varied comparison/sequence linkers without mechanical repetition',
    bandHint: 'Band 7.0+',
  },
  {
    id: 't1-cc-3',
    criterion: 'coherenceCohesion',
    label: 'Maintained clear referencing (e.g., "the former", "this figure", "by contrast")',
    bandHint: 'Band 8.0+',
  },
  {
    id: 't1-lr-1',
    criterion: 'lexicalResource',
    label: 'Used precise trend/process vocabulary ("surged", "outpaced", "desorption", "seven-fold")',
    bandHint: 'Band 7.5+',
  },
  {
    id: 't1-lr-2',
    criterion: 'lexicalResource',
    label: 'Avoided repeating identical verbs and maintained formal academic tone throughout',
    bandHint: 'Band 7.0+',
  },
  {
    id: 't1-lr-3',
    criterion: 'lexicalResource',
    label: 'Verified accurate spelling of technical terms, countries, and units',
    bandHint: 'Band 7.0+',
  },
  {
    id: 't1-gr-1',
    criterion: 'grammaticalRange',
    label: 'Combined complex clauses (subordination, participle clauses, passive voice)',
    bandHint: 'Band 7.5+',
  },
  {
    id: 't1-gr-2',
    criterion: 'grammaticalRange',
    label: 'Used consistent verb tenses appropriate to past data or present-simple processes',
    bandHint: 'Band 7.0+',
  },
  {
    id: 't1-gr-3',
    criterion: 'grammaticalRange',
    label: 'Proofread for subject-verb agreement, articles, and clean punctuation',
    bandHint: 'Band 7.5+',
  },
];

export const TASK2_RUBRIC_CHECKLIST: RubricChecklistItem[] = [
  {
    id: 't2-tr-1',
    criterion: 'taskAchievement',
    label: 'Met the 250-word minimum and addressed every part of the essay prompt directly',
    bandHint: 'Band 6.5+',
  },
  {
    id: 't2-tr-2',
    criterion: 'taskAchievement',
    label: 'Presented a clear, consistent thesis position from introduction to conclusion',
    bandHint: 'Band 7.0+',
  },
  {
    id: 't2-tr-3',
    criterion: 'taskAchievement',
    label: 'Extended main arguments with concrete academic reasoning and specific examples',
    bandHint: 'Band 7.5+',
  },
  {
    id: 't2-cc-1',
    criterion: 'coherenceCohesion',
    label: 'Structured 4–5 clear paragraphs with unmistakable topic sentences',
    bandHint: 'Band 7.0+',
  },
  {
    id: 't2-cc-2',
    criterion: 'coherenceCohesion',
    label: 'Connected ideas organically with concession, cause-effect, and substitution',
    bandHint: 'Band 7.5+',
  },
  {
    id: 't2-cc-3',
    criterion: 'coherenceCohesion',
    label: 'Ensured smooth logical progression between claims, counterarguments, and conclusion',
    bandHint: 'Band 8.0+',
  },
  {
    id: 't2-lr-1',
    criterion: 'lexicalResource',
    label: 'Deployed accurate topic-specific academic collocations naturally',
    bandHint: 'Band 7.5+',
  },
  {
    id: 't2-lr-2',
    criterion: 'lexicalResource',
    label: 'Maintained formal register (no slang, contractions, or sweeping generalisations)',
    bandHint: 'Band 7.0+',
  },
  {
    id: 't2-lr-3',
    criterion: 'lexicalResource',
    label: 'Paraphrased key prompt concepts skillfully without awkward synonyms',
    bandHint: 'Band 7.5+',
  },
  {
    id: 't2-gr-1',
    criterion: 'grammaticalRange',
    label: 'Varied sentence patterns (conditionals, relative clauses, inversion, hedging modals)',
    bandHint: 'Band 7.5+',
  },
  {
    id: 't2-gr-2',
    criterion: 'grammaticalRange',
    label: 'Produced predominantly error-free sentences with accurate prepositions and articles',
    bandHint: 'Band 7.5+',
  },
  {
    id: 't2-gr-3',
    criterion: 'grammaticalRange',
    label: 'Checked punctuation (commas in complex clauses, semicolons, apostrophes)',
    bandHint: 'Band 7.0+',
  },
];

export const RUBRIC_BAND_CHOICES = [
  5.0, 5.5, 6.0, 6.5, 7.0, 7.5, 8.0, 8.5, 9.0,
] as const;

export function getPromptsForTask(taskId: 'task1' | 'task2'): WritingPromptItem[] {
  return WRITING_PROMPTS.filter((p) => p.taskId === taskId);
}

export function getPromptById(promptId: string): WritingPromptItem {
  return (
    WRITING_PROMPTS.find((p) => p.id === promptId) ?? WRITING_PROMPTS[0]
  );
}
