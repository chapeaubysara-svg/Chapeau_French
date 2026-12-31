import { useState } from "react";
import { PageHead } from "../Icons";
import { useI18n } from "../i18n";
import { countWords, markDone, useStore } from "../store";

export default function WritingPage() {
  const { state, update } = useStore();
  const { t, loc } = useI18n();
  const items = state.content.writing;
  const [id, setId] = useState(items[0]?.id ?? "");
  const [checks, setChecks] = useState<Record<string, boolean>>({});
  const w = items.find((x) => x.id === id) ?? items[0];

  if (!w) return <PageHead icon="writing" title={t("nav.writing")} sub={t("content.empty")} />;

  const text = state.drafts[w.id] ?? "";
  const words = countWords(text);
  const done = state.progress.writing.includes(w.id);

  return (
    <div className="stack">
      <PageHead icon="writing" title={t("nav.writing")} sub={t("writing.sub")} />
      <div className="tabs">
        {items.map((x) => (
          <button key={x.id} className={"tab" + (x.id === w.id ? " on" : "")} onClick={() => { setId(x.id); setChecks({}); }}>
            <bdi>{x.level}</bdi> · {loc(x.title)} {state.progress.writing.includes(x.id) ? "✓" : ""}
          </button>
        ))}
      </div>

      <div className="card stack">
        <div className="row between">
          <h2 style={{ margin: 0 }}>{loc(w.title)}</h2>
          <span className="badge"><bdi>{w.level}</bdi></span>
        </div>
        <p>{loc(w.prompt)}</p>
        <div>
          <label htmlFor="draft">{t("writing.yourText")}</label>
          <textarea
            id="draft"
            lang="fr"
            dir="ltr"
            className="fr-text"
            value={text}
            onChange={(e) => update((s) => ({ ...s, drafts: { ...s.drafts, [w.id]: e.target.value } }))}
            placeholder={t("writing.placeholder")}
          />
          <p className="small muted" style={{ marginTop: "0.4rem" }}>
            {t("writing.words", { n: words, m: w.minWords })}
          </p>
        </div>

        <fieldset style={{ border: "1px solid var(--line)", borderRadius: 8 }}>
          <legend className="small"><strong>{t("writing.selfcheck")}</strong></legend>
          {w.rubric.map((r, i) => (
            <label key={i} style={{ fontWeight: 400, display: "flex", gap: "0.5rem" }}>
              <input type="checkbox" checked={!!checks[i]} onChange={(e) => setChecks((c) => ({ ...c, [i]: e.target.checked }))} />
              {loc(r)}
            </label>
          ))}
        </fieldset>

        <div className="row">
          <button className="btn btn-accent" disabled={words < w.minWords} onClick={() => update((s) => markDone(s, "writing", w.id))}>
            {t("writing.finish")}
          </button>
          {done && <span className="badge ok">{t("writing.finished")} ✓</span>}
          <span className="muted small">{t("writing.submitHint")}</span>
        </div>
      </div>
    </div>
  );
}
