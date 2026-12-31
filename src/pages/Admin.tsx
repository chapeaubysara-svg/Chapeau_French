import { useState } from "react";
import { PageHead } from "../Icons";
import { useI18n } from "../i18n";
import { sendEmail } from "../api";
import type { Key } from "../locales";
import { useAccount } from "../auth";
import { uid, useStore, type Role, type User } from "../store";
import AdminContent from "./AdminContent";
import AssignmentsPage from "./Assignments";
import SchedulePage from "./Schedule";

type Tab = "users" | "sessions" | "assignments" | "content" | "emails";
const TABS: { key: Tab; label: Key }[] = [
  { key: "users", label: "admin.tab.users" },
  { key: "sessions", label: "admin.tab.sessions" },
  { key: "assignments", label: "admin.tab.assignments" },
  { key: "content", label: "admin.tab.content" },
  { key: "emails", label: "admin.tab.emails" },
];
const LEVELS = ["A1", "A2", "B1", "B2", "C1"];
const ROLES: Role[] = ["learner", "teacher", "admin"];

function UsersTab() {
  const { state, update } = useStore();
  const { t } = useI18n();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<Role>("learner");

  const patch = (id: string, p: Partial<User>) =>
    update((s) => ({ ...s, users: s.users.map((u) => (u.id === id ? { ...u, ...p } : u)) }));

  return (
    <div className="stack">
      <form
        className="card stack"
        onSubmit={(e) => {
          e.preventDefault();
          update((s) => ({
            ...s,
            users: [...s.users, { id: uid("u"), name, email, role, level: role === "learner" ? "A1" : "-", cohort: "-", status: "active" }],
          }));
          setName("");
          setEmail("");
        }}
      >
        <h3 style={{ margin: 0 }}>{t("users.add")}</h3>
        <div className="grid-3">
          <div>
            <label htmlFor="nu-name">{t("common.name")}</label>
            <input id="nu-name" type="text" dir="auto" required value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div>
            <label htmlFor="nu-email">{t("common.email")}</label>
            <input id="nu-email" type="email" dir="ltr" required value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div>
            <label htmlFor="nu-role">{t("common.role")}</label>
            <select id="nu-role" value={role} onChange={(e) => setRole(e.target.value as Role)}>
              {ROLES.map((r) => <option key={r} value={r}>{t(`role.${r}` as Key)}</option>)}
            </select>
          </div>
        </div>
        <div><button className="btn btn-accent" type="submit">{t("common.add")}</button></div>
      </form>

      <p className="muted small">{t("users.count", { n: state.users.length })}</p>
      {state.users.length === 0 ? (
        <p className="muted">{t("users.empty")}</p>
      ) : (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>{t("common.name")}</th>
                <th>{t("common.email")}</th>
                <th>{t("common.role")}</th>
                <th>{t("users.level")}</th>
                <th>{t("users.cohort")}</th>
                <th>{t("common.status")}</th>
                <th><span className="sr-only">{t("common.actions")}</span></th>
              </tr>
            </thead>
            <tbody>
              {state.users.map((u) => (
                <tr key={u.id}>
                  <td><input type="text" dir="auto" aria-label={t("common.name")} value={u.name} onChange={(e) => patch(u.id, { name: e.target.value })} /></td>
                  <td><input type="email" dir="ltr" aria-label={t("common.email")} value={u.email} onChange={(e) => patch(u.id, { email: e.target.value })} /></td>
                  <td>
                    <select aria-label={t("common.role")} value={u.role} onChange={(e) => patch(u.id, { role: e.target.value as Role })}>
                      {ROLES.map((r) => <option key={r} value={r}>{t(`role.${r}` as Key)}</option>)}
                    </select>
                  </td>
                  <td>
                    <select aria-label={t("users.level")} value={u.level} onChange={(e) => patch(u.id, { level: e.target.value })} disabled={u.role !== "learner"}>
                      {["-", ...LEVELS].map((l) => <option key={l}>{l}</option>)}
                    </select>
                  </td>
                  <td><input type="text" dir="auto" aria-label={t("users.cohort")} value={u.cohort} onChange={(e) => patch(u.id, { cohort: e.target.value })} /></td>
                  <td>
                    <button
                      className={"badge " + (u.status === "active" ? "ok" : "accent")}
                      style={{ border: 0, cursor: "pointer" }}
                      onClick={() => patch(u.id, { status: u.status === "active" ? "suspended" : "active" })}
                    >
                      {u.status === "active" ? t("users.active") : t("users.suspended")}
                    </button>
                  </td>
                  <td>
                    <button
                      className="btn btn-ghost btn-sm"
                      onClick={() => confirm(t("common.deleteConfirm", { name: u.name })) && update((s) => ({ ...s, users: s.users.filter((x) => x.id !== u.id) }))}
                    >
                      {t("common.delete")}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function EmailsTab() {
  const { state } = useStore();
  const { t, loc, day, time } = useI18n();
  const sessions = [...state.sessions].sort((a, b) => a.start.localeCompare(b.start));
  const [sessionId, setSessionId] = useState(sessions[0]?.id ?? "");
  const session = sessions.find((s) => s.id === sessionId);
  const recipients = state.users.filter((u) => u.role === "learner" && u.status === "active");
  const [subject, setSubject] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "done">("idle");

  if (!session) return <p className="muted">{t("sch.none")}</p>;

  const defaultSubject = t("email.defaultSubject", { title: loc(session.title) });
  const body = `${loc(session.title)}\n${day(session.start)} · ${time(session.start)} · ${session.durationMin} min\n${session.teacher}`;

  return (
    <div className="card stack">
      <h3 style={{ margin: 0 }}>{t("email.title")}</h3>
      <p className="muted" style={{ margin: 0 }}>{t("email.sub")}</p>
      <div>
        <label htmlFor="em-session">{t("email.session")}</label>
        <select id="em-session" value={sessionId} onChange={(e) => { setSessionId(e.target.value); setStatus("idle"); }}>
          {sessions.map((s) => <option key={s.id} value={s.id}>{day(s.start)} · {time(s.start)} · {loc(s.title)}</option>)}
        </select>
      </div>
      <div>
        <label htmlFor="em-subject">{t("email.subject")}</label>
        <input id="em-subject" type="text" dir="auto" value={subject || defaultSubject} onChange={(e) => setSubject(e.target.value)} />
      </div>
      <pre className="card" style={{ background: "#f0ebde", boxShadow: "none", whiteSpace: "pre-wrap", margin: 0, font: "inherit" }} dir="auto">{body}</pre>
      <p className="small muted" style={{ margin: 0 }}>{t("email.recipients", { n: recipients.length })}</p>
      <div className="row">
        <button
          className="btn btn-accent"
          disabled={status === "sending" || recipients.length === 0}
          onClick={async () => {
            setStatus("sending");
            await sendEmail({ to: recipients.map((r) => r.email), subject: subject || defaultSubject, body });
            setStatus("done");
          }}
        >
          {status === "sending" ? t("email.sending") : t("email.send")}
        </button>
      </div>
      {status === "done" && <p role="status" className="badge accent" style={{ whiteSpace: "normal" }}>{t("email.demo")}</p>}
    </div>
  );
}

export default function AdminPage() {
  const { role } = useAccount();
  const { t } = useI18n();
  const [tab, setTab] = useState<Tab>("users");

  if (role !== "admin") {
    return (
      <div className="stack">
        <PageHead icon="admin" title={t("admin.title")} sub={t("admin.sub")} />
        <p className="card" role="alert">{t("admin.denied")}</p>
      </div>
    );
  }

  return (
    <div className="stack">
      <PageHead icon="admin" title={t("admin.title")} sub={t("admin.sub")} />
      <div className="tabs" role="tablist">
        {TABS.map((x) => (
          <button key={x.key} role="tab" aria-selected={tab === x.key} className={"tab" + (tab === x.key ? " on" : "")} onClick={() => setTab(x.key)}>
            {t(x.label)}
          </button>
        ))}
      </div>
      {tab === "users" && <UsersTab />}
      {tab === "sessions" && <SchedulePage embedded />}
      {tab === "assignments" && <AssignmentsPage embedded />}
      {tab === "content" && <AdminContent />}
      {tab === "emails" && <EmailsTab />}
    </div>
  );
}
