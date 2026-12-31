import { useState } from "react";
import type { L, Level, Listening, Question, Reading, SpeakingPrompt, WritingPrompt } from "../data";
import { useI18n } from "../i18n";
import LocalizedInput from "../LocalizedInput";
import type { Key } from "../locales";
import { uid, useStore, type Module } from "../store";

const LEVELS = ["A1", "A2", "B1", "B2", "C1"];
const SKILLS: { key: Module; label: Key }[] = [
  { key: "reading", label: "nav.reading" },
  { key: "listening", label: "nav.listening" },
  { key: "writing", label: "nav.writing" },
  { key: "speaking", label: "nav.speaking" },
];

/** A flat, form-friendly version of any content item. */
interface Draft {
  id: string;
  level: Level;
  titleFr: string; // reading / listening titles (French)
  titleL: L; // writing / speaking titles (multilingual)
  minutes: number;
  paragraphs: string;
  vocab: string;
  script: string;
  promptL: L;
  minWords: number;
  rubric: { en: string; ar: string; fr: string };
  model: string;
  questions: Question[];
}

const emptyQuestion = (): Question => ({ q: "", options: ["", ""], answer: 0 });

function blank(): Draft {
  return {
    id: "",
    level: "A1",
    titleFr: "",
    titleL: { en: "" },
    minutes: 3,
    paragraphs: "",
    vocab: "",
    script: "",
    promptL: { en: "" },
    minWords: 40,
    rubric: { en: "", ar: "", fr: "" },
    model: "",
    questions: [emptyQuestion()],
  };
}

function toDraft(skill: Module, item: Reading | Listening | WritingPrompt | SpeakingPrompt): Draft {
  const d = { ...blank(), id: item.id, level: item.level };
  if (skill === "reading") {
    const r = item as Reading;
    d.titleFr = r.title;
    d.minutes = r.minutes;
    d.paragraphs = r.text.join("\n\n");
    d.vocab = Object.entries(r.vocab)
      .map(([w, g]) => `${w} = ${g.en} | ${g.ar ?? ""} | ${g.fr ?? ""}`)
      .join("\n");
    d.questions = r.questions.map((q) => ({ ...q, options: [...q.options] }));
  } else if (skill === "listening") {
    const l = item as Listening;
    d.titleFr = l.title;
    d.script = l.script;
    d.questions = l.questions.map((q) => ({ ...q, options: [...q.options] }));
  } else if (skill === "writing") {
    const w = item as WritingPrompt;
    d.titleL = { ...w.title };
    d.promptL = { ...w.prompt };
    d.minWords = w.minWords;
    d.rubric = {
      en: w.rubric.map((r) => r.en).join("\n"),
      ar: w.rubric.map((r) => r.ar ?? "").join("\n"),
      fr: w.rubric.map((r) => r.fr ?? "").join("\n"),
    };
  } else {
    const s = item as SpeakingPrompt;
    d.titleL = { ...s.title };
    d.promptL = { ...s.prompt };
    d.model = s.model;
  }
  return d;
}

function cleanQuestions(qs: Question[]): Question[] {
  return qs
    .map((q) => ({ ...q, q: q.q.trim(), options: q.options.map((o) => o.trim()).filter(Boolean) }))
    .filter((q) => q.q && q.options.length >= 2)
    .map((q) => ({ ...q, answer: Math.min(q.answer, q.options.length - 1) }));
}

/** Returns the finished item, or null when required fields are missing. */
function fromDraft(skill: Module, d: Draft): Reading | Listening | WritingPrompt | SpeakingPrompt | null {
  const id = d.id || uid(skill[0]);
  if (skill === "reading") {
    const text = d.paragraphs.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
    if (!d.titleFr.trim() || !text.length) return null;
    const vocab: Record<string, L> = {};
    for (const line of d.vocab.split("\n")) {
      const [word, rest] = line.split("=");
      if (!word?.trim() || !rest) continue;
      const [en, ar, fr] = rest.split("|").map((x) => x.trim());
      vocab[word.trim()] = { en: en || "", ar: ar || undefined, fr: fr || undefined };
    }
    return { id, level: d.level, title: d.titleFr.trim(), minutes: d.minutes || 3, text, vocab, questions: cleanQuestions(d.questions) };
  }
  if (skill === "listening") {
    if (!d.titleFr.trim() || !d.script.trim()) return null;
    return { id, level: d.level, title: d.titleFr.trim(), script: d.script.trim(), questions: cleanQuestions(d.questions) };
  }
  if (skill === "writing") {
    if (!d.titleL.en.trim() || !d.promptL.en.trim()) return null;
    const en = d.rubric.en.split("\n").map((x) => x.trim());
    const ar = d.rubric.ar.split("\n").map((x) => x.trim());
    const fr = d.rubric.fr.split("\n").map((x) => x.trim());
    const rubric = en.map((e, i) => ({ en: e, ar: ar[i] || undefined, fr: fr[i] || undefined })).filter((r) => r.en);
    return { id, level: d.level, title: d.titleL, prompt: d.promptL, minWords: d.minWords || 40, rubric };
  }
  if (!d.titleL.en.trim() || !d.promptL.en.trim()) return null;
  return { id, level: d.level, title: d.titleL, prompt: d.promptL, model: d.model.trim() };
}

function QuestionsEditor({ value, onChange }: { value: Question[]; onChange: (q: Question[]) => void }) {
  const { t } = useI18n();
  const setQ = (i: number, patch: Partial<Question>) => onChange(value.map((q, qi) => (qi === i ? { ...q, ...patch } : q)));

  return (
    <div className="stack">
      <strong>{t("content.questions")}</strong>
      {value.map((q, qi) => (
        <div key={qi} className="card q-edit" style={{ boxShadow: "none" }}>
          <label htmlFor={`q-${qi}`}>{t("content.question")} {qi + 1}</label>
          <input id={`q-${qi}`} type="text" lang="fr" dir="ltr" value={q.q} onChange={(e) => setQ(qi, { q: e.target.value })} />
          {q.options.map((o, oi) => (
            <div key={oi} className="row" style={{ marginTop: "0.4rem", flexWrap: "nowrap" }}>
              <input
                type="radio"
                name={`ans-${qi}`}
                aria-label={t("content.correct")}
                checked={q.answer === oi}
                onChange={() => setQ(qi, { answer: oi })}
                style={{ width: "auto" }}
              />
              <input
                type="text"
                lang="fr"
                dir="ltr"
                aria-label={`${t("content.option")} ${oi + 1}`}
                value={o}
                onChange={(e) => setQ(qi, { options: q.options.map((x, xi) => (xi === oi ? e.target.value : x)) })}
              />
            </div>
          ))}
          <div className="row" style={{ marginTop: "0.5rem" }}>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => setQ(qi, { options: [...q.options, ""] })}>
              + {t("content.addOption")}
            </button>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => onChange(value.filter((_, i) => i !== qi))}>
              {t("common.delete")}
            </button>
          </div>
        </div>
      ))}
      <div>
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => onChange([...value, emptyQuestion()])}>
          + {t("content.addQuestion")}
        </button>
      </div>
    </div>
  );
}

function Editor({ skill, draft, onSave, onCancel }: { skill: Module; draft: Draft; onSave: (d: Draft) => string | null; onCancel: () => void }) {
  const { t } = useI18n();
  const [d, setD] = useState(draft);
  const [error, setError] = useState(false);
  const patch = (p: Partial<Draft>) => setD((x) => ({ ...x, ...p }));
  const hasQuestions = skill === "reading" || skill === "listening";

  return (
    <form
      className="card stack"
      onSubmit={(e) => {
        e.preventDefault();
        setError(onSave(d) !== null);
      }}
    >
      <p className="muted small" style={{ margin: 0 }}>{t("content.frenchNote")}</p>
      <div className="grid-3">
        <div>
          <label htmlFor="ce-level">{t("common.level")}</label>
          <select id="ce-level" value={d.level} onChange={(e) => patch({ level: e.target.value })}>
            {LEVELS.map((l) => <option key={l}>{l}</option>)}
          </select>
        </div>
        {skill === "reading" && (
          <div>
            <label htmlFor="ce-min">{t("content.minutes")}</label>
            <input id="ce-min" type="number" min={1} value={d.minutes} onChange={(e) => patch({ minutes: Number(e.target.value) })} />
          </div>
        )}
        {skill === "writing" && (
          <div>
            <label htmlFor="ce-words">{t("content.minWords")}</label>
            <input id="ce-words" type="number" min={10} value={d.minWords} onChange={(e) => patch({ minWords: Number(e.target.value) })} />
          </div>
        )}
      </div>

      {(skill === "reading" || skill === "listening") && (
        <div>
          <label htmlFor="ce-title">{t("common.title")} (FR)</label>
          <input id="ce-title" type="text" lang="fr" dir="ltr" value={d.titleFr} onChange={(e) => patch({ titleFr: e.target.value })} />
        </div>
      )}
      {(skill === "writing" || skill === "speaking") && (
        <>
          <LocalizedInput id="ce-ltitle" label={t("common.title")} value={d.titleL} onChange={(v) => patch({ titleL: v })} />
          <LocalizedInput id="ce-prompt" label={t("content.prompt")} value={d.promptL} onChange={(v) => patch({ promptL: v })} multiline />
        </>
      )}

      {skill === "reading" && (
        <>
          <div>
            <label htmlFor="ce-par">{t("content.paragraphs")}</label>
            <textarea id="ce-par" lang="fr" dir="ltr" style={{ minHeight: 140 }} value={d.paragraphs} onChange={(e) => patch({ paragraphs: e.target.value })} />
          </div>
          <div>
            <label htmlFor="ce-voc">{t("content.vocab")}</label>
            <textarea id="ce-voc" dir="auto" style={{ minHeight: 100 }} value={d.vocab} onChange={(e) => patch({ vocab: e.target.value })} />
          </div>
        </>
      )}
      {skill === "listening" && (
        <div>
          <label htmlFor="ce-script">{t("content.script")}</label>
          <textarea id="ce-script" lang="fr" dir="ltr" style={{ minHeight: 100 }} value={d.script} onChange={(e) => patch({ script: e.target.value })} />
        </div>
      )}
      {skill === "speaking" && (
        <div>
          <label htmlFor="ce-model">{t("content.model")}</label>
          <textarea id="ce-model" lang="fr" dir="ltr" style={{ minHeight: 80 }} value={d.model} onChange={(e) => patch({ model: e.target.value })} />
        </div>
      )}
      {skill === "writing" && (
        <fieldset className="loc-field">
          <legend>{t("content.rubric")}</legend>
          {(["en", "ar", "fr"] as const).map((c) => (
            <div key={c}>
              <label htmlFor={`ce-rub-${c}`} className="small">{c === "en" ? "English" : c === "ar" ? "العربية" : "Français"}</label>
              <textarea
                id={`ce-rub-${c}`}
                lang={c}
                dir={c === "ar" ? "rtl" : "ltr"}
                style={{ minHeight: 90 }}
                value={d.rubric[c]}
                onChange={(e) => patch({ rubric: { ...d.rubric, [c]: e.target.value } })}
              />
            </div>
          ))}
        </fieldset>
      )}

      {hasQuestions && <QuestionsEditor value={d.questions} onChange={(q) => patch({ questions: q })} />}

      {error && <p role="alert" style={{ color: "var(--bad)", margin: 0 }}>{t("content.fillAll")}</p>}
      <div className="row">
        <button className="btn btn-accent" type="submit">{t("common.save")}</button>
        <button className="btn btn-ghost" type="button" onClick={onCancel}>{t("common.cancel")}</button>
      </div>
    </form>
  );
}

export default function AdminContent() {
  const { state, update } = useStore();
  const { t, loc } = useI18n();
  const [skill, setSkill] = useState<Module>("reading");
  const [editing, setEditing] = useState<Draft | null>(null);

  const items = state.content[skill] as (Reading | Listening | WritingPrompt | SpeakingPrompt)[];
  const titleOf = (it: Reading | Listening | WritingPrompt | SpeakingPrompt) => loc(it.title as L | string);

  const save = (d: Draft): string | null => {
    const item = fromDraft(skill, d);
    if (!item) return "invalid";
    update((s) => {
      const list = s.content[skill] as { id: string }[];
      const exists = list.some((x) => x.id === item.id);
      const next = exists ? list.map((x) => (x.id === item.id ? item : x)) : [...list, item];
      return { ...s, content: { ...s.content, [skill]: next } };
    });
    setEditing(null);
    return null;
  };

  const remove = (id: string, name: string) => {
    if (!confirm(t("common.deleteConfirm", { name }))) return;
    update((s) => ({ ...s, content: { ...s.content, [skill]: (s.content[skill] as { id: string }[]).filter((x) => x.id !== id) } }));
  };

  return (
    <div className="stack">
      <div className="tabs" role="tablist" aria-label={t("content.skill")}>
        {SKILLS.map((s) => (
          <button
            key={s.key}
            role="tab"
            aria-selected={skill === s.key}
            className={"tab" + (skill === s.key ? " on" : "")}
            onClick={() => {
              setSkill(s.key);
              setEditing(null);
            }}
          >
            {t(s.label)}
          </button>
        ))}
      </div>

      {editing ? (
        <Editor key={editing.id || "new"} skill={skill} draft={editing} onSave={save} onCancel={() => setEditing(null)} />
      ) : (
        <>
          <div>
            <button className="btn btn-accent" onClick={() => setEditing(blank())}>+ {t("content.add")}</button>
          </div>
          {items.length === 0 && <p className="muted">{t("content.empty")}</p>}
          {items.map((it) => (
            <div key={it.id} className="card row between">
              <div>
                <span className="badge"><bdi>{it.level}</bdi></span> <strong>{titleOf(it)}</strong>
              </div>
              <div className="row">
                <button className="btn btn-ghost btn-sm" onClick={() => setEditing(toDraft(skill, it))}>{t("common.edit")}</button>
                <button className="btn btn-ghost btn-sm" onClick={() => remove(it.id, titleOf(it))}>{t("common.delete")}</button>
              </div>
            </div>
          ))}
        </>
      )}
    </div>
  );
}
