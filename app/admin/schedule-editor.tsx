"use client";

import { useEffect, useRef, useState } from "react";
import {
  maximumGatherings,
  weekDays,
  type ScheduleEntry,
} from "../../lib/schedule";

export function ScheduleEditor({
  entries,
  disabled,
  onChange,
}: {
  entries: ScheduleEntry[];
  disabled: boolean;
  onChange?: () => void;
}) {
  const [rows, setRows] = useState(() =>
    entries.map((entry, id) => ({ ...entry, id })),
  );
  const nextId = useRef(entries.length);
  useEffect(() => {
    onChange?.();
  }, [rows, onChange]);
  function updateEntry(id: number, changes: Partial<ScheduleEntry>) {
    setRows((current) =>
      current.map((entry) =>
        entry.id === id ? { ...entry, ...changes } : entry,
      ),
    );
  }

  return (
    <fieldset
      className="schedule-editor"
      disabled={disabled}
      aria-describedby="schedule-help"
    >
      <legend>Weekly schedule</legend>
      <p id="schedule-help">
        Gatherings display in day and time order. All times are Philippine time.
        Leave a time blank until it is confirmed; the website shows “Time to be
        confirmed” and asks visitors to contact the church. Add up to{" "}
        {maximumGatherings} gatherings; changes appear after publishing.
      </p>
      {rows.map((entry, index) => (
        <fieldset className="schedule-entry" key={entry.id}>
          <legend>Gathering {index + 1}</legend>
          <div className="schedule-inputs">
            <div className="settings-field">
              <label htmlFor={`schedule-${entry.id}-day`}>Day</label>
              <select
                id={`schedule-${entry.id}-day`}
                name="scheduleDay"
                value={entry.day}
                onChange={(event) =>
                  updateEntry(entry.id, {
                    day: event.target.value as ScheduleEntry["day"],
                  })
                }
                required
              >
                {weekDays.map((day) => (
                  <option key={day}>{day}</option>
                ))}
              </select>
            </div>
            <div className="settings-field">
              <label htmlFor={`schedule-${entry.id}-name`}>
                Gathering name
              </label>
              <input
                id={`schedule-${entry.id}-name`}
                name="scheduleGathering"
                value={entry.gathering}
                onChange={(event) =>
                  updateEntry(entry.id, { gathering: event.target.value })
                }
                maxLength={80}
                required
              />
            </div>
            <div className="settings-field">
              <label htmlFor={`schedule-${entry.id}-time`}>
                Start time (optional)
              </label>
              <input
                id={`schedule-${entry.id}-time`}
                name="scheduleTime"
                type="time"
                value={entry.time}
                onChange={(event) =>
                  updateEntry(entry.id, { time: event.target.value })
                }
                step={60}
              />
            </div>
          </div>
          <button
            type="button"
            className="secondary-button"
            disabled={rows.length === 1}
            aria-label={`Remove gathering ${index + 1}`}
            onClick={() =>
              setRows((current) => current.filter(({ id }) => id !== entry.id))
            }
          >
            Remove gathering
          </button>
        </fieldset>
      ))}
      <button
        type="button"
        className="secondary-button"
        disabled={rows.length >= maximumGatherings}
        onClick={() => {
          const id = nextId.current++;
          setRows((current) => [
            ...current,
            { id, day: "Sunday", gathering: "", time: "" },
          ]);
        }}
      >
        Add gathering
      </button>
    </fieldset>
  );
}
