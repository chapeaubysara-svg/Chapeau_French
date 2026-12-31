import { NavLink, Navigate, Route, Routes } from "react-router-dom";
import { useStore, type Role } from "./store";
import { AccountMenu, RequireSignIn, SignInPage, useAccount } from "./auth";
import { LangSwitcher, useI18n } from "./i18n";
import type { Key } from "./locales";
import { Icon, type IconName } from "./Icons";
import Landing from "./pages/Landing";
import Dashboard from "./pages/Dashboard";
import ReadingPage from "./pages/Reading";
import ListeningPage from "./pages/Listening";
import WritingPage from "./pages/Writing";
import SpeakingPage from "./pages/Speaking";
import AssignmentsPage from "./pages/Assignments";
import SchedulePage from "./pages/Schedule";
import AdminPage from "./pages/Admin";

const ROLES: Role[] = ["learner", "teacher", "admin"];

function AppShell({ children }: { children: React.ReactNode }) {
  const { state, update, reset } = useStore();
  const { t } = useI18n();
  const { mode, role } = useAccount();

  const links: [string, IconName, Key][] = [
    ["/app", "home", "nav.home"],
    ["/app/reading", "reading", "nav.reading"],
    ["/app/listening", "listening", "nav.listening"],
    ["/app/writing", "writing", "nav.writing"],
    ["/app/speaking", "speaking", "nav.speaking"],
    ["/app/assignments", "assignments", "nav.assignments"],
    ["/app/schedule", "schedule", "nav.schedule"],
  ];
  if (role === "admin") links.push(["/app/admin", "admin", "nav.admin"]);

  const toggle = (
    <div className="role-toggle" role="group" aria-label="Role">
      {ROLES.map((r) => (
        <button key={r} className={role === r ? "on" : ""} onClick={() => update((s) => ({ ...s, role: r }))}>
          {t(`role.${r}` as Key)}
        </button>
      ))}
    </div>
  );

  return (
    <div className="app">
      <nav className="sidebar" aria-label="Main">
        <NavLink to="/" className="brand">
          <span className="brand-mark">A</span> Atelier
        </NavLink>
        {links.map(([to, icon, label]) => (
          <NavLink key={to} to={to} end={to === "/app"} className={({ isActive }) => "link" + (isActive ? " active" : "")}>
            <Icon name={icon} size={20} /> <span>{t(label)}</span>
          </NavLink>
        ))}
        <div className="spacer" />
        <LangSwitcher className="on-dark" />
        {mode === "demo" ? (
          <>
            {toggle}
            <button
              className="btn btn-ghost btn-sm"
              style={{ color: "#cfd8ea", borderColor: "#4a5f8a" }}
              onClick={() => confirm(t("app.resetConfirm")) && reset()}
            >
              {t("app.reset")}
            </button>
          </>
        ) : (
          <div className="account-row">
            <AccountMenu />
            <span className="badge">{t(`role.${role}` as Key)}</span>
          </div>
        )}
      </nav>
      <main className="main">
        <div className="mobile-role">
          <LangSwitcher />
          {mode === "demo" ? toggle : <AccountMenu />}
        </div>
        {children}
      </main>
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/sign-in/*" element={<SignInPage />} />
      <Route path="/app" element={<RequireSignIn><AppShell><Dashboard /></AppShell></RequireSignIn>} />
      <Route path="/app/reading" element={<RequireSignIn><AppShell><ReadingPage /></AppShell></RequireSignIn>} />
      <Route path="/app/listening" element={<RequireSignIn><AppShell><ListeningPage /></AppShell></RequireSignIn>} />
      <Route path="/app/writing" element={<RequireSignIn><AppShell><WritingPage /></AppShell></RequireSignIn>} />
      <Route path="/app/speaking" element={<RequireSignIn><AppShell><SpeakingPage /></AppShell></RequireSignIn>} />
      <Route path="/app/assignments" element={<RequireSignIn><AppShell><AssignmentsPage /></AppShell></RequireSignIn>} />
      <Route path="/app/schedule" element={<RequireSignIn><AppShell><SchedulePage /></AppShell></RequireSignIn>} />
      <Route path="/app/admin" element={<RequireSignIn><AppShell><AdminPage /></AppShell></RequireSignIn>} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
