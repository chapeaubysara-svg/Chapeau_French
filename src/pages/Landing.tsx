import { Link } from "react-router-dom";
import { Icon, IconTile, type IconName } from "../Icons";
import { LangSwitcher, useI18n } from "../i18n";
import type { Key } from "../locales";
import { AccountMenu } from "../auth";
import { useStore } from "../store";

const skills: { icon: IconName; name: Key; to: string; points: Key[] }[] = [
  { icon: "reading", name: "nav.reading", to: "/app/reading", points: ["skill.reading.p1", "skill.reading.p2", "skill.reading.p3"] },
  { icon: "listening", name: "nav.listening", to: "/app/listening", points: ["skill.listening.p1", "skill.listening.p2", "skill.listening.p3"] },
  { icon: "writing", name: "nav.writing", to: "/app/writing", points: ["skill.writing.p1", "skill.writing.p2", "skill.writing.p3"] },
  { icon: "speaking", name: "nav.speaking", to: "/app/speaking", points: ["skill.speaking.p1", "skill.speaking.p2", "skill.speaking.p3"] },
];

function HeroArt() {
  return (
    <svg className="hero-art" viewBox="0 0 400 400" aria-hidden="true" focusable="false">
      <polygon points="0,0 150,0 0,150" fill="#14284b" />
      <circle cx="300" cy="110" r="95" fill="#e0662b" />
      <polygon points="400,400 400,230 230,400" fill="#f2b632" />
      <g stroke="#14284b" strokeWidth="3" strokeLinecap="round" opacity="0.35">
        {Array.from({ length: 6 }).map((_, i) => (
          <line key={i} x1={40 + i * 18} y1="380" x2={70 + i * 18} y2="330" />
        ))}
      </g>
    </svg>
  );
}

export default function Landing() {
  const { state } = useStore();
  const { t, loc, day, time } = useI18n();
  const next = [...state.sessions].sort((a, b) => a.start.localeCompare(b.start))[0];

  return (
    <>
      <header className="site-header">
        <Link to="/" className="brand">
          <span className="brand-mark">A</span> Atelier Français
        </Link>
        <nav className="nav" aria-label="Site">
          <a href="#skills" className="hide-sm">{t("nav.program")}</a>
          <a href="#how" className="hide-sm">{t("nav.how")}</a>
          <Link to="/app/schedule" className="hide-sm">{t("nav.schedule")}</Link>
          <LangSwitcher />
          <AccountMenu />
          <Link to="/app" className="btn btn-primary btn-sm">{t("nav.bookTrial")}</Link>
        </nav>
      </header>

      <section className="hero">
        <div className="hero-copy">
          <span className="eyebrow">{t("hero.eyebrow")}</span>
          <h1>
            {t("hero.pre")} <span className="script">{t("hero.accent")}</span> {t("hero.post")}
          </h1>
          <p className="lead">{t("hero.lead")}</p>
          <div className="hero-actions">
            <Link to="/app" className="btn btn-primary">{t("hero.cta")} <Icon name="arrow" size={18} /></Link>
            <a href="#skills" className="btn btn-ghost">{t("hero.ctaProgram")}</a>
          </div>
          <ul className="trust">
            <li><Icon name="check" size={16} /> {t("trust.levels")}</li>
            <li><Icon name="check" size={16} /> {t("trust.groups")}</li>
            <li><Icon name="check" size={16} /> {t("trust.feedback")}</li>
          </ul>
        </div>

        <div className="hero-visual">
          <HeroArt />
          <div className="hero-cards">
            {next && (
              <div className="card next-session">
                <span className="badge accent">{t("next.label")}</span>
                <h3 style={{ marginTop: "0.5rem" }}>{loc(next.title)}</h3>
                <p className="muted small" style={{ margin: 0 }}>
                  {day(next.start)} · {time(next.start)} · {next.durationMin} {t("unit.min")}
                </p>
                <div className="teacher">
                  <span className="avatar" aria-hidden="true">{next.teacher.split(" ").map((w) => w[0]).join("").slice(0, 2)}</span>
                  <span className="small"><strong>{next.teacher}</strong><br /><span className="muted">{t("teacher.role")}</span></span>
                </div>
              </div>
            )}
            <div className="card week-card">
              <strong>{t("week.title")}</strong>
              <div className="stats">
                <span><b>{state.assignments.length}</b> {t("week.assignments")}</span>
                <span><b>{state.sessions.length}</b> {t("week.sessions")}</span>
                <span><b>4</b> {t("week.skills")}</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="skills" className="section">
        <div className="section-head">
          <h2>{t("skills.title")}</h2>
          <p className="muted">{t("skills.sub")}</p>
        </div>
        <div className="grid-4">
          {skills.map((s) => (
            <Link key={s.name} to={s.to} className="card skill-card">
              <IconTile name={s.icon} size={26} />
              <h3>{t(s.name)}</h3>
              <ul>{s.points.map((p) => <li key={p}>{t(p)}</li>)}</ul>
              <span className="card-link">{t("skills.try")} <Icon name="arrow" size={16} /></span>
            </Link>
          ))}
        </div>
      </section>

      <section id="how" className="section">
        <div className="section-head">
          <h2>{t("how.title")}</h2>
        </div>
        <div className="grid-3 steps">
          <div className="card"><h3>{t("how.1.title")}</h3><p className="muted">{t("how.1.text")}</p></div>
          <div className="card"><h3>{t("how.2.title")}</h3><p className="muted">{t("how.2.text")}</p></div>
          <div className="card"><h3>{t("how.3.title")}</h3><p className="muted">{t("how.3.text")}</p></div>
        </div>
      </section>

      <div className="cta-band">
        <h2>{t("cta.title")}</h2>
        <p>{t("cta.text")}</p>
        <Link to="/app" className="btn btn-accent">{t("cta.button")} <Icon name="arrow" size={18} /></Link>
      </div>

      <footer className="site-footer">
        <Link to="/" className="brand" style={{ justifyContent: "center", marginBottom: "0.5rem" }}>
          <span className="brand-mark">A</span> Atelier Français
        </Link>
        <p className="small" style={{ margin: 0 }}>{t("footer.copy")}</p>
      </footer>
    </>
  );
}
