"use client";

import { useActionState, useCallback, useEffect, useRef, useState } from "react";
import { settingFields, type Settings } from "../../lib/settings-fields";
import { settingsDraftSignature } from "../../lib/settings-draft";
import { saveSettings } from "./settings-actions";
import { ScheduleEditor } from "./schedule-editor";

const groups = [
  { title: "Location", keys: ["village", "street", "locality", "region", "map"] },
  { title: "Contact and social media", keys: ["phone", "email", "facebook", "youtube", "instagram"] },
  { title: "Welcome", keys: ["welcomeTitle", "welcomeText"] },
];

export function SettingsForm({ values, revision }: { values: Settings; revision: number }) {
  const formRef = useRef<HTMLFormElement>(null);
  const publishedSignature = useRef("");
  const leaving = useRef(false);
  const [dirty, setDirty] = useState(false);
  const refreshDirty = useCallback(() => {
    if (formRef.current) setDirty(settingsDraftSignature(new FormData(formRef.current)) !== publishedSignature.current);
    leaving.current = false;
  }, []);
  const [state, action, pending] = useActionState(async (previous: Awaited<ReturnType<typeof saveSettings>>, form: FormData) => {
    const submittedSignature = settingsDraftSignature(form);
    const result = await saveSettings(previous, form);
    if (result.saved) {
      publishedSignature.current = submittedSignature;
      setDirty(false);
    }
    return result;
  }, { message: "", saved: false });

  useEffect(() => {
    if (formRef.current) publishedSignature.current = settingsDraftSignature(new FormData(formRef.current));
    refreshDirty();
  }, [refreshDirty]);
  useEffect(() => { if (!pending) refreshDirty(); }, [pending, refreshDirty]);
  useEffect(() => {
    if (!dirty) return;
    function beforeUnload(event: BeforeUnloadEvent) {
      if (leaving.current) return;
      event.preventDefault();
      event.returnValue = "";
    }
    function followLink(event: MouseEvent) {
      if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || !(event.target instanceof Element)) return;
      const link = event.target.closest("a[href]");
      if (!(link instanceof HTMLAnchorElement) || (link.target && link.target !== "_self") || link.hasAttribute("download")) return;
      const destination = new URL(link.href);
      if (!["http:", "https:"].includes(destination.protocol)) return;
      if (destination.origin === location.origin && destination.pathname === location.pathname && destination.search === location.search) return;
      if (!window.confirm("You have unpublished changes. Leave this page?")) {
        event.preventDefault();
        event.stopPropagation();
      } else {
        leaving.current = true;
      }
    }
    window.addEventListener("beforeunload", beforeUnload);
    document.addEventListener("click", followLink, true);
    return () => {
      window.removeEventListener("beforeunload", beforeUnload);
      document.removeEventListener("click", followLink, true);
    };
  }, [dirty]);

  return (
    <form ref={formRef} action={action} className="admin-form" onChange={refreshDirty} onReset={(event) => event.preventDefault()}>
      <input type="hidden" name="revision" value={state.revision ?? revision} />
      {groups.map((group) => (
        <fieldset key={group.title} className="settings-group" disabled={pending}>
          <legend>{group.title}</legend>
          {settingFields.filter(([key]) => group.keys.includes(key)).map(([key, label]) => (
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
        </fieldset>
      ))}
      <ScheduleEditor entries={values.weeklySchedule} disabled={pending} onChange={refreshDirty} />
      <p role="status">{state.message}{dirty ? " You have unpublished changes." : ""}</p>
      <button className="button" type="submit" disabled={pending}>{pending ? "Publishing…" : "Publish settings"}</button>
    </form>
  );
}
