import type { ReadingPassage } from '../types/reading';

export const ACADEMIC_READING_PASSAGES: ReadingPassage[] = [
  {
    id: 'vertical-farming',
    shortLabel: 'Passage 1',
    title: 'Urban Vertical Farming and Global Food Security',
    subtitle:
      'Evaluating controlled-environment agriculture as a structural complement to conventional open-field production',
    discipline: 'Agricultural Engineering & Urban Policy',
    paragraphs: [
      {
        id: 'A',
        text: 'As global urbanization accelerates, metropolitan regions face mounting vulnerability in their perishable food supply chains. By 2050, demographers project that nearly seventy percent of the world population will reside in urban centers, yet most fresh produce still travels thousands of kilometers from rural river valleys before reaching municipal markets. Extreme drought cycles, erratic monsoon patterns, and freight disruptions have repeatedly exposed the fragility of long-distance agricultural logistics, driving up spoilage rates before crates even reach grocery shelves. In response, agronomists and architects have championed vertical farming: the cultivation of crops in vertically stacked layers inside sealed, climate-controlled urban buildings. By relocating production directly into repurposed warehouses and high-density districts, proponents argue that cities can buffer residents against seasonal price volatility while lowering the transport emissions associated with refrigerated trucking and cold-storage depots.',
      },
      {
        id: 'B',
        text: 'Unlike conventional soil-based farming, vertical installations rely primarily on hydroponic or aeroponic delivery systems that circulate mineral-enriched water directly across suspended plant roots. In aeroponic chambers, fine nutrient mists coat exposed roots at timed intervals, accelerating oxygen uptake and root vigor without requiring peat or arable topsoil. Because the growing environment is hermetically enclosed, water lost through leaf transpiration is captured by dehumidifiers, condensed, and filtered back into the irrigation loop. Empirical audits conducted across commercial facilities in the Netherlands and Singapore demonstrate that closed-loop vertical farms consume between ninety and ninety-five percent less freshwater per kilogram of leafy greens than open-field equivalents. Furthermore, physical isolation from windborne insects and soil pathogens eliminates the routine application of chemical pesticides, enabling year-round harvests without agricultural runoff polluting nearby watersheds.',
      },
      {
        id: 'C',
        text: 'Despite these compelling hydrological advantages, the energetic economics of indoor cultivation remain formidable. Open-field crops receive solar radiation free of charge, whereas stacked indoor trays depend entirely on high-efficiency light-emitting diode (LED) arrays and continuous heating, ventilation, and air-conditioning units to remove excess fixture heat. Electricity typically accounts for thirty to forty-five percent of a vertical farm’s operating expenditure, leaving profit margins acutely exposed to wholesale energy spikes. Consequently, when facilities draw power from fossil-fuel-intensive municipal grids, their total carbon footprint per kilogram of harvested lettuce can exceed that of seasonally grown field crops trucked from neighboring regions. Only where installations pair directly with renewable electricity—such as geothermal plants in Iceland or off-peak wind arrays in northern Europe—does indoor production achieve a clear lifecycle emissions advantage.',
      },
      {
        id: 'D',
        text: 'A second structural limitation concerns crop diversity and caloric contribution. Current commercial viability is heavily concentrated in fast-maturing, high-margin, low-calorie plants such as basil, microgreens, spinach, and dwarf strawberries that command premium supermarket pricing. Staple cereal crops that supply the overwhelming majority of global human caloric intake—principally wheat, rice, and maize—require far greater photon intensity, longer maturation windows, and taller canopy clearances than multi-tier racks can economically accommodate. Agronomic economists emphasize that cultivating enough indoor wheat to feed a mid-sized city would demand prohibitive capital outlays, vast warehouse footprints, and unprecedented electricity capacity. Vertical farming should therefore be understood not as a wholesale replacement for arable broadacre farming, but as a specialized tier within a hybrid metropolitan food system.',
      },
      {
        id: 'E',
        text: 'Recent breakthroughs in spectral engineering and automated phenotyping are nevertheless narrowing operational margins across commercial growers. Plant physiologists have discovered that tailoring narrow-band red and blue light wavelengths during specific growth stages can accelerate photosynthetic efficiency while enhancing micronutrient density, antioxidant profiles, and flavor compounds. Simultaneously, computer-vision cameras mounted on robotic gantries monitor leaf temperature, stomatal conductance, and early nutrient stress across tens of thousands of plants each hour, flagging anomalies days before human technicians could spot discoloration. By dynamically dimming non-essential lighting during peak utility pricing windows and adjusting nutrient salinity in real time, next-generation facilities have reduced energy intensity per kilogram of yield by roughly twenty-five percent compared with first-generation prototypes built a decade ago.',
      },
      {
        id: 'F',
        text: 'For municipal planners, the decisive question is how to integrate vertical farms into circular urban infrastructure rather than operating them as isolated industrial boxes. Pilot projects in Stockholm and Tokyo co-locate indoor farms atop district heating hubs and commercial bakeries: waste thermal energy from data centers warms winter grow rooms, while carbon dioxide vented from fermentation processes accelerates plant photosynthesis inside sealed chambers. In parallel, organic crop trimmings can be routed into municipal anaerobic digesters to generate biogas for adjacent neighborhoods. Meanwhile, zoning reforms that allow controlled-environment farms inside underutilized suburban office parks can lower real-estate costs that previously forced several venture-backed startups into insolvency. When embedded within shared energy and real-estate ecosystems, vertical agriculture transitions from a capital-intensive novelty into a resilient safeguard for urban nutritional security.',
      },
    ],
    headingList: [
      { code: 'i', text: 'The hidden energy burden and electricity-grid dependence' },
      { code: 'ii', text: 'Why urban supply fragility sparked interest in indoor cultivation' },
      { code: 'iii', text: 'Legal barriers preventing the export of hydroponic produce' },
      { code: 'iv', text: 'Closed-loop hydration and chemical-free crop protection' },
      { code: 'v', text: 'Caloric boundaries that limit which crops are commercially viable' },
      { code: 'vi', text: 'Embedding indoor farms within circular municipal infrastructure' },
      { code: 'vii', text: 'Precision lighting and automated monitoring lowering operating costs' },
    ],
    summaryTitle: 'Integrating Vertical Farms into Urban Infrastructure',
    summaryWordLimit: 'NO MORE THAN TWO WORDS',
    questions: [
      {
        id: 'vf-q1',
        number: 1,
        type: 'matching_headings',
        targetParagraph: 'A',
        prompt: 'Choose the most suitable heading for Paragraph A.',
        correctAnswer: 'ii',
        evidenceParagraph: 'A',
        explanation:
          'Paragraph A explains how rapid urbanization, climate shocks, and long-distance freight vulnerabilities motivated the shift toward indoor vertical farming inside cities.',
      },
      {
        id: 'vf-q2',
        number: 2,
        type: 'matching_headings',
        targetParagraph: 'B',
        prompt: 'Choose the most suitable heading for Paragraph B.',
        correctAnswer: 'iv',
        evidenceParagraph: 'B',
        explanation:
          'Paragraph B focuses on recirculated hydroponic/aeroponic water systems (saving 90–95% freshwater) and sealed environments that eliminate routine chemical pesticides.',
      },
      {
        id: 'vf-q3',
        number: 3,
        type: 'matching_headings',
        targetParagraph: 'C',
        prompt: 'Choose the most suitable heading for Paragraph C.',
        correctAnswer: 'i',
        evidenceParagraph: 'C',
        explanation:
          'Paragraph C analyzes the heavy electricity costs of LED lighting and climate control, explaining how fossil-fuel grids can negate emissions gains.',
      },
      {
        id: 'vf-q4',
        number: 4,
        type: 'matching_headings',
        targetParagraph: 'D',
        prompt: 'Choose the most suitable heading for Paragraph D.',
        correctAnswer: 'v',
        evidenceParagraph: 'D',
        explanation:
          'Paragraph D details why high-calorie staple cereals (wheat, rice, maize) remain uneconomical indoors compared with fast-growing leafy greens and herbs.',
      },
      {
        id: 'vf-q5',
        number: 5,
        type: 'tfng',
        prompt:
          'Commercial vertical farms in the Netherlands and Singapore have been shown to cut freshwater usage by at least ninety percent compared with open-field agriculture.',
        correctAnswer: 'TRUE',
        evidenceParagraph: 'B',
        explanation:
          'Paragraph B explicitly states that empirical audits in the Netherlands and Singapore show closed-loop vertical farms use "between ninety and ninety-five percent less freshwater per kilogram of leafy greens than open-field equivalents."',
      },
      {
        id: 'vf-q6',
        number: 6,
        type: 'tfng',
        prompt:
          'Vertical farms powered by conventional municipal electricity grids always generate lower carbon emissions than produce transported from nearby farms.',
        correctAnswer: 'FALSE',
        evidenceParagraph: 'C',
        explanation:
          'Paragraph C directly contradicts this claim, noting that when powered by fossil-fuel-intensive grids, a vertical farm’s carbon footprint per kilogram of lettuce "can exceed that of seasonally grown field crops trucked from neighboring regions."',
      },
      {
        id: 'vf-q7',
        number: 7,
        type: 'tfng',
        prompt:
          'Most consumers prefer the taste of aeroponically grown strawberries over strawberries cultivated in traditional soil.',
        correctAnswer: 'NOT GIVEN',
        evidenceParagraph: 'D',
        explanation:
          'Paragraph D mentions dwarf strawberries as a commercially viable indoor crop and Paragraph E notes spectral light can enhance flavor compounds, but no consumer taste-preference comparison is mentioned anywhere in the passage.',
      },
      {
        id: 'vf-q8',
        number: 8,
        type: 'tfng',
        prompt:
          'Modern spectral lighting and robotic monitoring have cut energy intensity per kilogram of output by approximately a quarter relative to decade-old facilities.',
        correctAnswer: 'TRUE',
        evidenceParagraph: 'E',
        explanation:
          'Paragraph E confirms that next-generation facilities "have reduced energy intensity per kilogram of yield by roughly twenty-five percent compared with first-generation prototypes built a decade ago."',
      },
      {
        id: 'vf-q9',
        number: 9,
        type: 'mcq',
        prompt:
          'According to Paragraph D, why are staple cereals such as wheat and rice unsuitable for current vertical farms?',
        options: [
          {
            code: 'A',
            text: 'They cannot absorb mineral nutrients from hydroponic water loops.',
          },
          {
            code: 'B',
            text: 'They require higher light intensity, longer growth cycles, and taller vertical space.',
          },
          {
            code: 'C',
            text: 'Municipal zoning laws prohibit grain cultivation inside urban districts.',
          },
          {
            code: 'D',
            text: 'Their pollination depends exclusively on outdoor windborne insects.',
          },
        ],
        correctAnswer: 'B',
        evidenceParagraph: 'D',
        explanation:
          'Paragraph D states that wheat, rice, and maize "require far greater photon intensity, longer maturation windows, and taller canopy clearances than multi-tier racks can economically accommodate."',
      },
      {
        id: 'vf-q10',
        number: 10,
        type: 'mcq',
        prompt:
          'What is the writer’s overall conclusion regarding the role of vertical farming in global food security?',
        options: [
          {
            code: 'A',
            text: 'It will replace conventional open-field agriculture across developed nations by 2050.',
          },
          {
            code: 'B',
            text: 'It is financially unsustainable regardless of energy or real-estate reforms.',
          },
          {
            code: 'C',
            text: 'It functions best as a complementary urban tier integrated into shared municipal systems.',
          },
          {
            code: 'D',
            text: 'It should be restricted strictly to desert nations lacking freshwater access.',
          },
        ],
        correctAnswer: 'C',
        evidenceParagraph: 'F',
        explanation:
          'Both Paragraph D ("a specialized tier within a hybrid metropolitan food system") and Paragraph F ("embedded within shared energy and real-estate ecosystems... a resilient safeguard") support Option C.',
      },
      {
        id: 'vf-q11',
        number: 11,
        type: 'summary_completion',
        prompt: 'Complete the summary using NO MORE THAN TWO WORDS from the passage.',
        beforeBlank:
          'Rather than operating as standalone buildings, pilot urban farms in Stockholm and Tokyo capture surplus',
        afterBlank:
          'from nearby data centers to warm indoor cultivation rooms during winter.',
        acceptedAnswers: ['thermal energy', 'waste heat'],
        displayAnswer: 'thermal energy',
        evidenceParagraph: 'F',
        explanation:
          'Paragraph F explicitly states that "waste thermal energy from data centers warms winter grow rooms."',
      },
      {
        id: 'vf-q12',
        number: 12,
        type: 'summary_completion',
        prompt: 'Complete the summary using NO MORE THAN TWO WORDS from the passage.',
        beforeBlank: 'In addition,',
        afterBlank:
          'released by commercial bakeries during fermentation is channeled into sealed chambers to boost plant growth.',
        acceptedAnswers: ['carbon dioxide', 'co2'],
        displayAnswer: 'carbon dioxide',
        evidenceParagraph: 'F',
        explanation:
          'Paragraph F notes that "carbon dioxide vented from fermentation processes accelerates plant photosynthesis inside sealed chambers."',
      },
      {
        id: 'vf-q13',
        number: 13,
        type: 'summary_completion',
        prompt: 'Complete the summary using NO MORE THAN TWO WORDS from the passage.',
        beforeBlank: 'Municipalities can also revise',
        afterBlank:
          'so controlled-environment facilities can occupy vacant suburban office parks.',
        acceptedAnswers: ['zoning reforms', 'zoning', 'zoning laws'],
        displayAnswer: 'zoning reforms',
        evidenceParagraph: 'F',
        explanation:
          'Paragraph F states that "zoning reforms that allow controlled-environment farms inside underutilized suburban office parks can lower real-estate costs."',
      },
      {
        id: 'vf-q14',
        number: 14,
        type: 'summary_completion',
        prompt: 'Complete the summary using NO MORE THAN TWO WORDS from the passage.',
        beforeBlank:
          'Previously, high property expenses drove several venture-backed vertical farming companies into',
        afterBlank: '.',
        acceptedAnswers: ['insolvency'],
        displayAnswer: 'insolvency',
        evidenceParagraph: 'F',
        explanation:
          'Paragraph F explains that lowering real-estate costs addresses the burden "that previously forced several venture-backed startups into insolvency."',
      },
    ],
  },
  {
    id: 'neuroplasticity-language',
    shortLabel: 'Passage 2',
    title: 'Cognitive Neuroplasticity in Adult Language Acquisition',
    subtitle:
      'Reassessing the Critical Period Hypothesis through longitudinal neuroimaging and bilingual executive-control studies',
    discipline: 'Cognitive Neuroscience & Applied Linguistics',
    paragraphs: [
      {
        id: 'A',
        text: 'For more than half a century, discussions of second-language learning were dominated by the Critical Period Hypothesis, formulated in 1967 by linguist Eric Lenneberg. Drawing on clinical observations of recovery from childhood brain trauma and studies of congenitally deaf learners exposed late to sign systems, Lenneberg proposed that the human brain possesses a biologically bounded window—closing roughly at puberty—during which native-like grammatical and phonological mastery can emerge effortlessly. Once neural lateralization completes, the traditional model asserted, cortical circuits harden and adult learners are permanently consigned to slower, fragmentary acquisition. While this hypothesis accurately reflected the intuitive observation that young children rarely retain foreign accents, modern neuroimaging has forced cognitive scientists to revise the assumption that adult brains lose structural adaptability.',
      },
      {
        id: 'B',
        text: 'Advances in structural magnetic resonance imaging (MRI) and diffusion tensor imaging have demonstrated that intensive adult language training induces measurable physical remodeling across both gray and white matter. In a landmark Swedish study, young adult military recruits undergoing three months of immersive Arabic, Russian, or Dari instruction exhibited significant cortical thickening in the left inferior frontal gyrus and increased hippocampal volume compared with control cohorts studying medicine at equal intensity. Crucially, recruits who attained the highest proficiency showed the greatest volumetric expansion in the hippocampus—a deep temporal structure central to consolidating novel vocabulary—whereas those who struggled more with pronunciation displayed heightened thickness in motor-speech regions. Parallel white-matter scans further revealed denser myelination along the arcuate fasciculus, the primary fiber tract bridging auditory comprehension and speech production.',
      },
      {
        id: 'C',
        text: 'Rather than viewing adult acquisition as a weakened replica of infant immersion, contemporary neurolinguists emphasize a shift in learning architecture. Children rely heavily on implicit procedural memory systems located in the basal ganglia, absorbing statistical regularities in speech sounds and verb morphology without conscious rule analysis. Adults, by contrast, initially recruit explicit declarative memory networks anchored in the medial temporal lobe to store lexical meanings, irregular conjugations, and syntactic rules. However, longitudinal electroencephalography (EEG) experiments reveal that once adult learners surpass intermediate fluency through sustained communicative practice, their neural signatures gradually converge toward native-like automaticity, displaying the same rapid left-anterior negativity responses to grammatical violations observed in lifelong speakers. This developmental convergence demonstrates that proceduralization remains accessible well into adulthood when exposure is sufficiently rich.',
      },
      {
        id: 'D',
        text: 'Phonology—specifically the fine-grained perception and articulation of non-native speech sounds—remains the domain most sensitive to age of onset. During the first twelve months of life, infants undergo perceptual narrowing: synaptic pruning sharpens sensitivity to the phonetic contrasts of their ambient language while muting distinctions absent from daily input. For an adult learner, native phonetic categories act as perceptual magnets that pull unfamiliar vowels and consonants toward preexisting mental templates, making subtle acoustic boundaries difficult to detect in rapid conversation. Even so, targeted auditory-discrimination training utilizing exaggerated acoustic contrasts and multi-talker voice variability has enabled adult participants to re-establish distinct neural firing patterns for notoriously difficult contrasts, such as the English liquid consonants for native Japanese speakers, demonstrating that phonological constraints are malleable rather than absolute.',
      },
      {
        id: 'E',
        text: 'Beyond linguistic competence itself, managing two active language systems appears to reshape domain-general executive control networks across the lifespan. Functional imaging confirms that both languages remain simultaneously activated in the bilingual mind, even during strictly monolingual conversation or silent reading. Selecting the context-appropriate word while suppressing interference from the competing lexicon continuously recruits the anterior cingulate cortex and dorsolateral prefrontal regions responsible for conflict monitoring and attentional switching. Epidemiological studies across geriatric clinics in Toronto and Hyderabad indicate that lifelong and late-acquired bilinguals alike experience an average four-to-five-year delay in the clinical onset of dementia symptoms compared with matched monolinguals—even when post-mortem scans reveal equivalent levels of underlying brain pathology—a phenomenon researchers attribute to heightened cognitive reserve.',
      },
      {
        id: 'F',
        text: 'These neurobiological findings carry immediate pedagogical implications for adult language classrooms and self-directed study platforms. Because adult neuroplasticity depends on attentional salience, spaced retrieval, and emotionally meaningful interaction rather than passive exposure, rote memorization of isolated word lists yields fragile neural encoding that decays rapidly under communicative pressure. Instruction that alternates explicit grammatical scaffolding with high-variability listening input, immediate corrective feedback, and active spoken production maximizes synaptic consolidation across declarative and procedural pathways alike. Incorporating deliberate rest intervals and sleep cycles between intensive study blocks further stabilizes hippocampal-to-cortical transfer. Ultimately, while biology shapes the pathway through which adults acquire a new tongue, it imposes far fewer rigid ceilings than twentieth-century neuroscience once presumed.',
      },
    ],
    headingList: [
      { code: 'i', text: 'Documented gray- and white-matter growth during intensive adult study' },
      { code: 'ii', text: 'How infant perceptual narrowing complicates adult pronunciation' },
      { code: 'iii', text: 'Revising Lenneberg’s biological cutoff for language mastery' },
      { code: 'iv', text: 'Why genetic mutations explain individual differences in fluency' },
      { code: 'v', text: 'Transitioning from explicit memory networks to automatic processing' },
      { code: 'vi', text: 'Protective executive-function benefits of managing two languages' },
      { code: 'vii', text: 'Evidence-based instructional strategies that harness adult plasticity' },
    ],
    summaryTitle: 'Instructional Design and Adult Neural Consolidation',
    summaryWordLimit: 'NO MORE THAN TWO WORDS',
    questions: [
      {
        id: 'nl-q1',
        number: 1,
        type: 'matching_headings',
        targetParagraph: 'A',
        prompt: 'Choose the most suitable heading for Paragraph A.',
        correctAnswer: 'iii',
        evidenceParagraph: 'A',
        explanation:
          'Paragraph A introduces Eric Lenneberg’s 1967 Critical Period Hypothesis and explains why modern neuroimaging has forced scientists to revise the notion of a hard puberty cutoff.',
      },
      {
        id: 'nl-q2',
        number: 2,
        type: 'matching_headings',
        targetParagraph: 'B',
        prompt: 'Choose the most suitable heading for Paragraph B.',
        correctAnswer: 'i',
        evidenceParagraph: 'B',
        explanation:
          'Paragraph B presents MRI and DTI evidence from the Swedish military study showing physical cortical thickening and hippocampal growth in adult language trainees.',
      },
      {
        id: 'nl-q3',
        number: 3,
        type: 'matching_headings',
        targetParagraph: 'C',
        prompt: 'Choose the most suitable heading for Paragraph C.',
        correctAnswer: 'v',
        evidenceParagraph: 'C',
        explanation:
          'Paragraph C contrasts childhood procedural learning with adult declarative networks and cites EEG evidence that fluent adults eventually transition toward automatic native-like processing.',
      },
      {
        id: 'nl-q4',
        number: 4,
        type: 'matching_headings',
        targetParagraph: 'E',
        prompt: 'Choose the most suitable heading for Paragraph E.',
        correctAnswer: 'vi',
        evidenceParagraph: 'E',
        explanation:
          'Paragraph E describes how suppressing a competing language strengthens executive control regions and builds cognitive reserve that delays clinical dementia symptoms.',
      },
      {
        id: 'nl-q5',
        number: 5,
        type: 'tfng',
        prompt:
          'In the Swedish neuroimaging study, medical students showed the same degree of hippocampal enlargement as military language recruits.',
        correctAnswer: 'FALSE',
        evidenceParagraph: 'B',
        explanation:
          'Paragraph B explicitly states that the language recruits "exhibited significant cortical thickening in the left inferior frontal gyrus and increased hippocampal volume compared with control cohorts studying medicine at equal intensity."',
      },
      {
        id: 'nl-q6',
        number: 6,
        type: 'tfng',
        prompt:
          'EEG research indicates that highly proficient adult learners can eventually develop brain responses to grammatical errors that resemble those of native speakers.',
        correctAnswer: 'TRUE',
        evidenceParagraph: 'C',
        explanation:
          'Paragraph C states that once adult learners surpass intermediate fluency, their neural signatures converge toward native-like automaticity, showing "the same rapid left-anterior negativity responses to grammatical violations observed in lifelong speakers."',
      },
      {
        id: 'nl-q7',
        number: 7,
        type: 'tfng',
        prompt:
          'Adult learners are biologically incapable of retraining their auditory cortex to distinguish unfamiliar foreign consonant contrasts.',
        correctAnswer: 'FALSE',
        evidenceParagraph: 'D',
        explanation:
          'Paragraph D refutes this, noting that targeted auditory-discrimination training with exaggerated acoustic contrasts "enabled adult participants to re-establish distinct neural firing patterns... demonstrating that phonological constraints are malleable rather than absolute."',
      },
      {
        id: 'nl-q8',
        number: 8,
        type: 'tfng',
        prompt:
          'Learning a third language in adulthood produces twice as much cognitive reserve as learning a second language.',
        correctAnswer: 'NOT GIVEN',
        evidenceParagraph: 'E',
        explanation:
          'Paragraph E compares bilinguals (both lifelong and late-acquired) against monolinguals, but provides no data comparing trilingualism with bilingualism.',
      },
      {
        id: 'nl-q9',
        number: 9,
        type: 'mcq',
        prompt:
          'According to Paragraph D, what causes adult learners to misperceive unfamiliar vowels and consonants in a new language?',
        options: [
          {
            code: 'A',
            text: 'An irreversible decline in auditory nerve sensitivity after age twenty.',
          },
          {
            code: 'B',
            text: 'Existing native sound categories pulling foreign sounds toward familiar templates.',
          },
          {
            code: 'C',
            text: 'Over-reliance on hippocampal vocabulary storage during spoken conversation.',
          },
          {
            code: 'D',
            text: 'Insufficient activation of the anterior cingulate cortex during listening.',
          },
        ],
        correctAnswer: 'B',
        evidenceParagraph: 'D',
        explanation:
          'Paragraph D states that "native phonetic categories act as perceptual magnets that pull unfamiliar vowels and consonants toward preexisting mental templates."',
      },
      {
        id: 'nl-q10',
        number: 10,
        type: 'mcq',
        prompt:
          'What surprising observation did geriatric clinic studies in Toronto and Hyderabad uncover regarding bilingual patients?',
        options: [
          {
            code: 'A',
            text: 'Bilingualism completely prevents physical Alzheimer’s plaques from forming in the brain.',
          },
          {
            code: 'B',
            text: 'Only individuals who learned two languages before age six experienced clinical protection.',
          },
          {
            code: 'C',
            text: 'Bilinguals showed delayed dementia symptoms despite having comparable levels of brain pathology.',
          },
          {
            code: 'D',
            text: 'Monolinguals recovered faster from childhood brain trauma than bilinguals.',
          },
        ],
        correctAnswer: 'C',
        evidenceParagraph: 'E',
        explanation:
          'Paragraph E reports a four-to-five-year delay in clinical dementia symptoms for both lifelong and late-acquired bilinguals "even when post-mortem scans reveal equivalent levels of underlying brain pathology."',
      },
      {
        id: 'nl-q11',
        number: 11,
        type: 'summary_completion',
        prompt: 'Complete the summary using NO MORE THAN TWO WORDS from the passage.',
        beforeBlank:
          'Because adult cortical remodeling relies on meaningful engagement and',
        afterBlank:
          ', passively memorizing isolated vocabulary lists produces weak memory traces.',
        acceptedAnswers: ['spaced retrieval', 'attentional salience'],
        displayAnswer: 'spaced retrieval',
        evidenceParagraph: 'F',
        explanation:
          'Paragraph F specifies that adult neuroplasticity "depends on attentional salience, spaced retrieval, and emotionally meaningful interaction rather than passive exposure."',
      },
      {
        id: 'nl-q12',
        number: 12,
        type: 'summary_completion',
        prompt: 'Complete the summary using NO MORE THAN TWO WORDS from the passage.',
        beforeBlank:
          'Effective adult curricula pair explicit',
        afterBlank:
          'with diverse listening exposure and active spoken practice.',
        acceptedAnswers: ['grammatical scaffolding'],
        displayAnswer: 'grammatical scaffolding',
        evidenceParagraph: 'F',
        explanation:
          'Paragraph F recommends "Instruction that alternates explicit grammatical scaffolding with high-variability listening input."',
      },
      {
        id: 'nl-q13',
        number: 13,
        type: 'summary_completion',
        prompt: 'Complete the summary using NO MORE THAN TWO WORDS from the passage.',
        beforeBlank: 'Providing prompt',
        afterBlank:
          'alongside spoken production accelerates neural integration across both memory systems.',
        acceptedAnswers: ['corrective feedback'],
        displayAnswer: 'corrective feedback',
        evidenceParagraph: 'F',
        explanation:
          'Paragraph F highlights "immediate corrective feedback, and active spoken production" to maximize consolidation.',
      },
      {
        id: 'nl-q14',
        number: 14,
        type: 'summary_completion',
        prompt: 'Complete the summary using NO MORE THAN TWO WORDS from the passage.',
        beforeBlank:
          'Together, these methods strengthen',
        afterBlank:
          'across declarative and procedural brain pathways.',
        acceptedAnswers: ['synaptic consolidation'],
        displayAnswer: 'synaptic consolidation',
        evidenceParagraph: 'F',
        explanation:
          'Paragraph F concludes that this instructional blend "maximizes synaptic consolidation across declarative and procedural pathways alike."',
      },
    ],
  },
];
