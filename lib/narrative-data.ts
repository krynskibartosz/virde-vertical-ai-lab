export type ChapterId =
  | 'ch1'
  | 'ch2'
  | 'ch3'
  | 'ch4'
  | 'ch5'
  | 'ch6'
  | 'ch7';

export type MaturityLevel =
  | 'Produit en développement'
  | 'Démonstration conceptuelle · Données fictives'
  | 'Ambition produit'
  | 'Ambition produit · Scénario illustratif'
  | 'Ambition produit · Flux simulé'
  | 'Recherche long terme';

export type ConstructionPhaseId = 'phase1' | 'phase2' | 'phase3';

export interface NarrativeChapter {
  id: ChapterId;
  number: string;
  navLabel: string;
  title: string;
  subtitle: string;
  maturity: MaturityLevel;
  theme: 'light' | 'dark';
  lead: string;
  paragraphs: string[];
  keyInsight: {
    label: string;
    statement: string;
  };
}

export interface ConstructionPhase {
  id: ConstructionPhaseId;
  code: string;
  title: string;
  timeframe: string;
  progressPercent: number;
  summary: string;
  workers: string;
  equipment: string;
  materials: string;
  observation: string;
  coordinationNote: string;
}

export interface BusinessEstimateLine {
  id: string;
  lot: string;
  designation: string;
  linkedZone: string;
  hotspotId: string;
  budgetEur: number;
  committedEur: number;
  invoicedEur: number;
  status: string;
}

export interface OperationalDocument {
  id: string;
  ref: string;
  type: 'Devis' | 'Bon de commande' | 'Facture' | 'CR Chantier' | 'Plan d’exécution';
  title: string;
  date: string;
  linkedLot: string;
  amountEur?: number;
}

export interface AssemblyLayer {
  id:
    | 'bardage-exterieur'
    | 'ossature'
    | 'isolant'
    | 'frein-vapeur'
    | 'vide-technique'
    | 'parement-interieur';
  order: number;
  name: string;
  material: string;
  thicknessMm: number;
  lambdaWmK: number | null;
  muValue: string;
  role: string;
  docRef: string;
  exampleNote: string;
  colorHex: string;
}

export interface InvestigationStage {
  id: 'constat' | 'analyse' | 'consequences' | 'preparation';
  stepNumber: string;
  title: string;
  sourceDomain: string;
  summary: string;
  evidence: {
    source: string;
    detail: string;
  }[];
  caveat: string;
}

export interface ActionProposal {
  id: string;
  code: string;
  title: string;
  targetSystem: string;
  businessRule: string;
  impactSummary: string;
  ownerRole: string;
}

export interface FutureResearchPillar {
  id: string;
  number: string;
  title: string;
  domain: string;
  description: string;
  horizon: string;
}

export interface BuildingHotspot {
  id: string;
  code: string;
  label: string;
  roomOrElement: string;
  chapterRelevance: ChapterId[];
  worldPosition: [number, number, number];
  svgPosition: [number, number]; // percentage x, y for 2D fallback
  physicalSummary: string;
  operationalLink: string;
  technicalNote: string;
  dataTag: string;
}

export const NARRATIVE_CHAPTERS: NarrativeChapter[] = [
  {
    id: 'ch1',
    number: '01',
    navLabel: 'Le bâti',
    title: 'Le monde physique',
    subtitle: 'Un bâtiment n’est jamais une simple surface sur un tableur.',
    maturity: 'Produit en développement',
    theme: 'light',
    lead: 'Une rénovation contemporaine assemble pierre existante, ossature bois, isolants biosourcés, réseaux hydrauliques et étanchéité à l’air dans un espace contraint.',
    paragraphs: [
      'Derrière la sobriété d’une façade en pierre calcaire prolongée par une extension en bois Douglas et zinc à joint debout, chaque millimètre répond à des lois mécaniques, thermiques et hydriques strictes.',
      'Pourtant, la majorité des entreprises de construction pilotent cette complexité matérielle à travers des fichiers isolés : un devis d’un côté, un planning figé de l’autre, et des plans dispersés sur des messageries.',
      'Virdel part de l’objet réel — la structure, ses strates, ses pièces et ses systèmes internes — afin de bâtir un socle commun où la réalité physique et la gestion d’entreprise se répondent.',
    ],
    keyInsight: {
      label: 'Point de départ',
      statement:
        'Comprendre un chantier commence par rendre lisible la géométrie réelle des ouvrages, leurs interfaces et les réseaux qui les traversent.',
    },
  },
  {
    id: 'ch2',
    number: '02',
    navLabel: 'Chantier',
    title: 'Le chantier vivant',
    subtitle: 'La transformation matérielle, phase après phase.',
    maturity: 'Produit en développement',
    theme: 'light',
    lead: 'Entre l’existant et l’ouvrage livré, le bâtiment traverse des états transitoires où équipes, matériels, matériaux et contraintes d’accès doivent se synchroniser.',
    paragraphs: [
      'Un chantier n’est pas un instantané. L’échafaudage de façade, la livraison des ballots de fibre de bois, le passage des gaines de ventilation double-flux et les relevés au laser s’enchaînent selon un ordre précis.',
      'Une observation terrain — un aplomb hors tolérance, une humidité résiduelle sur la dalle ou un colis manquant — modifie immédiatement la séquence des lots suivants.',
      'En ancrant l’avancement, les ressources mobilisées et les comptes-rendus directement sur les zones du bâtiment, la coordination quitte le registre de l’approximation.',
    ],
    keyInsight: {
      label: 'Continuité terrain',
      statement:
        'Chaque phase relie des tâches, des compagnons, des équipements et des livraisons à une zone précise de l’ouvrage.',
    },
  },
  {
    id: 'ch3',
    number: '03',
    navLabel: 'Gestion',
    title: 'L’entreprise',
    subtitle: 'Relier l’ouvrage physique à la réalité économique et contractuelle.',
    maturity: 'Démonstration conceptuelle · Données fictives',
    theme: 'light',
    lead: 'Chaque mur isolé, chaque réseau posé et chaque journée d’équipe correspond à un engagement client, une commande fournisseur, une facture et une marge prévisionnelle.',
    paragraphs: [
      'Le dirigeant d’une entreprise de travaux doit lire simultanément l’état technique du chantier et son équilibre financier : ce qui a été chiffré au devis, ce qui est engagé en achats, ce qui est facturé et ce qui reste à produire.',
      'Virdel vise à réunir clients, devis, achats, factures, documents d’exécution, planning et dépenses au sein d’un modèle cohérent, où chaque ligne de gestion renvoie à la partie d’ouvrage qu’elle finance.',
    ],
    keyInsight: {
      label: 'Cohérence économique',
      statement:
        'La rentabilité d’un projet ne se découvre pas à la clôture comptable ; elle se lit au fil de l’exécution, lot par lot.',
    },
  },
  {
    id: 'ch4',
    number: '04',
    navLabel: 'Savoir',
    title: 'Le savoir constructif',
    subtitle: 'Explorer une paroi couche par couche et relier la technique aux décisions.',
    maturity: 'Ambition produit',
    theme: 'light',
    lead: 'Un complexe de mur à ossature bois ne se résume pas à un prix au mètre carré. Sa performance dépend de l’ordre exact de ses strates, de leurs résistances thermiques et de leur perméance à la vapeur d’eau.',
    paragraphs: [
      'Structurer le savoir constructif consiste à associer chaque assemblage à ses matériaux, ses caractéristiques physiques, ses points singuliers et sa documentation de référence.',
      'Lorsque l’entreprise consulte un détail d’exécution ou prépare une variante fournisseur, ces connaissances structurées éclairent les arbitrages sans jamais se substituer aux études réglementaires ni à la responsabilité du maître d’œuvre.',
    ],
    keyInsight: {
      label: 'Distinction essentielle',
      statement:
        'Les valeurs affichées ci-dessous constituent un exemple pédagogique illustré ; elles ne valent pas prescription technique ni note de calcul réglementaire.',
    },
  },
  {
    id: 'ch5',
    number: '05',
    navLabel: 'Intelligence',
    title: 'L’intelligence opérationnelle',
    subtitle: 'Relier les indices dispersés avant qu’un incident ne désorganise le chantier.',
    maturity: 'Ambition produit · Scénario illustratif',
    theme: 'dark',
    lead: 'Plutôt qu’un assistant générique déconnecté du réel, l’ambition de Virdel porte sur des capacités d’intelligence spécialisées capables de croiser observations terrain, documents, planning, données financières et savoir constructif.',
    paragraphs: [
      'Prenons un cas concret de rénovation : lors de la phase d’enveloppe, une livraison partielle de membrane frein-vapeur hygrovariable laisse la jonction toiture-façade nord-est ouverte à cinq jours de l’intervention prévue du lot plâtrerie.',
      'Un système d’intelligence spécialisé ne décide pas à la place du conducteur de travaux. Il recoupe le bon de livraison, le constat photo, les règles de continuité à l’air de la paroi et le planning des lots pour documenter les conséquences et préparer un dossier de décision vérifiable.',
    ],
    keyInsight: {
      label: 'Principe de sobriété',
      statement:
        'L’intelligence éclaire, vérifie et prépare. Elle n’est ni infaillible ni dépositaire de l’autorité opérationnelle.',
    },
  },
  {
    id: 'ch6',
    number: '06',
    navLabel: 'Action',
    title: 'De la compréhension à l’action autorisée',
    subtitle: 'Responsabilité humaine, règles métier fiables et traçabilité complète.',
    maturity: 'Ambition produit · Flux simulé',
    theme: 'light',
    lead: 'Comprendre un écart ne suffit pas : encore faut-il le traduire en décisions propres — décaler une intervention, émettre une commande complémentaire ou formaliser un compte-rendu — sans briser la chaîne de responsabilité.',
    paragraphs: [
      'Dans la vision Virdel, toute action ayant un effet contractuel, financier ou technique reste soumise à des règles métier déterministes et à une validation humaine explicite.',
      'Chaque décision validée s’inscrit dans un journal horodaté reliant le constat d’origine, la règle appliquée, le signataire et l’impact sur les engagements du chantier.',
    ],
    keyInsight: {
      label: 'Gouvernance explicite',
      statement:
        'L’automatisation sert la continuité administrative ; le jugement professionnel et la signature restent humains.',
    },
  },
  {
    id: 'ch7',
    number: '07',
    navLabel: 'Futur',
    title: 'L’horizon de l’intelligence physique',
    subtitle: 'Recherche long terme et vision produit exploratoire.',
    maturity: 'Recherche long terme',
    theme: 'dark',
    lead: 'À plus long terme, Virdel explore la convergence entre compréhension spatiale du bâti, physique du bâtiment, suivi matière et capacités d’analyse spécialisées.',
    paragraphs: [
      'Ce chapitre relève explicitement de la recherche prospective et de la vision produit long terme. Ces capacités ne sont pas disponibles aujourd’hui : elles dessinent la direction vers laquelle convergent nos travaux d’architecture logicielle.',
      'L’ambition est de permettre aux entreprises de construction de passer d’une gestion fragmentée à une compréhension continue de l’ouvrage — de sa conception à sa vie en œuvre.',
    ],
    keyInsight: {
      label: 'Ambition long terme',
      statement:
        'Construire un système cohérent où la matière, le savoir technique et la conduite d’entreprise partagent enfin le même langage.',
    },
  },
];

export const CONSTRUCTION_PHASES: ConstructionPhase[] = [
  {
    id: 'phase1',
    code: 'Phase 01',
    title: 'Curage, reprises en sous-œuvre et structure',
    timeframe: 'Semaines 01 à 06 · Scénario fictif',
    progressPercent: 32,
    summary:
      'Ouverture de la liaison entre le bâti pierre existant et l’extension, pose de la poutre métallique HEA 220 et levage de l’ossature bois Douglas.',
    workers: '4 compagnons gros œuvre & charpente · 1 conducteur de travaux',
    equipment: 'Étaiement lourd, niveau laser rotatif, échafaudage de pied façade est',
    materials: 'Béton bas-carbone C25/30, profilé acier HEA 220, bois Douglas C24',
    observation:
      'Relevé d’aplomb sur pignon pierre existant : faux-aplomb de 18 mm repris par calage structurel avant fixation de la lisse murale.',
    coordinationNote:
      'Validation de l’altitude finie du plancher R+1 transmise au menuisier pour fabrication de l’escalier quart-tournant.',
  },
  {
    id: 'phase2',
    code: 'Phase 02',
    title: 'Hors d’eau, enveloppe isolante et réseaux techniques',
    timeframe: 'Semaines 07 à 14 · Scénario fictif',
    progressPercent: 68,
    summary:
      'Couverture zinc à joint debout, pose de l’isolation fibre de bois 140 mm, déploiement de la ventilation double-flux et des boucles plancher chauffant.',
    workers: '2 couvreurs-zingueurs · 2 chauffagistes-électriciens · 2 charpentiers',
    equipment: 'Plieuse de chantier, sertisseuse multicouche, testeur d’étanchéité',
    materials: 'Zinc quartz 0,7 mm, fibre de bois haute densité, gaines galva Ø125, tubes PER',
    observation:
      'Rupture temporaire sur 1 rouleau de membrane frein-vapeur hygrovariable en jonction nord-est : point suivi en coordination plâtrerie.',
    coordinationNote:
      'Passage des réseaux en vide technique validé avant fermeture des parements BA13.',
  },
  {
    id: 'phase3',
    code: 'Phase 03',
    title: 'Second œuvre, parements et mise en service',
    timeframe: 'Semaines 15 à 22 · Scénario fictif',
    progressPercent: 94,
    summary:
      'Cloisons et doublages plâtre, parquet chêne massif sur chape fluide, pose de l’escalier acier-bois, réglages pompe à chaleur et équilibrage VMC.',
    workers: '3 plaquistes-peintres · 2 menuisiers agenceurs · 1 technicien CVC',
    equipment: 'Ponceuse aspirante, anémomètre à fil chaud, caméra thermique de contrôle',
    materials: 'Plaques BA13 acoustiques, parquet chêne huilé, enduit chaux-sable',
    observation:
      'Contrôle des débits de soufflage VMC conforme aux fiches de mise au point ; levée des réserves mineures en mezzanine.',
    coordinationNote:
      'Constitution du dossier des ouvrages exécutés (DOE) indexé par pièce et par équipement.',
  },
];

export const BUSINESS_ESTIMATE_LINES: BusinessEstimateLine[] = [
  {
    id: 'lot-01',
    lot: 'Lot 01 · Gros œuvre & Structure',
    designation: 'Reprise pignon pierre, poutre HEA 220 et dalle extension',
    linkedZone: 'Structure porteuse RDC',
    hotspotId: 'hs-structure',
    budgetEur: 48600,
    committedEur: 46200,
    invoicedEur: 48600,
    status: 'Exécuté · Facturé 100 %',
  },
  {
    id: 'lot-02',
    lot: 'Lot 02 · Charpente & Enveloppe bois',
    designation: 'Ossature Douglas 145 mm, isolant fibre de bois et bardage',
    linkedZone: 'Façade Nord-Est',
    hotspotId: 'hs-envelope',
    budgetEur: 62400,
    committedEur: 55100,
    invoicedEur: 43680,
    status: 'En cours · 70 % avancé',
  },
  {
    id: 'lot-03',
    lot: 'Lot 03 · Couverture Zinc',
    designation: 'Couverture joint debout quartz, fenêtre de toit et zinguerie',
    linkedZone: 'Toiture extension R+1',
    hotspotId: 'hs-roof',
    budgetEur: 34200,
    committedEur: 31800,
    invoicedEur: 27360,
    status: 'En cours · 80 % avancé',
  },
  {
    id: 'lot-04',
    lot: 'Lot 04 · CVC, Plomberie & Électricité',
    designation: 'Pompe à chaleur air/eau, plancher chauffant, VMC double-flux',
    linkedZone: 'Local technique & Réseaux',
    hotspotId: 'hs-mep',
    budgetEur: 41800,
    committedEur: 34900,
    invoicedEur: 25080,
    status: 'Pose réseaux · 60 %',
  },
  {
    id: 'lot-05',
    lot: 'Lot 05 · Second œuvre & Menuiserie',
    designation: 'Doublages BA13, escalier acier-chêne, parquet et finitions',
    linkedZone: 'Atelier RDC & Mezzanine',
    hotspotId: 'hs-interior',
    budgetEur: 51500,
    committedEur: 29400,
    invoicedEur: 15450,
    status: 'Planifié · Acompte versé',
  },
];

export const OPERATIONAL_DOCUMENTS: OperationalDocument[] = [
  {
    id: 'doc-1',
    ref: 'DEV-2026-041',
    type: 'Devis',
    title: 'Marché global — Rénovation & Extension Maison Atelier (Client fictif : SCI Verrière)',
    date: '14 janv. 2026',
    linkedLot: 'Tous lots (01 à 05)',
    amountEur: 238500,
  },
  {
    id: 'doc-2',
    ref: 'BDC-2026-118',
    type: 'Bon de commande',
    title: 'Fourniture panneaux fibre de bois 140 mm et rouleaux frein-vapeur',
    date: '19 févr. 2026',
    linkedLot: 'Lot 02 · Enveloppe bois',
    amountEur: 14820,
  },
  {
    id: 'doc-3',
    ref: 'FAC-SIT-03',
    type: 'Facture',
    title: 'Situation de travaux n° 3 — Avancement hors d’eau et réseaux primaires',
    date: '27 mars 2026',
    linkedLot: 'Lots 01, 02, 03, 04',
    amountEur: 64250,
  },
  {
    id: 'doc-4',
    ref: 'CR-CH-09',
    type: 'CR Chantier',
    title: 'Visite hebdomadaire — Constat manque rouleau membrane en jonction nord-est',
    date: '02 avr. 2026',
    linkedLot: 'Lot 02 & Lot 05',
  },
  {
    id: 'doc-5',
    ref: 'EXE-DET-04',
    type: 'Plan d’exécution',
    title: 'Coupe verticale jonction toiture zinc / façade ossature bois',
    date: '08 févr. 2026',
    linkedLot: 'Lot 02 & Lot 03',
  },
];

export const ASSEMBLY_LAYERS: AssemblyLayer[] = [
  {
    id: 'bardage-exterieur',
    order: 1,
    name: 'Bardage Douglas & lame d’air ventilée',
    material: 'Mélèze / Douglas hors aubier 22 mm + tasseaux 27 mm + pare-pluie HPV',
    thicknessMm: 49,
    lambdaWmK: null,
    muValue: 'Sd ≈ 0,03 m (écran HPV)',
    role: 'Protection contre la pluie battante, drainage ventilé et pérennité de façade.',
    docRef: 'Réf. illustrative · Fiche façade bois ventilée',
    exampleNote:
      'La lame d’air ventilée n’entre pas dans le calcul de résistance thermique principale mais protège l’isolant des infiltrations.',
    colorHex: '#B88B5A',
  },
  {
    id: 'ossature',
    order: 2,
    name: 'Structure ossature bois porteuse',
    material: 'Montants bois Douglas massif classe C24 (45 × 145 mm, entraxe 600 mm)',
    thicknessMm: 145,
    lambdaWmK: 0.13,
    muValue: 'μ ≈ 50',
    role: 'Reprise des charges verticales de toiture et contreventement par panneau OSB intérieur.',
    docRef: 'Réf. illustrative · Carnet de détails structure',
    exampleNote:
      'Épaisseur partagée avec l’isolant entre montants ; le pont thermique structurel intégré est à vérifier par calcul thermique.',
    colorHex: '#C99B63',
  },
  {
    id: 'isolant',
    order: 3,
    name: 'Isolant fibre de bois haute densité',
    material: 'Panneaux semi-rigides fibre de bois 55 kg/m³ (entre montants)',
    thicknessMm: 140,
    lambdaWmK: 0.038,
    muValue: 'μ ≈ 5',
    role: 'Isolation thermique hivernale, déphasage estival et absorption acoustique.',
    docRef: 'Réf. illustrative · Fiche matériau biosourcé',
    exampleNote:
      'Exemple pédagogique : 140 mm à λ = 0,038 W/(m·K) apporte environ R = 3,68 m²·K/W hors correction de l’ossature.',
    colorHex: '#8C6D46',
  },
  {
    id: 'frein-vapeur',
    order: 4,
    name: 'Membrane frein-vapeur hygrovariable',
    material: 'Membrane continue collée en périphérie et raccordée aux menuiseries',
    thicknessMm: 1,
    lambdaWmK: null,
    muValue: 'Sd variable 0,25 à 25 m',
    role: 'Étanchéité à l’air de l’enveloppe et régulation de la diffusion de vapeur d’eau.',
    docRef: 'Réf. illustrative · Détail continuité d’étanchéité',
    exampleNote:
      'Toute discontinuité en jonction toiture-mur expose l’isolant à un risque de condensation interne.',
    colorHex: '#2C5282',
  },
  {
    id: 'vide-technique',
    order: 5,
    name: 'Vide technique & complément isolant',
    material: 'Tasseaux horizontaux 45 mm + laine de bois 40 mm + gaines électriques',
    thicknessMm: 45,
    lambdaWmK: 0.038,
    muValue: 'μ ≈ 5',
    role: 'Passage protégé des fourreaux électriques et boîtiers sans percer la membrane frein-vapeur.',
    docRef: 'Réf. illustrative · Interface lot Électricité / Enveloppe',
    exampleNote:
      'Préserve l’intégrité du frein-vapeur tout en ajoutant environ R = 1,05 m²·K/W sur le complexe.',
    colorHex: '#64748B',
  },
  {
    id: 'parement-interieur',
    order: 6,
    name: 'Parement intérieur plaque de plâtre',
    material: 'Plaque de plâtre BA13 haute dureté sur ossature, joints bandes armées',
    thicknessMm: 13,
    lambdaWmK: 0.25,
    muValue: 'μ ≈ 10',
    role: 'Finition intérieure, protection au feu et support des revêtements muraux.',
    docRef: 'Réf. illustrative · Finition intérieure R+1',
    exampleNote:
      'Fermeture conditionnée au contrôle préalable de l’étanchéité à l’air et des passages de réseaux.',
    colorHex: '#E5E7EB',
  },
];

export const INVESTIGATION_STAGES: InvestigationStage[] = [
  {
    id: 'constat',
    stepNumber: '01',
    title: 'Constat terrain et anomalie de livraison',
    sourceDomain: 'Chantier · Réception matériel',
    summary:
      'Le compte-rendu de visite CR-CH-09 signale que 14 m² de jonction toiture / façade nord-est restent dépourvus de membrane frein-vapeur suite à une livraison partielle du bon BDC-2026-118.',
    evidence: [
      {
        source: 'Bon de livraison BL-442 (fictif)',
        detail: '2 rouleaux reçus sur 3 commandés ; reliquat annoncé sous 6 jours ouvrés.',
      },
      {
        source: 'Relevé zone Façade Nord-Est R+1',
        detail: 'Isolant fibre de bois posé mais non recouvert sur la travée de jonction.',
      },
    ],
    caveat:
      'Information extraite des relevés saisis sur le chantier ; à confirmer visuellement par le conducteur de travaux.',
  },
  {
    id: 'analyse',
    stepNumber: '02',
    title: 'Croisement savoir constructif et plan d’exécution',
    sourceDomain: 'Savoir constructif · Détail EXE-DET-04',
    summary:
      'Le croisement avec la coupe d’exécution indique que le parement BA13 du lot 05 ne peut pas être posé avant la continuité complète du frein-vapeur et son raccord adhésif en sous-face de toiture.',
    evidence: [
      {
        source: 'Détail EXE-DET-04',
        detail: 'Continuité obligatoire de la membrane entre rampant zinc et mur ossature bois.',
      },
      {
        source: 'Prérequis lot Plâtrerie',
        detail: 'Pose des tasseaux vide technique bloquée sur la zone tant que la membrane n’est pas contrôlée.',
      },
    ],
    caveat:
      'Analyse fondée sur les documents de projet indexés ; ne remplace pas la validation du bureau d’études thermique.',
  },
  {
    id: 'consequences',
    stepNumber: '03',
    title: 'Évaluation des conséquences planning et financières',
    sourceDomain: 'Planning · Gestion financière',
    summary:
      'Maintenir l’équipe plâtrerie lundi sur la zone R+1 entraînerait une immobilisation estimée à 1,5 journée ou une reprise coûteuse après fermeture prématurée.',
    evidence: [
      {
        source: 'Planning Lot 05 (fictif)',
        detail: 'Intervention plaquiste prévue à J+4 sur le R+1, soit 2 jours avant le reliquat fournisseur initial.',
      },
      {
        source: 'Impact marge prévisionnelle',
        detail: 'Déplacement improductif estimé à 1 140 € HT ; commande de dépannage local estimée à +185 € HT.',
      },
    ],
    caveat:
      'Estimations calculées à partir des taux horaires paramétrés par l’entreprise (scénario de démonstration).',
  },
  {
    id: 'preparation',
    stepNumber: '04',
    title: 'Préparation d’un dossier de décision vérifiable',
    sourceDomain: 'Coordination · Proposition structurée',
    summary:
      'Deux options documentées sont assemblées pour arbitrage humain : approvisionnement local d’un rouleau compatible ou inversion de séquence plaquiste (démarrage par le RDC Atelier pendant 48 h).',
    evidence: [
      {
        source: 'Option A — Dépannage négoce (18 km)',
        detail: 'Référence compatible en stock à vérifier par téléphone ; surcoût matière limité à 185 € HT, zéro décalage planning.',
      },
      {
        source: 'Option B — Inversion de séquence',
        detail: 'Affectation lot 05 sur les cloisons RDC prêtes (réseaux validés) pendant 2 jours ; surcoût nul.',
      },
    ],
    caveat:
      'Aucune commande ni notification n’est envoyée automatiquement sans validation explicite du responsable.',
  },
];

export const ACTION_PROPOSALS: ActionProposal[] = [
  {
    id: 'act-seq',
    code: 'OS-2026-014',
    title: 'Inverser la séquence Lot 05 : démarrer par le RDC Atelier pendant 48 h',
    targetSystem: 'Planning chantier · Feuille de route équipe Plâtrerie',
    businessRule: 'Règle R-COORD-04 : Bascule de zone autorisée si réseaux préalables validés (RDC validé le 31/03).',
    impactSummary: '0 jour de retard global · Préserve 1 140 € HT de marge prévisionnelle',
    ownerRole: 'Conducteur de travaux',
  },
  {
    id: 'act-po',
    code: 'CMD-2026-129',
    title: 'Émettre une commande de dépannage (1 rouleau frein-vapeur 75 m²)',
    targetSystem: 'Achats · Engagement fournisseur & suivi livraison',
    businessRule: 'Règle R-ACHAT-02 : Dépassement budget lot < 500 € HT soumis à validation conducteur de travaux.',
    impactSummary: '+185 € HT sur Lot 02 · Sécurise la fermeture jonction Nord-Est avant vendredi',
    ownerRole: 'Direction travaux / Achats',
  },
  {
    id: 'act-cr',
    code: 'TRA-2026-09B',
    title: 'Consigner le point d’arrêt étanchéité dans le journal d’exécution',
    targetSystem: 'Dossier chantier · Traçabilité qualité & DOE',
    businessRule: 'Règle R-QUAL-01 : Tout point d’arrêt enveloppe exige photo géolocalisée avant fermeture.',
    impactSummary: 'Preuve opposable archivée sur la zone Façade Nord-Est R+1',
    ownerRole: 'Chef de chantier',
  },
];

export const FUTURE_RESEARCH_PILLARS: FutureResearchPillar[] = [
  {
    id: 'spatial',
    number: '01',
    title: 'Compréhension spatiale continue',
    domain: 'Vision & géométrie',
    description:
      'Recaler automatiquement relevés photographiques, nuages de points légers et plans d’exécution afin de comparer l’ouvrage tel que construit à l’ouvrage prévu.',
    horizon: 'Recherche exploratoire',
  },
  {
    id: 'twins',
    number: '02',
    title: 'Représentations numériques vivantes',
    domain: 'Jumeaux numériques sobres',
    description:
      'Des modèles légers et exploitables par les PME du bâtiment — loin des maquettes lourdes inaccessibles sur chantier — reliés à l’historique des interventions.',
    horizon: 'Vision produit long terme',
  },
  {
    id: 'sensors',
    number: '03',
    title: 'Capteurs et physique du bâtiment',
    domain: 'Hygrométrie, thermique & structure',
    description:
      'Relier ponctuellement des mesures physiques (séchage de chape, hygrométrie de paroi biosourcée, débits de ventilation) aux règles de mise en œuvre.',
    horizon: 'Recherche exploratoire',
  },
  {
    id: 'materials',
    number: '04',
    title: 'Traçabilité matière et réemploi',
    domain: 'Cycle de vie & stocks',
    description:
      'Suivre l’origine, les quantités réelles posées et les caractéristiques techniques des matériaux afin de faciliter la maintenance et le futur réemploi.',
    horizon: 'Vision produit long terme',
  },
  {
    id: 'simulation',
    number: '05',
    title: 'Simulation d’impacts opérationnels',
    domain: 'Scénarios coût / délai / technique',
    description:
      'Tester avant exécution les conséquences d’une variante matériau ou d’un aléa climatique sur le planning, la trésorerie et la performance de l’enveloppe.',
    horizon: 'Recherche exploratoire',
  },
  {
    id: 'agents',
    number: '06',
    title: 'Capacités d’intelligence spécialisées',
    domain: 'Aide à la préparation & contrôle',
    description:
      'Des outils d’analyse dédiés à des tâches bornées — vérification de cohérence documentaire, préparation de situations, veille sur les points singuliers — toujours sous contrôle humain.',
    horizon: 'Vision produit long terme',
  },
];

export const BUILDING_HOTSPOTS: BuildingHotspot[] = [
  {
    id: 'hs-structure',
    code: '01',
    label: 'Liaison pierre / acier HEA',
    roomOrElement: 'Structure porteuse RDC',
    chapterRelevance: ['ch1', 'ch2', 'ch3'],
    worldPosition: [-1.1, 2.35, 0.2],
    svgPosition: [34, 52],
    physicalSummary:
      'Ouverture dans le mur porteur en pierre calcaire reprise par un profilé métallique HEA 220 sur sommiers béton armé.',
    operationalLink:
      'Lot 01 · Gros œuvre — 48 600 € HT facturés à 100 % (donnée fictive).',
    technicalNote:
      'Point d’interface majeur entre l’existant maçonné et le plancher de l’extension bois.',
    dataTag: 'Structure · Existant / Neuf',
  },
  {
    id: 'hs-envelope',
    code: '02',
    label: 'Paroi ossature bois Nord-Est',
    roomOrElement: 'Complexe isolant 6 couches',
    chapterRelevance: ['ch1', 'ch4', 'ch5', 'ch6'],
    worldPosition: [2.85, 2.55, -0.45],
    svgPosition: [74, 46],
    physicalSummary:
      'Mur à ossature bois Douglas 145 mm isolé en fibre de bois haute densité, membrane frein-vapeur hygrovariable et bardage ventilé.',
    operationalLink:
      'Lot 02 · Enveloppe bois — 70 % exécuté · Point d’attention livraison membrane (scénario fictif).',
    technicalNote:
      'Assemble 6 strates fonctionnelles explorables en vue éclatée au Chapitre 04.',
    dataTag: 'Enveloppe · 6 strates',
  },
  {
    id: 'hs-roof',
    code: '03',
    label: 'Jonction toiture zinc / façade',
    roomOrElement: 'Point singulier R+1 Nord-Est',
    chapterRelevance: ['ch1', 'ch4', 'ch5', 'ch6', 'ch7'],
    worldPosition: [2.45, 4.35, -0.35],
    svgPosition: [69, 25],
    physicalSummary:
      'Couverture zinc quartz à joint debout sur chevrons porteurs, écran sous-toiture HPV et continuité du frein-vapeur en rive.',
    operationalLink:
      'Sujet de l’enquête opérationnelle (Chapitre 05) et de la validation humaine (Chapitre 06).',
    technicalNote:
      'Zone critique vis-à-vis de l’étanchéité à l’air et des transferts hygrothermiques.',
    dataTag: 'Point singulier · Enquête Ch. 05',
  },
  {
    id: 'hs-mep',
    code: '04',
    label: 'Local technique & réseaux',
    roomOrElement: 'Pompe à chaleur, VMC & collecteurs',
    chapterRelevance: ['ch1', 'ch2', 'ch3', 'ch7'],
    worldPosition: [-2.15, 1.25, -1.1],
    svgPosition: [22, 68],
    physicalSummary:
      'Centralisation de la pompe à chaleur air/eau, des collecteurs plancher chauffant et du caisson de ventilation double-flux.',
    operationalLink:
      'Lot 04 · CVC & Électricité — 41 800 € HT budgétés, 60 % posé (donnée fictive).',
    technicalNote:
      'Réseaux distribués dans le faux-plafond technique et le vide de doublage sans percement d’enveloppe.',
    dataTag: 'Réseaux · CVC & Électricité',
  },
  {
    id: 'hs-site',
    code: '05',
    label: 'Zone chantier & échafaudage',
    roomOrElement: 'Façade Est & aire de stockage',
    chapterRelevance: ['ch2'],
    worldPosition: [3.95, 1.65, 1.35],
    svgPosition: [86, 64],
    physicalSummary:
      'Échafaudage de pied sécurisé, palettes de fibre de bois bâchées et niveau laser de référence altimétrique.',
    operationalLink:
      'Suivi d’approvisionnement, location matériel et observations hebdomadaires de sécurité.',
    technicalNote:
      'Visible principalement pendant les phases actives de chantier (Chapitre 02).',
    dataTag: 'Chantier · Logistique',
  },
  {
    id: 'hs-interior',
    code: '06',
    label: 'Atelier RDC & escalier',
    roomOrElement: 'Volume séjour / mezzanine',
    chapterRelevance: ['ch1', 'ch3', 'ch6'],
    worldPosition: [0.55, 1.15, 0.95],
    svgPosition: [52, 66],
    physicalSummary:
      'Volume principal en double hauteur partielle reliant l’ancien corps en pierre à la baie vitrée de l’extension bois.',
    operationalLink:
      'Zone de repli proposée pour la séquence Lot 05 Plâtrerie (Option B, Chapitres 05 & 06).',
    technicalNote:
      'Chape fluide sur plancher chauffant et limon acier avec marches en chêne massif.',
    dataTag: 'Second œuvre · Zone RDC',
  },
];
