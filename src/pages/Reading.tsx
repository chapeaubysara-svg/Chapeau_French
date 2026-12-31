import { useState } from "react";
import { PageHead } from "../Icons";
import { useI18n } from "../i18n";
import { markDone, useStore } from "../store";
import Quiz from "./Quiz";

export default function ReadingPage() {
  const { state, update } = useStore();
  const { t, loc } = useI18n();
  const items = state.content.reading;
  const [id, setId] = useState(items[0]?.id ?? "");
  const [gloss, setGloss] = useState<string | null>(null);
  const r = items.find((x) => x.id === id) ?? items[0];

  if (!r) return <PageHead icon="reading" title={t("nav.reading")} sub={t("content.empty")} />;

  const renderParagraph = (p: string) =>
    p.split(/(\s+)/).map((tok, i) => {
      const clean = tok.replace(/[.,;:!?]/g, "").toLowerCase();
      const key = Object.keys(r.vocab).find((k) => k.toLowerCase() === clean);
      if (key) {
        return (
          <button key={i} className="word" onClick={() => setGloss(key)}>
            {tok}
          </button>
        );
      }
      return <span key={i}>{tok}</span>;
    });

  return (
    <div className="stack">
      <PageHead icon="reading" title={t("nav.reading")} sub={t("reading.sub")} />
      <div className="tabs">
        {items.map((x) => (
          <button
            key={x.id}
            className={"tab" + (x.id === r.id ? " on" : "")}
            onClick={() => {
              setId(x.id);
              setGloss(null);
            }}
          >
            <bdi>{x.level}</bdi> · <bdi lang="fr">{x.title}</bdi> {state.progress.reading.includes(x.id) ? "✓" : ""}
          </button>
        ))}
      </div>

      <div className="card">
        <div className="row between">
          <h2 style={{ margin: 0 }} lang="fr" dir="ltr" className="fr-text">{r.title}</h2>
          <span className="badge"><bdi>{r.level} · {r.minutes} {t("unit.min")}</bdi></span>
        </div>
        <div className="reading-text fr-text" lang="fr" dir="ltr" style={{ marginTop: "1rem" }}>
          {r.text.map((p, i) => <p key={i}>{renderParagraph(p)}</p>)}
        </div>
        <div aria-live="polite" style={{ minHeight: "2.5rem" }}>
          {gloss ? (
            <span className="gloss"><strong lang="fr">{gloss}</strong> — {loc(r.vocab[gloss])}</span>
          ) : (
            <span className="muted small">{t("reading.hint")}</span>
          )}
        </div>
      </div>

      <div className="card">
        <h3>{t("reading.questions")}</h3>
        <Quiz key={r.id} questions={r.questions} onDone={() => update((s) => markDone(s, "reading", r.id))} />
      </div>
    </div>
  );
}
