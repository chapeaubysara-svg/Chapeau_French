import type { L } from "./i18n";

export type { L };
export type Level = string; // A1, A2, B1, B2, C1 …

export interface Question {
  q: string;
  options: string[];
  answer: number;
}

/** French text being studied: stays in French. Vocabulary glosses are translated. */
export interface Reading {
  id: string;
  level: Level;
  title: string;
  minutes: number;
  text: string[];
  vocab: Record<string, L>;
  questions: Question[];
}

export interface Listening {
  id: string;
  level: Level;
  title: string;
  script: string;
  questions: Question[];
}

export interface WritingPrompt {
  id: string;
  level: Level;
  title: L;
  prompt: L;
  minWords: number;
  rubric: L[];
}

export interface SpeakingPrompt {
  id: string;
  level: Level;
  title: L;
  prompt: L;
  model: string;
}

export interface Content {
  reading: Reading[];
  listening: Listening[];
  writing: WritingPrompt[];
  speaking: SpeakingPrompt[];
}

export function seedContent(): Content {
  return {
    reading: [
      {
        id: "r1",
        level: "A1",
        title: "Un samedi à Lyon",
        minutes: 3,
        text: [
          "Le samedi, Camille se lève à huit heures. Elle prend un café et un croissant. Ensuite, elle va au marché avec sa sœur.",
          "Au marché, elles achètent des tomates, du fromage et du pain. Les vendeurs sont sympathiques. Il fait beau, alors elles mangent dehors.",
        ],
        vocab: {
          marché: { en: "market", ar: "سوق", fr: "lieu où l'on vend des produits" },
          vendeurs: { en: "sellers", ar: "البائعون", fr: "personnes qui vendent" },
          sympathiques: { en: "friendly, nice", ar: "لطيفون", fr: "agréables" },
          dehors: { en: "outside", ar: "في الخارج", fr: "à l'extérieur" },
          croissant: { en: "croissant (a pastry)", ar: "كرواسون (معجّنات)", fr: "viennoiserie en forme de croissant" },
        },
        questions: [
          { q: "À quelle heure Camille se lève-t-elle ?", options: ["À sept heures", "À huit heures", "À neuf heures"], answer: 1 },
          { q: "Avec qui va-t-elle au marché ?", options: ["Avec sa mère", "Avec sa sœur", "Avec un ami"], answer: 1 },
          { q: "Pourquoi mangent-elles dehors ?", options: ["Il fait beau", "Il pleut", "Il fait froid"], answer: 0 },
        ],
      },
      {
        id: "r2",
        level: "A2",
        title: "Un nouveau travail",
        minutes: 4,
        text: [
          "Depuis lundi, Karim travaille dans une agence de voyages à Bordeaux. Il aime son équipe, mais il trouve les journées longues.",
          "Le matin, il répond aux clients et prépare les réservations. L'après-midi, il organise des voyages pour des groupes. Le soir, il est souvent fatigué, mais content.",
        ],
        vocab: {
          agence: { en: "agency", ar: "وكالة", fr: "société de services" },
          équipe: { en: "team", ar: "فريق", fr: "groupe de collègues" },
          réservations: { en: "bookings", ar: "حجوزات", fr: "places retenues à l'avance" },
          fatigué: { en: "tired", ar: "متعب", fr: "qui a besoin de repos" },
          content: { en: "happy, pleased", ar: "سعيد", fr: "heureux" },
        },
        questions: [
          { q: "Où travaille Karim ?", options: ["Dans une école", "Dans une agence de voyages", "Dans un hôtel"], answer: 1 },
          { q: "Que pense-t-il de ses journées ?", options: ["Elles sont courtes", "Elles sont longues", "Elles sont faciles"], answer: 1 },
        ],
      },
      {
        id: "r3",
        level: "B1",
        title: "Le télétravail en France",
        minutes: 5,
        text: [
          "Depuis quelques années, le télétravail s'est largement développé en France. Beaucoup de salariés apprécient de gagner du temps sur les trajets et de mieux organiser leur journée.",
          "Cependant, certains regrettent le contact direct avec leurs collègues. Pour trouver un équilibre, de nombreuses entreprises proposent désormais deux ou trois jours de présence au bureau par semaine.",
        ],
        vocab: {
          télétravail: { en: "remote work", ar: "العمل عن بُعد", fr: "travail à distance" },
          salariés: { en: "employees", ar: "الموظفون", fr: "personnes employées" },
          trajets: { en: "commutes", ar: "التنقّلات", fr: "déplacements" },
          cependant: { en: "however", ar: "ومع ذلك", fr: "mais, pourtant" },
          désormais: { en: "from now on", ar: "من الآن فصاعدًا", fr: "à partir de maintenant" },
        },
        questions: [
          { q: "Quel avantage les salariés apprécient-ils ?", options: ["Un salaire plus élevé", "Gagner du temps sur les trajets", "Moins de réunions"], answer: 1 },
          { q: "Que proposent de nombreuses entreprises ?", options: ["Le télétravail total", "Deux ou trois jours au bureau", "Aucun télétravail"], answer: 1 },
        ],
      },
    ],
    listening: [
      {
        id: "l1",
        level: "A1",
        title: "Au café",
        script: "Bonjour, je voudrais un café et un croissant, s'il vous plaît. Ça fait quatre euros cinquante.",
        questions: [
          { q: "Qu'est-ce que le client commande ?", options: ["Un thé et un gâteau", "Un café et un croissant", "Un jus et du pain"], answer: 1 },
          { q: "Combien ça coûte ?", options: ["3,50 €", "4,50 €", "5,50 €"], answer: 1 },
        ],
      },
      {
        id: "l2",
        level: "A2",
        title: "Un rendez-vous",
        script: "Allô, c'est Sophie. Je ne peux pas venir mardi à quinze heures. Est-ce qu'on peut se voir jeudi matin à dix heures ?",
        questions: [
          { q: "Quel jour Sophie ne peut-elle pas venir ?", options: ["Lundi", "Mardi", "Jeudi"], answer: 1 },
          { q: "Quand propose-t-elle de se voir ?", options: ["Jeudi à dix heures", "Mardi à quinze heures", "Jeudi à quinze heures"], answer: 0 },
        ],
      },
    ],
    writing: [
      {
        id: "w1",
        level: "A1",
        title: { en: "Introduce yourself", ar: "قدّم نفسك", fr: "Présentez-vous" },
        prompt: {
          en: "Write a short text, in French, to introduce yourself: your name, age, city and what you like.",
          ar: "اكتب نصًا قصيرًا بالفرنسية تقدّم فيه نفسك: اسمك وعمرك ومدينتك وما تحبه.",
          fr: "Écrivez un court texte pour vous présenter : votre nom, votre âge, votre ville et ce que vous aimez.",
        },
        minWords: 40,
        rubric: [
          { en: "Suitable vocabulary", ar: "مفردات مناسبة", fr: "Vocabulaire adapté" },
          { en: "Verbs conjugated correctly", ar: "تصريف الأفعال بشكل صحيح", fr: "Verbes conjugués correctement" },
          { en: "Complete sentences", ar: "جمل كاملة", fr: "Phrases complètes" },
          { en: "Spelling", ar: "الإملاء", fr: "Orthographe" },
        ],
      },
      {
        id: "w2",
        level: "A2",
        title: { en: "A great weekend", ar: "عطلة نهاية أسبوع ناجحة", fr: "Un week-end réussi" },
        prompt: {
          en: "Tell us about your last weekend in the passé composé: where did you go, with whom, and what did you do?",
          ar: "احكِ عن عطلة نهاية الأسبوع الأخيرة باستخدام الماضي المركّب (passé composé): إلى أين ذهبت، ومع مَن، وماذا فعلت؟",
          fr: "Racontez votre dernier week-end au passé composé : où êtes-vous allé(e), avec qui, et qu'avez-vous fait ?",
        },
        minWords: 80,
        rubric: [
          { en: "Passé composé", ar: "الماضي المركّب", fr: "Passé composé" },
          { en: "Connectors (puis, ensuite, après)", ar: "أدوات الربط (puis, ensuite, après)", fr: "Connecteurs (puis, ensuite, après)" },
          { en: "Coherence of the text", ar: "تماسك النص", fr: "Cohérence du texte" },
          { en: "Spelling", ar: "الإملاء", fr: "Orthographe" },
        ],
      },
      {
        id: "w3",
        level: "B1",
        title: { en: "A professional email", ar: "رسالة بريد إلكتروني مهنية", fr: "Un e-mail professionnel" },
        prompt: {
          en: "Write an email to a colleague proposing to change the time of a meeting and explaining why.",
          ar: "اكتب رسالة بريد إلكتروني إلى زميل تقترح فيها تغيير موعد اجتماع وتشرح السبب.",
          fr: "Écrivez un e-mail à un collègue pour proposer de changer l'heure d'une réunion et expliquer pourquoi.",
        },
        minWords: 100,
        rubric: [
          { en: "Formal register", ar: "أسلوب رسمي", fr: "Registre formel" },
          { en: "Polite phrases", ar: "عبارات المجاملة", fr: "Formules de politesse" },
          { en: "Clear request", ar: "وضوح الطلب", fr: "Clarté de la demande" },
          { en: "Grammar and spelling", ar: "القواعد والإملاء", fr: "Grammaire et orthographe" },
        ],
      },
    ],
    speaking: [
      {
        id: "s1",
        level: "A1",
        title: { en: "Introduce yourself", ar: "قدّم نفسك", fr: "Se présenter" },
        prompt: {
          en: "Introduce yourself in French in 30 seconds: name, city, job or studies, and one hobby.",
          ar: "قدّم نفسك بالفرنسية في 30 ثانية: الاسم والمدينة والعمل أو الدراسة وهواية واحدة.",
          fr: "Présentez-vous en 30 secondes : nom, ville, travail ou études, et un loisir.",
        },
        model: "Bonjour, je m'appelle Alex. J'habite à Paris. Je suis étudiant. J'aime le football et la musique.",
      },
      {
        id: "s2",
        level: "A2",
        title: { en: "Order at a restaurant", ar: "الطلب في مطعم", fr: "Commander au restaurant" },
        prompt: {
          en: "You are at a restaurant. Order a starter, a main course and a drink, then ask for the bill.",
          ar: "أنت في مطعم. اطلب مقبّلات وطبقًا رئيسيًا ومشروبًا، ثم اطلب الفاتورة.",
          fr: "Vous êtes au restaurant. Commandez une entrée, un plat et une boisson, puis demandez l'addition.",
        },
        model: "Bonjour, je voudrais une soupe, puis le poulet avec des frites, et une eau minérale. L'addition, s'il vous plaît.",
      },
      {
        id: "s3",
        level: "B1",
        title: { en: "Give your opinion", ar: "عبّر عن رأيك", fr: "Donner son opinion" },
        prompt: {
          en: "Say whether you prefer to work from home or at the office, and explain why with two or three reasons.",
          ar: "قل هل تفضّل العمل من المنزل أم من المكتب، واشرح السبب بنقطتين أو ثلاث.",
          fr: "Dites si vous préférez travailler à la maison ou au bureau, et expliquez pourquoi en deux ou trois raisons.",
        },
        model: "Personnellement, je préfère travailler à la maison, parce que je gagne du temps et je suis plus concentré. Cependant, le bureau est utile pour les échanges avec l'équipe.",
      },
    ],
  };
}
