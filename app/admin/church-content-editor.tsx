"use client";
import { FormattingTextarea } from "./formatting-textarea";
import { useState } from "react";
import {
  churchContentFields,
  type ChurchContentValues,
} from "../../lib/church-content";
import { ChurchStory, ChurchStatement } from "../church-content";
export function ChurchContentEditor({
  values,
  disabled,
}: {
  values: ChurchContentValues;
  disabled: boolean;
}) {
  const [draft, setDraft] = useState<ChurchContentValues>({
    aboutText: values.aboutText,
    ministriesText: values.ministriesText,
    statementOfFaith: values.statementOfFaith,
  });
  return (
    <fieldset className="settings-group" disabled={disabled}>
      <legend>Church content</legend>
      <p>
        Optional public content. Leave a field blank to remove its content from
        the homepage. Saving settings publishes these changes.
      </p>
      {churchContentFields.map(([key, label, help]) => (
        <div className="settings-field" key={key}>
          <label htmlFor={key}>{label}</label>
          <FormattingTextarea
            id={key}
            name={key}
            value={draft[key]}
            onChange={(e) => setDraft({ ...draft, [key]: e.target.value })}
            maxLength={5000}
            rows={7}
            aria-describedby={key + "-help"}
          />
          <p id={key + "-help"}>
            {help} Up to 5,000 characters; use the toolbar to format your
            content.
          </p>
        </div>
      ))}
      <details className="announcement-preview">
        <summary>Preview church content</summary>
        {Object.values(draft).some((value) => value.trim()) ? (
          <>
            <ChurchStory content={draft} />
            <ChurchStatement text={draft.statementOfFaith} />
          </>
        ) : (
          <p>
            No church story, ministry information or approved statement has been
            added.
          </p>
        )}
      </details>
    </fieldset>
  );
}
