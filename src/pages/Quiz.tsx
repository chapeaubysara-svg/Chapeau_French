import { useState } from "react";
import type { Question } from "../data";
import { useI18n } from "../i18n";

export default function Quiz({ questions, onDone }: { questions: Question[]; onDone: (score: number) => void }) {
  const { t } = useI18n();
  const [picked, setPicked] = useState<(number | null)[]>(() => questions.map(() => null));
  const [checked, setChecked] = useState(false);

  const score = picked.filter((p, i) => p === questions[i].answer).length;

  return (
    <div className="stack">
      {questions.map((q, qi) => (
        <div key={qi}>
          <strong lang="fr" dir="ltr" className="fr-text">{qi + 1}. {q.q}</strong>
          {q.options.map((o, oi) => {
            let cls = "option fr-text";
            if (checked) {
              if (oi === q.answer) cls += " right";
              else if (picked[qi] === oi) cls += " wrong";
            } else if (picked[qi] === oi) cls += " sel";
            return (
              <button key={oi} lang="fr" dir="ltr" className={cls} disabled={checked} onClick={() => setPicked((p) => p.map((v, i) => (i === qi ? oi : v)))}>
                {o}
              </button>
            );
          })}
        </div>
      ))}
      {!checked ? (
        <button
          className="btn btn-primary"
          disabled={picked.some((p) => p === null)}
          onClick={() => {
            setChecked(true);
            onDone(score);
          }}
        >
          {t("quiz.check")}
        </button>
      ) : (
        <p>
          <span className="badge ok">{t("quiz.score")}</span> <strong>{score} / {questions.length}</strong>
        </p>
      )}
    </div>
  );
}
