import { useEffect, useState } from "react";
import { PageHead } from "../Icons";
import { useI18n } from "../i18n";
import { markDone, useStore } from "../store";
import Quiz from "./Quiz";

const supported = typeof window !== "undefined" && "speechSynthesis" in window;

function normalize(s: string): string[] {
  return s
    .toLowerCase()
    .replace(/[.,;:!?]/g, "")
    .split(/\s+/)
    .filter(Boolean);
}

export default function ListeningPage() {
  const { state, update } = useStore();
  const { t } = useI18n();
  const items = state.content.listening;
  const [id, setId] = useState(items[0]?.id ?? "");
  const [rate, setRate] = useState(1);
  const [showScript, setShowScript] = useState(false);
  const [dictation, setDictation] = useState("");
  const [dictChecked, setDictChecked] = useState(false);
  const l = items.find((x) => x.id === id) ?? items[0];

  useEffect(() => () => { if (supported) window.speechSynthesis.cancel(); }, []);

  if (!l) return <PageHead icon="listening" title={t("nav.listening")} sub={t("content.empty")} />;

  const play = () => {
    if (!supported) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(l.script);
    u.lang = "fr-FR";
    u.rate = rate;
    window.speechSynthesis.speak(u);
  };

  const target = normalize(l.script);
  const typed = normalize(dictation);
  const correct = target.filter((w, i) => typed[i] === w).length;

  return (
    <div className="stack">
      <PageHead icon="listening" title={t("nav.listening")} sub={t("listening.sub")} />
      <div className="tabs">
        {items.map((x) => (
          <button
            key={x.id}
            className={"tab" + (x.id === l.id ? " on" : "")}
            onClick={() => {
              setId(x.id);
              setShowScript(false);
              setDictation("");
              setDictChecked(false);
            }}
          >
            <bdi>{x.level}</bdi> · <bdi lang="fr">{x.title}</bdi> {state.progress.listening.includes(x.id) ? "✓" : ""}
          </button>
        ))}
      </div>

      <div className="card stack">
        <h2 style={{ margin: 0 }} lang="fr" dir="ltr" className="fr-text">{l.title}</h2>
        {!supported && <p className="muted">{t("listening.noSpeech")}</p>}
        <div className="row">
          <button className="btn btn-accent" onClick={play} disabled={!supported}>▶ {t("listening.play")}</button>
          <button className="btn btn-ghost" onClick={() => supported && window.speechSynthesis.cancel()} disabled={!supported}>■ {t("listening.stop")}</button>
          <label style={{ margin: 0 }} htmlFor="rate">{t("listening.speed")}</label>
          <select id="rate" value={rate} onChange={(e) => setRate(Number(e.target.value))} style={{ width: "auto" }}>
            <option value={0.6}>{t("listening.slow")}</option>
            <option value={0.8}>0.8×</option>
            <option value={1}>{t("listening.normal")}</option>
          </select>
          <button className="btn btn-ghost btn-sm" onClick={() => setShowScript((v) => !v)}>
            {showScript ? t("listening.hide") : t("listening.show")}
          </button>
        </div>
        {showScript && <p className="card fr-text" lang="fr" dir="ltr" style={{ background: "#f0ebde", boxShadow: "none" }}>{l.script}</p>}
      </div>

      <div className="card">
        <h3>{t("listening.questions")}</h3>
        <Quiz key={l.id} questions={l.questions} onDone={() => update((s) => markDone(s, "listening", l.id))} />
      </div>

      <div className="card stack">
        <h3>{t("listening.dictation")}</h3>
        <p className="muted small">{t("listening.dictHint")}</p>
        <textarea
          aria-label={t("listening.dictLabel")}
          lang="fr"
          dir="ltr"
          style={{ minHeight: 90 }}
          value={dictation}
          onChange={(e) => {
            setDictation(e.target.value);
            setDictChecked(false);
          }}
        />
        <div className="row">
          <button className="btn btn-primary" onClick={() => setDictChecked(true)} disabled={!dictation.trim()}>{t("listening.dictCheck")}</button>
          {dictChecked && <strong>{t("listening.dictResult", { n: correct, m: target.length })}</strong>}
        </div>
        {dictChecked && (
          <p lang="fr" dir="ltr">
            {target.map((w, i) => (
              <span key={i} className={typed[i] === w ? "diff-ok" : "diff-bad"}>{w} </span>
            ))}
          </p>
        )}
      </div>
    </div>
  );
}
