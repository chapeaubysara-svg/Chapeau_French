import type { L } from "./i18n";

const FIELDS: { code: "en" | "ar" | "fr"; label: string; dir: "ltr" | "rtl" }[] = [
  { code: "en", label: "English", dir: "ltr" },
  { code: "ar", label: "العربية", dir: "rtl" },
  { code: "fr", label: "Français", dir: "ltr" },
];

/** Three inputs (English required, Arabic and French optional) for one multilingual value. */
export default function LocalizedInput({
  id,
  label,
  value,
  onChange,
  multiline = false,
  required = true,
}: {
  id: string;
  label: string;
  value: L;
  onChange: (v: L) => void;
  multiline?: boolean;
  required?: boolean;
}) {
  return (
    <fieldset className="loc-field">
      <legend>{label}</legend>
      {FIELDS.map((f) => {
        const common = {
          id: `${id}-${f.code}`,
          lang: f.code,
          dir: f.dir,
          value: value[f.code] ?? "",
          required: required && f.code === "en",
          onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => onChange({ ...value, [f.code]: e.target.value }),
        };
        return (
          <div key={f.code}>
            <label htmlFor={common.id} className="small">{f.label}</label>
            {multiline ? <textarea {...common} style={{ minHeight: 70 }} /> : <input type="text" {...common} />}
          </div>
        );
      })}
    </fieldset>
  );
}
