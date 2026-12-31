import { useState } from "react";
import { PageHead } from "../Icons";
import { useI18n, type L } from "../i18n";
import LocalizedInput from "../LocalizedInput";
import type { Key } from "../locales";
import { useAccount } from "../auth";
import { canManage, uid, useStore, type Assignment, type Module } from "../store";

const moduleKey: Record<Module, Key> = {
  reading: "nav.reading",
  listening: "nav.listening",
  writing: "nav.writing",
  speaking: "nav.speaking",
};

function LearnerCard({ a }: { a: Assignment }) {
  const { state, update } = useStore();
  const { t, loc, date } = useI18n();
  const sub = state.submissions[a.id];
  const defaultText = a.module === "writing" ? Object.values(state.drafts)[0] ?? "" : "";
  const [text, setText] = useState(defaultText);
  const overdue = !sub && a.due < new Date().toISOString().slice(0, 10);

  return (
    <div className="card stack">
      <div className="row between">
        <h3 style={{ margin: 0 }}>{loc(a.title)}</h3>
        <div className="row">
          <span className="badge">{t(moduleKey[a.module])}</span>
          {sub?.grade !== undefined ? (
            <span className="badge ok">{t("asg.status.graded")}</span>
          ) : sub ? (
            <span className="badge accent">{t("asg.status.submitted")}</span>
          ) : overdue ? (
            <span className="badge" style={{ background: "#fbe6e3", color: "var(--bad)" }}>{t("asg.status.overdue")}</span>
          ) : (
            <span className="badge">{t("asg.status.todo")}</span>
          )}
        </div>
      </div>
      <p className="muted small" style={{ margin: 0 }}>{t("asg.due", { date: date(a.due) })}</p>
      <p style={{ margin: 0 }}>{loc(a.instructions)}</p>

      {sub ? (
        <>
          <div className="card" style={{ background: "#f0ebde", boxShadow: "none" }}>
            <strong className="small">{t("asg.yourSubmission")}</strong>
            <p style={{ margin: "0.3rem 0 0", whiteSpace: "pre-wrap" }} dir="auto">{sub.text}</p>
          </div>
          {sub.grade !== undefined && (
            <div className="card" style={{ borderInlineStart: "6px solid var(--ok)" }}>
              <strong>{t("asg.grade", { n: sub.grade })}</strong>
              {sub.feedback && <p style={{ margin: "0.4rem 0 0" }} dir="auto">{sub.feedback}</p>}
            </div>
          )}
        </>
      ) : (
        <>
          <div>
            <label htmlFor={`sub-${a.id}`}>{t("asg.yourAnswer")}</label>
            <textarea id={`sub-${a.id}`} dir="auto" style={{ minHeight: 110 }} value={text} onChange={(e) => setText(e.target.value)} />
          </div>
          <div>
            <button
              className="btn btn-accent"
              disabled={!text.trim()}
              onClick={() =>
                update((s) => ({
                  ...s,
                  submissions: { ...s.submissions, [a.id]: { text, submittedAt: new Date().toISOString() } },
                }))
              }
            >
              {t("asg.submit")}
            </button>
          </div>
        </>
      )}
    </div>
  );
}

function ManagerCard({ a }: { a: Assignment }) {
  const { state, update } = useStore();
  const { t, loc, date } = useI18n();
  const sub = state.submissions[a.id];
  const [grade, setGrade] = useState(sub?.grade?.toString() ?? "");
  const [feedback, setFeedback] = useState(sub?.feedback ?? "");

  return (
    <div className="card stack">
      <div className="row between">
        <h3 style={{ margin: 0 }}>{loc(a.title)}</h3>
        <div className="row">
          <span className="badge">{t(moduleKey[a.module])}</span>
          <span className="muted small">{t("asg.due", { date: date(a.due) })}</span>
          <button
            className="btn btn-ghost btn-sm"
            onClick={() =>
              confirm(t("common.deleteConfirm", { name: loc(a.title) })) &&
              update((s) => {
                const { [a.id]: _removed, ...rest } = s.submissions;
                return { ...s, assignments: s.assignments.filter((x) => x.id !== a.id), submissions: rest };
              })
            }
          >
            {t("common.delete")}
          </button>
        </div>
      </div>
      {!sub ? (
        <p className="muted" style={{ margin: 0 }}>{t("asg.noSub")}</p>
      ) : (
        <>
          <div className="card" style={{ background: "#f0ebde", boxShadow: "none" }}>
            <strong className="small">{t("asg.learnerSub")}</strong>
            <p style={{ margin: "0.3rem 0 0", whiteSpace: "pre-wrap" }} dir="auto">{sub.text}</p>
          </div>
          <div className="row" style={{ alignItems: "flex-start" }}>
            <div style={{ width: 110 }}>
              <label htmlFor={`g-${a.id}`}>{t("asg.gradeLabel")}</label>
              <input id={`g-${a.id}`} type="number" min={0} max={100} value={grade} onChange={(e) => setGrade(e.target.value)} />
            </div>
            <div style={{ flex: 1, minWidth: 220 }}>
              <label htmlFor={`f-${a.id}`}>{t("asg.feedback")}</label>
              <textarea id={`f-${a.id}`} dir="auto" style={{ minHeight: 70 }} value={feedback} onChange={(e) => setFeedback(e.target.value)} />
            </div>
          </div>
          <div>
            <button
              className="btn btn-primary"
              disabled={grade === "" || Number(grade) < 0 || Number(grade) > 100}
              onClick={() =>
                update((s) => ({
                  ...s,
                  submissions: { ...s.submissions, [a.id]: { ...s.submissions[a.id], grade: Number(grade), feedback } },
                }))
              }
            >
              {t("asg.saveGrade")}
            </button>
          </div>
        </>
      )}
    </div>
  );
}

function NewAssignment() {
  const { update } = useStore();
  const { t } = useI18n();
  const [title, setTitle] = useState<L>({ en: "" });
  const [module, setModule] = useState<Module>("reading");
  const [due, setDue] = useState("");
  const [instructions, setInstructions] = useState<L>({ en: "" });

  return (
    <form
      className="card stack"
      onSubmit={(e) => {
        e.preventDefault();
        update((s) => ({ ...s, assignments: [...s.assignments, { id: uid("a"), title, module, due, instructions }] }));
        setTitle({ en: "" });
        setInstructions({ en: "" });
        setDue("");
      }}
    >
      <h3 style={{ margin: 0 }}>{t("asg.new")}</h3>
      <LocalizedInput id="na-title" label={t("common.title")} value={title} onChange={setTitle} />
      <div className="grid-3">
        <div>
          <label htmlFor="na-mod">{t("asg.skill")}</label>
          <select id="na-mod" value={module} onChange={(e) => setModule(e.target.value as Module)}>
            {(Object.keys(moduleKey) as Module[]).map((m) => <option key={m} value={m}>{t(moduleKey[m])}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="na-due">{t("asg.dueDate")}</label>
          <input id="na-due" type="date" required value={due} onChange={(e) => setDue(e.target.value)} />
        </div>
      </div>
      <LocalizedInput id="na-ins" label={t("asg.instructions")} value={instructions} onChange={setInstructions} multiline />
      <div><button className="btn btn-accent" type="submit">{t("asg.create")}</button></div>
    </form>
  );
}

export default function AssignmentsPage({ embedded = false }: { embedded?: boolean }) {
  const { state } = useStore();
  const { t } = useI18n();
  const sorted = [...state.assignments].sort((a, b) => a.due.localeCompare(b.due));
  const { role } = useAccount();
  const manager = canManage(role);

  return (
    <div className="stack">
      {!embedded && (
        <PageHead icon="assignments" title={t("nav.assignments")} sub={t(manager ? "assignments.sub.teacher" : "assignments.sub.learner")} />
      )}
      {manager && <NewAssignment />}
      {sorted.length === 0 && <p className="muted">{t("asg.none")}</p>}
      {sorted.map((a) => (manager ? <ManagerCard key={a.id} a={a} /> : <LearnerCard key={a.id} a={a} />))}
    </div>
  );
}
