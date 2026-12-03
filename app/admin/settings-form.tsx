"use client";

import { useActionState } from "react";
import { settingFields, type Settings } from "../../lib/settings-fields";
import { saveSettings } from "./settings-actions";

export function SettingsForm({ values, revision }: { values: Settings; revision: number }) {
  const [state, action, pending] = useActionState(saveSettings, { message: "", saved: false });
  return (
    <form action={action} className="admin-form">
      <input type="hidden" name="revision" value={revision} />
      {settingFields.map(([key, label]) => (
        <div key={key} className="settings-field">
          <label htmlFor={key}>{label}</label>
          <input id={key} name={key} defaultValue={values[key]} maxLength={500} autoComplete="off" />
        </div>
      ))}
      <p role="status">{state.message}</p>
      <button className="button" type="submit" disabled={pending || state.saved}>{pending ? "Publishing…" : "Publish settings"}</button>
      {state.saved && <a href="/admin">Reload editor</a>}
    </form>
  );
}
