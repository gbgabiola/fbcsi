"use client";

import { useActionState } from "react";
import { settingFields, type Settings } from "../../lib/settings-fields";
import { saveSettings } from "./settings-actions";
import { ScheduleEditor } from "./schedule-editor";

export function SettingsForm({ values, revision }: { values: Settings; revision: number }) {
  const [state, action, pending] = useActionState(saveSettings, { message: "", saved: false });
  return (
    <form action={action} className="admin-form" onReset={(event) => event.preventDefault()}>
      <input type="hidden" name="revision" value={state.revision ?? revision} />
      {settingFields.map(([key, label]) => (
        <div key={key} className="settings-field">
          <label htmlFor={key}>{label}</label>
          {key === "welcomeText" ? (
            <textarea id={key} name={key} defaultValue={values[key]} maxLength={500} rows={4} required />
          ) : (
            <input
              id={key}
              name={key}
              type={key === "email" ? "email" : key === "phone" ? "tel" : ["map", "facebook", "youtube", "instagram"].includes(key) ? "url" : "text"}
              defaultValue={values[key]}
              maxLength={500}
              required={!["youtube", "instagram", "phone", "email"].includes(key)}
              autoComplete="off"
            />
          )}
        </div>
      ))}
      <ScheduleEditor entries={values.weeklySchedule} disabled={pending} />
      <p role="status">{state.message}</p>
      <button className="button" type="submit" disabled={pending}>{pending ? "Publishing…" : "Publish settings"}</button>
    </form>
  );
}
