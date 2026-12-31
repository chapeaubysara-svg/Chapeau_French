import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { seedContent, type Content } from "./data";
import type { L } from "./i18n";

export type Role = "learner" | "teacher" | "admin";
export type Module = "reading" | "listening" | "writing" | "speaking";

export interface Assignment {
  id: string;
  title: L;
  module: Module;
  due: string; // ISO date (yyyy-mm-dd)
  instructions: L;
}

export interface Submission {
  text: string;
  submittedAt: string;
  grade?: number;
  feedback?: string;
}

export interface Session {
  id: string;
  title: L;
  teacher: string;
  start: string; // ISO datetime
  durationMin: number;
  type: "group" | "1:1";
  seats: number;
  booked: boolean;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  level: string;
  cohort: string;
  status: "active" | "suspended";
}

export interface State {
  role: Role;
  assignments: Assignment[];
  submissions: Record<string, Submission>;
  sessions: Session[];
  progress: Record<Module, string[]>;
  drafts: Record<string, string>;
  content: Content;
  users: User[];
}

const day = 24 * 60 * 60 * 1000;

function at(offsetDays: number, hour: number, minute = 0): string {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  d.setHours(hour, minute, 0, 0);
  return d.toISOString();
}

function dateOnly(offsetDays: number): string {
  return new Date(Date.now() + offsetDays * day).toISOString().slice(0, 10);
}

export function uid(prefix: string): string {
  return prefix + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}

function seed(): State {
  return {
    role: "learner",
    assignments: [
      {
        id: "a1",
        title: { en: "Reading: A Saturday in Lyon", ar: "قراءة: يوم سبت في ليون", fr: "Lecture : Un samedi à Lyon" },
        module: "reading",
        due: dateOnly(2),
        instructions: {
          en: "Read the text and complete the three comprehension questions. Paste your score in the box.",
          ar: "اقرأ النص وأجب عن أسئلة الفهم الثلاثة. الصق نتيجتك في الخانة.",
          fr: "Lisez le texte et répondez aux trois questions de compréhension. Collez votre score dans la case.",
        },
      },
      {
        id: "a2",
        title: { en: "Writing: A great weekend", ar: "كتابة: عطلة نهاية أسبوع ناجحة", fr: "Écriture : Un week-end réussi" },
        module: "writing",
        due: dateOnly(5),
        instructions: {
          en: "Write at least 80 words in the passé composé about your last weekend.",
          ar: "اكتب ما لا يقل عن 80 كلمة بالماضي المركّب عن عطلة نهاية الأسبوع الأخيرة.",
          fr: "Écrivez au moins 80 mots au passé composé sur votre dernier week-end.",
        },
      },
      {
        id: "a3",
        title: { en: "Speaking: Order at a restaurant", ar: "محادثة: الطلب في مطعم", fr: "Expression orale : Commander au restaurant" },
        module: "speaking",
        due: dateOnly(7),
        instructions: {
          en: "Record yourself ordering a meal. Write a short note about what you found difficult.",
          ar: "سجّل صوتك وأنت تطلب وجبة. اكتب ملاحظة قصيرة عمّا وجدته صعبًا.",
          fr: "Enregistrez-vous en train de commander un repas. Écrivez une courte note sur ce qui était difficile.",
        },
      },
    ],
    submissions: {},
    sessions: [
      { id: "s1", title: { en: "Beginner conversation (A1)", ar: "محادثة للمبتدئين (A1)", fr: "Conversation débutants (A1)" }, teacher: "Mme Laurent", start: at(1, 18), durationMin: 60, type: "group", seats: 8, booked: false },
      { id: "s2", title: { en: "Grammar: the passé composé (A2)", ar: "القواعد: الماضي المركّب (A2)", fr: "Grammaire : le passé composé (A2)" }, teacher: "M. Dubois", start: at(2, 19), durationMin: 60, type: "group", seats: 10, booked: false },
      { id: "s3", title: { en: "One-to-one meeting", ar: "لقاء فردي", fr: "Entretien individuel" }, teacher: "Mme Laurent", start: at(3, 17, 30), durationMin: 30, type: "1:1", seats: 1, booked: false },
      { id: "s4", title: { en: "Writing workshop (B1)", ar: "ورشة كتابة (B1)", fr: "Atelier d'écriture (B1)" }, teacher: "M. Dubois", start: at(4, 18), durationMin: 90, type: "group", seats: 8, booked: false },
      { id: "s5", title: { en: "Active listening: everyday French", ar: "الاستماع النشط: الفرنسية اليومية", fr: "Écoute active : le français au quotidien" }, teacher: "Mme Laurent", start: at(6, 10), durationMin: 60, type: "group", seats: 12, booked: false },
    ],
    progress: { reading: [], listening: [], writing: [], speaking: [] },
    drafts: {},
    content: seedContent(),
    users: [
      { id: "u1", name: "Demo Learner", email: "learner@example.com", role: "learner", level: "A1", cohort: "A1 Evening", status: "active" },
      { id: "u2", name: "Sara Ahmed", email: "sara@example.com", role: "learner", level: "A2", cohort: "A2 Morning", status: "active" },
      { id: "u3", name: "Omar Khalil", email: "omar@example.com", role: "learner", level: "A1", cohort: "A1 Evening", status: "active" },
      { id: "u4", name: "Mme Laurent", email: "laurent@example.com", role: "teacher", level: "-", cohort: "-", status: "active" },
      { id: "u5", name: "Site Admin", email: "admin@example.com", role: "admin", level: "-", cohort: "-", status: "active" },
    ],
  };
}

const KEY = "atelier-francais:v2";

function load(): State {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return { ...seed(), ...JSON.parse(raw) } as State;
  } catch {
    /* ignore corrupt storage */
  }
  return seed();
}

interface Ctx {
  state: State;
  update: (fn: (s: State) => State) => void;
  reset: () => void;
}

const StoreContext = createContext<Ctx | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<State>(load);

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(state));
  }, [state]);

  const value: Ctx = {
    state,
    update: (fn) => setState((s) => fn(s)),
    reset: () => setState(seed()),
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): Ctx {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}

export function markDone(s: State, module: Module, id: string): State {
  if (s.progress[module].includes(id)) return s;
  return { ...s, progress: { ...s.progress, [module]: [...s.progress[module], id] } };
}

export function countWords(text: string): number {
  return text.trim() ? text.trim().split(/\s+/).length : 0;
}

/** Teachers and admins both manage content in the learner-facing pages. */
export function canManage(role: Role): boolean {
  return role === "teacher" || role === "admin";
}
