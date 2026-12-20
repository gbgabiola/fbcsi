"use client";
import { FormattingTextarea } from "./formatting-textarea";

import {
  useActionState,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { settingFields, type Settings } from "../../lib/settings-fields";
import { settingsDraftSignature } from "../../lib/settings-draft";
import { saveSettings } from "./settings-actions";
import { ChurchContentEditor } from "./church-content-editor";
import { ScheduleEditor } from "./schedule-editor";
import { FacebookPostsEditor } from "./facebook-posts-editor";
import { useUnsavedChanges } from "./use-unsaved-changes";

const groups = [
  {
    title: "Location",
    keys: ["village", "street", "locality", "region", "map"],
  },
  {
    title: "Contact and social media",
    keys: ["phone", "email", "facebook", "youtube", "instagram"],
  },
  { title: "Welcome", keys: ["welcomeTitle", "welcomeText"] },
];

export function SettingsForm({
  values,
  revision,
}: {
  values: Settings;
  revision: number;
}) {
  const formRef = useRef<HTMLFormElement>(null);
  const publishedSignature = useRef("");
  const [dirty, setDirty] = useState(false);
  const refreshDirty = useCallback(() => {
    if (formRef.current)
      setDirty(
        settingsDraftSignature(new FormData(formRef.current)) !==
          publishedSignature.current,
      );
  }, []);
  const [state, action, pending] = useActionState(
    async (
      previous: Awaited<ReturnType<typeof saveSettings>>,
      form: FormData,
    ) => {
      const submittedSignature = settingsDraftSignature(form);
      const result = await saveSettings(previous, form);
      if (result.saved) {
        publishedSignature.current = submittedSignature;
        setDirty(false);
      }
      return result;
    },
    { message: "", saved: false },
  );

  useEffect(() => {
    if (formRef.current)
      publishedSignature.current = settingsDraftSignature(
        new FormData(formRef.current),
      );
    refreshDirty();
  }, [refreshDirty]);
  useEffect(() => {
    if (!pending) refreshDirty();
  }, [pending, refreshDirty]);
  useEffect(() => {
    const form = formRef.current;
    if (!form) return;
    for (const element of form.querySelectorAll("[aria-invalid]")) {
      element.removeAttribute("aria-invalid");
      element.setAttribute(
        "aria-describedby",
        (element.getAttribute("aria-describedby") || "")
          .replace(/\s*settings-message/, "")
          .trim(),
      );
      if (!element.getAttribute("aria-describedby"))
        element.removeAttribute("aria-describedby");
    }
    if (!state.field) return;
    const invalid = form.querySelectorAll<HTMLElement>(
      `[name="${CSS.escape(state.field.name)}"]`,
    )[state.field.index];
    if (!invalid) return;
    invalid.setAttribute("aria-invalid", "true");
    invalid.setAttribute(
      "aria-describedby",
      [invalid.getAttribute("aria-describedby"), "settings-message"]
        .filter(Boolean)
        .join(" "),
    );
    invalid.focus();
  }, [state]);
  useUnsavedChanges(dirty);

  return (
    <form
      ref={formRef}
      action={action}
      className="admin-form"
      onChange={refreshDirty}
      onReset={(event) => event.preventDefault()}
    >
      <input type="hidden" name="revision" value={state.revision ?? revision} />
      {groups.map((group) => (
        <fieldset
          key={group.title}
          className="settings-group"
          disabled={pending}
        >
          <legend>{group.title}</legend>
          {settingFields
            .filter(([key]) => group.keys.includes(key))
            .map(([key, label]) => (
              <div key={key} className="settings-field">
                <label htmlFor={key}>{label}</label>
                {key === "welcomeText" ? (
                  <FormattingTextarea
                    id={key}
                    name={key}
                    defaultValue={values[key]}
                    maxLength={500}
                    rows={4}
                    required
                  />
                ) : (
                  <input
                    id={key}
                    name={key}
                    type={
                      key === "email"
                        ? "email"
                        : key === "phone"
                          ? "tel"
                          : [
                                "map",
                                "facebook",
                                "youtube",
                                "instagram",
                              ].includes(key)
                            ? "url"
                            : "text"
                    }
                    defaultValue={values[key]}
                    maxLength={500}
                    required={
                      !["youtube", "instagram", "phone", "email"].includes(key)
                    }
                    autoComplete="off"
                  />
                )}
              </div>
            ))}
        </fieldset>
      ))}
      <ChurchContentEditor values={values} disabled={pending} />
      <ScheduleEditor
        entries={values.weeklySchedule}
        disabled={pending}
        onChange={refreshDirty}
      />
      <FacebookPostsEditor
        posts={values.facebookPosts}
        disabled={pending}
        onChange={refreshDirty}
      />
      <p id="settings-message" role="status">
        {state.message}
        {dirty ? " You have unpublished changes." : ""}
      </p>
      <button className="button" type="submit" disabled={pending}>
        {pending ? "Publishing…" : "Publish settings"}
      </button>
    </form>
  );
}
