import { useState } from "react";
import { PageHead } from "../Icons";
import { useI18n, type L } from "../i18n";
import LocalizedInput from "../LocalizedInput";
import { useAccount } from "../auth";
import { canManage, uid, useStore, type Session } from "../store";

function icsFor(s: Session, title: string): string {
  const fmt = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const start = new Date(s.start);
  const end = new Date(start.getTime() + s.durationMin * 60000);
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Atelier Francais//EN",
    "BEGIN:VEVENT",
    `UID:${s.id}@atelier-francais`,
    `DTSTAMP:${fmt(new Date())}`,
    `DTSTART:${fmt(start)}`,
    `DTEND:${fmt(end)}`,
    `SUMMARY:${title}`,
    `DESCRIPTION:${s.teacher}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
}

function downloadIcs(s: Session, title: string) {
  const blob = new Blob([icsFor(s, title)], { type: "text/calendar" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `session-${s.id}.ics`;
  a.click();
  URL.revokeObjectURL(a.href);
}

function NewSession() {
  const { update } = useStore();
  const { t } = useI18n();
  const [title, setTitle] = useState<L>({ en: "" });
  const [teacher, setTeacher] = useState("");
  const [start, setStart] = useState("");
  const [duration, setDuration] = useState(60);
  const [type, setType] = useState<"group" | "1:1">("group");
  const [seats, setSeats] = useState(8);

  return (
    <form
      className="card stack"
      onSubmit={(e) => {
        e.preventDefault();
        update((s) => ({
          ...s,
          sessions: [
            ...s.sessions,
            { id: uid("s"), title, teacher, start: new Date(start).toISOString(), durationMin: duration, type, seats: type === "1:1" ? 1 : seats, booked: false },
          ],
        }));
        setTitle({ en: "" });
        setStart("");
      }}
    >
      <h3 style={{ margin: 0 }}>{t("sch.add")}</h3>
      <LocalizedInput id="ns-title" label={t("common.title")} value={title} onChange={setTitle} />
      <div className="grid-3">
        <div>
          <label htmlFor="ns-teacher">{t("sch.teacher")}</label>
          <input id="ns-teacher" type="text" required value={teacher} onChange={(e) => setTeacher(e.target.value)} />
        </div>
        <div>
          <label htmlFor="ns-start">{t("sch.start")}</label>
          <input id="ns-start" type="datetime-local" required value={start} onChange={(e) => setStart(e.target.value)} />
        </div>
        <div>
          <label htmlFor="ns-dur">{t("sch.minutes")}</label>
          <input id="ns-dur" type="number" min={15} step={15} value={duration} onChange={(e) => setDuration(Number(e.target.value))} />
        </div>
        <div>
          <label htmlFor="ns-type">{t("sch.type")}</label>
          <select id="ns-type" value={type} onChange={(e) => setType(e.target.value as "group" | "1:1")}>
            <option value="group">{t("sch.group")}</option>
            <option value="1:1">{t("sch.oneToOne")}</option>
          </select>
        </div>
        {type === "group" && (
          <div>
            <label htmlFor="ns-seats">{t("sch.seats")}</label>
            <input id="ns-seats" type="number" min={2} value={seats} onChange={(e) => setSeats(Number(e.target.value))} />
          </div>
        )}
      </div>
      <div><button className="btn btn-accent" type="submit">{t("common.add")}</button></div>
    </form>
  );
}

export default function SchedulePage({ embedded = false }: { embedded?: boolean }) {
  const { state, update } = useStore();
  const { t, loc, day, time } = useI18n();
  const { role } = useAccount();
  const manager = canManage(role);
  const sorted = [...state.sessions].sort((a, b) => a.start.localeCompare(b.start));

  const groups = new Map<string, Session[]>();
  for (const s of sorted) {
    const k = day(s.start);
    groups.set(k, [...(groups.get(k) ?? []), s]);
  }

  const toggle = (id: string) =>
    update((s) => ({ ...s, sessions: s.sessions.map((x) => (x.id === id ? { ...x, booked: !x.booked } : x)) }));

  return (
    <div className="stack">
      {!embedded && <PageHead icon="schedule" title={t("nav.schedule")} sub={t("schedule.sub")} />}
      {manager && <NewSession />}
      {[...groups.entries()].map(([dayLabel, items]) => (
        <section key={dayLabel} className="day-group">
          <h3>{dayLabel}</h3>
          <div className="stack">
            {items.map((s) => (
              <div key={s.id} className="card session">
                <div className="row" style={{ alignItems: "flex-start" }}>
                  <span className="time">{time(s.start)}</span>
                  <div>
                    <strong>{loc(s.title)}</strong>
                    <div className="muted small">
                      {s.teacher} · {s.durationMin} {t("unit.min")} ·{" "}
                      <span className="badge">{s.type === "1:1" ? t("sch.oneToOne") : t("sch.seatsN", { n: s.seats })}</span>
                    </div>
                  </div>
                </div>
                <div className="row">
                  {s.booked && <button className="btn btn-ghost btn-sm" onClick={() => downloadIcs(s, loc(s.title))}>{t("sch.addToCal")}</button>}
                  {manager ? (
                    <button
                      className="btn btn-ghost btn-sm"
                      onClick={() => confirm(t("common.deleteConfirm", { name: loc(s.title) })) && update((st) => ({ ...st, sessions: st.sessions.filter((x) => x.id !== s.id) }))}
                    >
                      {t("common.delete")}
                    </button>
                  ) : (
                    <button className={"btn btn-sm " + (s.booked ? "btn-ghost" : "btn-accent")} onClick={() => toggle(s.id)}>
                      {s.booked ? t("sch.cancelBooking") : t("sch.book")}
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      ))}
      {sorted.length === 0 && <p className="muted">{t("sch.none")}</p>}
    </div>
  );
}
