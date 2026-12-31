import { useEffect, useRef, useState } from "react";
import { PageHead } from "../Icons";
import { useI18n } from "../i18n";
import { markDone, useStore } from "../store";

const canRecord = typeof navigator !== "undefined" && !!navigator.mediaDevices?.getUserMedia && typeof MediaRecorder !== "undefined";
const canSpeak = typeof window !== "undefined" && "speechSynthesis" in window;

export default function SpeakingPage() {
  const { state, update } = useStore();
  const { t, loc } = useI18n();
  const items = state.content.speaking;
  const [id, setId] = useState(items[0]?.id ?? "");
  const [recording, setRecording] = useState(false);
  const [url, setUrl] = useState<string | null>(null);
  const [error, setError] = useState(false);
  const [rating, setRating] = useState(0);
  const recorder = useRef<MediaRecorder | null>(null);
  const chunks = useRef<Blob[]>([]);
  const p = items.find((x) => x.id === id) ?? items[0];

  useEffect(() => () => { if (url) URL.revokeObjectURL(url); }, [url]);

  if (!p) return <PageHead icon="speaking" title={t("nav.speaking")} sub={t("content.empty")} />;

  const reset = () => {
    setUrl(null);
    setRating(0);
    setError(false);
  };

  const start = async () => {
    setError(false);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const rec = new MediaRecorder(stream);
      chunks.current = [];
      rec.ondataavailable = (e) => chunks.current.push(e.data);
      rec.onstop = () => {
        stream.getTracks().forEach((tr) => tr.stop());
        setUrl(URL.createObjectURL(new Blob(chunks.current, { type: rec.mimeType })));
      };
      rec.start();
      recorder.current = rec;
      setRecording(true);
    } catch {
      setError(true);
    }
  };

  const stop = () => {
    recorder.current?.stop();
    setRecording(false);
  };

  const playModel = () => {
    if (!canSpeak) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(p.model);
    u.lang = "fr-FR";
    window.speechSynthesis.speak(u);
  };

  return (
    <div className="stack">
      <PageHead icon="speaking" title={t("nav.speaking")} sub={t("speaking.sub")} />
      <div className="tabs">
        {items.map((x) => (
          <button key={x.id} className={"tab" + (x.id === p.id ? " on" : "")} onClick={() => { setId(x.id); reset(); }}>
            <bdi>{x.level}</bdi> · {loc(x.title)} {state.progress.speaking.includes(x.id) ? "✓" : ""}
          </button>
        ))}
      </div>

      <div className="card stack">
        <div className="row between">
          <h2 style={{ margin: 0 }}>{loc(p.title)}</h2>
          <span className="badge"><bdi>{p.level}</bdi></span>
        </div>
        <p>{loc(p.prompt)}</p>

        {!canRecord && <p className="muted">{t("speaking.noRecord")}</p>}
        <div className="row">
          {!recording ? (
            <button className="btn btn-accent" onClick={start} disabled={!canRecord}>● {t("speaking.record")}</button>
          ) : (
            <button className="btn btn-primary" onClick={stop}>■ {t("speaking.stopRec")}</button>
          )}
          {recording && <span className="badge accent" role="status">{t("speaking.recording")}</span>}
        </div>
        {error && <p role="alert" style={{ color: "var(--bad)" }}>{t("speaking.micError")}</p>}

        {url && (
          <div className="stack">
            <div>
              <strong className="small">{t("speaking.yours")}</strong>
              <audio controls src={url} style={{ width: "100%" }} />
            </div>
            <div>
              <strong className="small">{t("speaking.model")}</strong>
              <p className="muted fr-text" lang="fr" dir="ltr" style={{ margin: "0.3rem 0" }}>{p.model}</p>
              <button className="btn btn-ghost btn-sm" onClick={playModel} disabled={!canSpeak}>▶ {t("speaking.listenModel")}</button>
            </div>
            <div>
              <strong className="small">{t("speaking.how")}</strong>
              <div className="row" role="radiogroup" aria-label={t("speaking.rating")}>
                {[1, 2, 3, 4, 5].map((n) => (
                  <button key={n} className={"tab" + (rating === n ? " on" : "")} onClick={() => setRating(n)} role="radio" aria-checked={rating === n}>
                    {n}
                  </button>
                ))}
              </div>
            </div>
            <button className="btn btn-accent" disabled={!rating} onClick={() => update((s) => markDone(s, "speaking", p.id))}>
              {t("speaking.finish")}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
