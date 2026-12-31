import { Link } from "react-router-dom";
import { IconTile } from "../Icons";
import { useI18n } from "../i18n";
import type { Key } from "../locales";
import { useAccount } from "../auth";
import { useStore, type Module } from "../store";

const mods: { key: Module; label: Key; to: string }[] = [
  { key: "reading", label: "nav.reading", to: "/app/reading" },
  { key: "listening", label: "nav.listening", to: "/app/listening" },
  { key: "writing", label: "nav.writing", to: "/app/writing" },
  { key: "speaking", label: "nav.speaking", to: "/app/speaking" },
];

export default function Dashboard() {
  const { state } = useStore();
  const { role, name } = useAccount();
  const { t, loc, day, time, date } = useI18n();
  const upcoming = state.sessions.filter((s) => s.booked).sort((a, b) => a.start.localeCompare(b.start))[0];
  const todo = state.assignments.filter((a) => !state.submissions[a.id]).sort((a, b) => a.due.localeCompare(b.due));

  const title =
    role === "learner" ? (
      <>
        {name ? `${t("dash.hello").replace(/!$/, "")}, ${name.split(" ")[0]}!` : t("dash.hello")} <span className="script">{t("dash.ready")}</span>
      </>
    ) : role === "teacher" ? (
      t("dash.teacherTitle")
    ) : (
      t("dash.adminTitle")
    );

  return (
    <div className="stack">
      <header className="dash-head">
        <p className="eyebrow">{day(new Date().toISOString())}</p>
        <h1>{title}</h1>
      </header>

      {upcoming ? (
        <div className="card next-session">
          <span className="badge accent">{t("dash.nextSession")}</span>
          <h3 style={{ marginTop: "0.5rem" }}>{loc(upcoming.title)}</h3>
          <p className="muted small">
            {day(upcoming.start)} · {time(upcoming.start)} · {upcoming.teacher}
          </p>
        </div>
      ) : (
        <div className="card next-session">
          <strong>{t("dash.noSession")}</strong> <Link to="/app/schedule">{t("dash.browse")}</Link>
        </div>
      )}

      <div className="grid-4">
        {mods.map((m) => {
          const total = state.content[m.key].length;
          const done = state.progress[m.key].filter((id) => state.content[m.key].some((c) => c.id === id)).length;
          const pct = total ? Math.round((done / total) * 100) : 0;
          return (
            <Link key={m.key} to={m.to} className="card tile">
              <div className="progress-ring" style={{ ["--p" as string]: pct }} aria-label={t("dash.complete", { n: pct })}>
                <span>{pct}%</span>
              </div>
              <div>
                <h3 style={{ margin: 0 }}>{t(m.label)}</h3>
                <span className="muted small">{t("dash.done", { done, total })}</span>
              </div>
              <span style={{ marginInlineStart: "auto" }}><IconTile name={m.key} size={20} /></span>
            </Link>
          );
        })}
      </div>

      <div className="card">
        <div className="row between">
          <h3 style={{ margin: 0 }}>{t("dash.todo")}</h3>
          <Link to="/app/assignments" className="small">{t("dash.allAssignments")}</Link>
        </div>
        {todo.length === 0 ? (
          <p className="muted">{t("dash.allSubmitted")}</p>
        ) : (
          <ul style={{ paddingInlineStart: "1.1rem" }}>
            {todo.map((a) => (
              <li key={a.id}>
                {loc(a.title)} <span className="muted small">· {t("dash.due", { date: date(a.due) })}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
