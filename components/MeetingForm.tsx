'use client';
// sacrament-meetings/components/MeetingForm.tsx

import {
  useActionState,
  useId,
  useState,
  useSyncExternalStore,
  type ChangeEvent,
  type InvalidEvent,
} from "react";
import DatePicker from "./DatePicker";
import {
  initialMeetingFormState,
  type MeetingFormField,
  type MeetingFormState,
  type MeetingFormValues,
} from "../lib/meeting-form-state";

export type MeetingFormAction = (
  previousState: MeetingFormState,
  formData: FormData,
) => Promise<MeetingFormState>;

interface MeetingFormProps {
  action: MeetingFormAction;
  initialValues: MeetingFormValues;
  mode: "create" | "edit";
}

type EditableControl = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;
type HymnField = "openingHymn" | "sacramentHymn" | "closingHymn";
type TextListField = "announcements" | "wardBusiness";

interface HymnDraft {
  number: string;
  title: string;
}

interface SpeakerDraft {
  name: string;
  topic: string;
  type: "speaker" | "musical-number";
}

function subscribeToLocalDate() {
  return () => {};
}

function getLocalDate(): string {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function getServerDate(): string {
  return "";
}

const fieldLabels: Record<MeetingFormField, string> = {
  date: "Date",
  meetingType: "Meeting type",
  presiding: "Presiding",
  conducting: "Conducting",
  announcements: "Announcements",
  openingHymn: "Opening hymn",
  openingPrayer: "Opening prayer",
  wardBusiness: "Ward business",
  stakeBusiness: "Stake business",
  sacramentHymn: "Sacrament hymn",
  speakers: "Speakers",
  closingHymn: "Closing hymn",
  closingPrayer: "Closing prayer",
};

// The server still receives JSON strings, but people only see normal fields.
function parseJson(value: string | undefined): unknown {
  if (!value) {
    return undefined;
  }

  try {
    return JSON.parse(value);
  } catch {
    return undefined;
  }
}

function readHymn(value: string | undefined): HymnDraft {
  const parsed = parseJson(value);

  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    return { number: "", title: "" };
  }

  const hymn = parsed as { number?: unknown; title?: unknown };

  return {
    number:
      typeof hymn.number === "number" || typeof hymn.number === "string"
        ? String(hymn.number)
        : "",
    title: typeof hymn.title === "string" ? hymn.title : "",
  };
}

function hymnToJson(hymn: HymnDraft): string {
  const number = Number(hymn.number);

  return JSON.stringify({
    number: hymn.number.trim() !== "" && Number.isInteger(number) ? number : null,
    title: hymn.title,
  });
}

function readAnnouncements(value: string | undefined): string[] {
  if (!value || value.trim() === "") {
    return [];
  }

  const parsed = parseJson(value);

  if (Array.isArray(parsed)) {
    return parsed.map((item) => (typeof item === "string" ? item : ""));
  }

  return [value];
}

function readWardBusiness(value: string | undefined): string[] {
  const parsed = parseJson(value);

  if (!Array.isArray(parsed)) {
    return [];
  }

  return parsed.map((item) => {
    const description = (item as { description?: unknown } | null)?.description;
    return typeof description === "string" ? description : "";
  });
}

function readSpeakers(value: string | undefined): SpeakerDraft[] {
  const parsed = parseJson(value);

  if (!Array.isArray(parsed)) {
    return [];
  }

  return parsed.map((item): SpeakerDraft => {
    const speaker = (item ?? {}) as Partial<Record<keyof SpeakerDraft, unknown>>;

    return {
      name: typeof speaker.name === "string" ? speaker.name : "",
      topic: typeof speaker.topic === "string" ? speaker.topic : "",
      type: speaker.type === "musical-number" ? "musical-number" : "speaker",
    };
  });
}

function textListToJson(field: TextListField, items: string[]): string {
  return field === "wardBusiness"
    ? JSON.stringify(items.map((description) => ({ description })))
    : JSON.stringify(items);
}

export default function MeetingForm({
  action,
  initialValues,
  mode,
}: MeetingFormProps) {
  const [state, formAction, isPending] = useActionState(
    action,
    initialMeetingFormState,
  );
  const localDate = useSyncExternalStore(
    subscribeToLocalDate,
    getLocalDate,
    getServerDate,
  );
  const [editedValues, setEditedValues] = useState<MeetingFormValues>({});
  const values = {
    ...initialValues,
    ...state.values,
    ...editedValues,
    date:
      editedValues.date ??
      state.values.date ??
      initialValues.date ??
      (mode === "create" ? localDate : undefined),
  };
  const [nativeErrors, setNativeErrors] = useState<
    Partial<Record<MeetingFormField, string>>
  >({});
  const idPrefix = useId();
  const labelClassName =
    mode === "create"
      ? "text-sm font-medium text-slate-700"
      : "text-sm font-medium text-[color:var(--color-text)]";
  const controlClassName =
    mode === "create"
      ? "rounded-sm border border-slate-300 px-3 py-2 text-slate-900"
      : "rounded-sm border border-[color:var(--color-muted)]/40 bg-[var(--color-surface)] px-3 py-2 text-[color:var(--color-text)]";
  const selectClassName = `${controlClassName} bg-[var(--color-surface)]`;
  const errorClassName = "min-h-5 text-sm text-red-700";
  const secondaryButtonClassName =
    "rounded-sm border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100";

  function fieldId(field: MeetingFormField): string {
    return `${idPrefix}-${field}`;
  }

  function errorId(field: MeetingFormField): string {
    return `${fieldId(field)}-error`;
  }

  function getErrors(field: MeetingFormField): string[] {
    const nativeError = nativeErrors[field];
    return nativeError ? [nativeError] : state.errors[field] ?? [];
  }

  function setFieldValue(
    field: MeetingFormField,
    value: string,
    control?: EditableControl,
  ) {
    setEditedValues((current) => ({ ...current, [field]: value }));

    if (!control || control.validity.valid) {
      setNativeErrors((current) => ({ ...current, [field]: undefined }));
    }
  }

  function handleChange(
    field: MeetingFormField,
    event: ChangeEvent<EditableControl>,
  ) {
    setFieldValue(field, event.currentTarget.value, event.currentTarget);
  }

  function handleInvalid(
    field: MeetingFormField,
    event: InvalidEvent<EditableControl>,
  ) {
    const validity = event.currentTarget.validity;
    let message = `${fieldLabels[field]} is invalid. Check the value and try again.`;

    if (validity.valueMissing) {
      message = `${fieldLabels[field]} is required.`;
    } else if (validity.typeMismatch || validity.badInput) {
      message = `Enter a valid ${fieldLabels[field].toLowerCase()}.`;
    }

    setNativeErrors((current) => ({ ...current, [field]: message }));
  }

  function controlProps(field: MeetingFormField) {
    const hasErrors = getErrors(field).length > 0;

    return {
      id: fieldId(field),
      "aria-describedby": errorId(field),
      "aria-invalid": hasErrors ? true : undefined,
      onChange: (event: ChangeEvent<EditableControl>) =>
        handleChange(field, event),
      onInvalid: (event: InvalidEvent<EditableControl>) =>
        handleInvalid(field, event),
      value: values[field] ?? "",
    };
  }

  function groupControlProps(field: MeetingFormField) {
    return {
      "aria-describedby": errorId(field),
      "aria-invalid": getErrors(field).length > 0 ? true : undefined,
      onInvalid: (event: InvalidEvent<EditableControl>) =>
        handleInvalid(field, event),
    };
  }

  function renderError(field: MeetingFormField) {
    return (
      <p id={errorId(field)} aria-live="polite" className={errorClassName}>
        {getErrors(field).map((message, index) => (
          <span key={`${field}-${index}`} className="block">
            {message}
          </span>
        ))}
      </p>
    );
  }

  function renderLabel(field: MeetingFormField) {
    return (
      <label htmlFor={fieldId(field)} className={labelClassName}>
        {fieldLabels[field]}
      </label>
    );
  }

  function renderHymn(field: HymnField) {
    const hymn = readHymn(values[field]);

    function updateHymn(changes: Partial<HymnDraft>, control: HTMLInputElement) {
      setFieldValue(field, JSON.stringify({ ...hymn, ...changes }), control);
    }

    return (
      <fieldset className="grid gap-1">
        <legend className={`${labelClassName} mb-1`}>{fieldLabels[field]}</legend>

        <div className="grid gap-2 sm:grid-cols-[8rem_1fr]">
          <input
            {...groupControlProps(field)}
            type="number"
            min={1}
            step={1}
            required
            inputMode="numeric"
            placeholder="Number"
            aria-label={`${fieldLabels[field]} number`}
            value={hymn.number}
            onChange={(event) =>
              updateHymn({ number: event.currentTarget.value }, event.currentTarget)
            }
            className={controlClassName}
          />
          <input
            {...groupControlProps(field)}
            required
            placeholder="Hymn title"
            aria-label={`${fieldLabels[field]} title`}
            value={hymn.title}
            onChange={(event) =>
              updateHymn({ title: event.currentTarget.value }, event.currentTarget)
            }
            className={controlClassName}
          />
        </div>

        <input type="hidden" name={field} value={hymnToJson(hymn)} />
        {renderError(field)}
      </fieldset>
    );
  }

  function renderTextList(field: TextListField, itemLabel: string) {
    const items =
      field === "announcements"
        ? readAnnouncements(values.announcements)
        : readWardBusiness(values.wardBusiness);

    function saveItems(nextItems: string[], control?: EditableControl) {
      setFieldValue(field, textListToJson(field, nextItems), control);
    }

    return (
      <fieldset className="grid gap-2">
        <legend className={`${labelClassName} mb-1`}>{fieldLabels[field]}</legend>

        {items.length === 0 && (
          <p className="text-sm text-slate-500">
            No {fieldLabels[field].toLowerCase()} yet.
          </p>
        )}

        {items.map((item, index) => (
          <div key={index} className="flex gap-2">
            <input
              {...groupControlProps(field)}
              required
              placeholder={itemLabel}
              aria-label={`${itemLabel} ${index + 1}`}
              value={item}
              onChange={(event) =>
                saveItems(
                  items.map((current, itemIndex) =>
                    itemIndex === index ? event.currentTarget.value : current,
                  ),
                  event.currentTarget,
                )
              }
              className={`${controlClassName} min-w-0 flex-1`}
            />
            <button
              type="button"
              onClick={() =>
                saveItems(items.filter((_, itemIndex) => itemIndex !== index))
              }
              className={secondaryButtonClassName}
            >
              Remove
            </button>
          </div>
        ))}

        <button
          type="button"
          onClick={() => saveItems([...items, ""])}
          className={`${secondaryButtonClassName} w-fit`}
        >
          + Add {itemLabel.toLowerCase()}
        </button>

        <input type="hidden" name={field} value={textListToJson(field, items)} />
        {renderError(field)}
      </fieldset>
    );
  }

  function renderSpeakers() {
    const speakers = readSpeakers(values.speakers);

    function saveSpeakers(nextSpeakers: SpeakerDraft[], control?: EditableControl) {
      setFieldValue("speakers", JSON.stringify(nextSpeakers), control);
    }

    function updateSpeaker(
      index: number,
      changes: Partial<SpeakerDraft>,
      control: EditableControl,
    ) {
      saveSpeakers(
        speakers.map((speaker, speakerIndex) =>
          speakerIndex === index ? { ...speaker, ...changes } : speaker,
        ),
        control,
      );
    }

    return (
      <fieldset className="grid gap-2">
        <legend className={`${labelClassName} mb-1`}>{fieldLabels.speakers}</legend>

        {speakers.length === 0 && (
          <p className="text-sm text-slate-500">No speakers yet.</p>
        )}

        {speakers.map((speaker, index) => (
          <div
            key={index}
            className="grid gap-2 border border-slate-200 p-3 sm:grid-cols-[1fr_1fr_11rem_auto]"
          >
            <input
              {...groupControlProps("speakers")}
              required
              placeholder="Name"
              aria-label={`Speaker ${index + 1} name`}
              value={speaker.name}
              onChange={(event) =>
                updateSpeaker(index, { name: event.currentTarget.value }, event.currentTarget)
              }
              className={`${controlClassName} min-w-0`}
            />
            <input
              {...groupControlProps("speakers")}
              placeholder="Topic or song (optional)"
              aria-label={`Speaker ${index + 1} topic`}
              value={speaker.topic}
              onChange={(event) =>
                updateSpeaker(index, { topic: event.currentTarget.value }, event.currentTarget)
              }
              className={`${controlClassName} min-w-0`}
            />
            <select
              {...groupControlProps("speakers")}
              aria-label={`Speaker ${index + 1} type`}
              value={speaker.type}
              onChange={(event) =>
                updateSpeaker(
                  index,
                  {
                    type:
                      event.currentTarget.value === "musical-number"
                        ? "musical-number"
                        : "speaker",
                  },
                  event.currentTarget,
                )
              }
              className={selectClassName}
            >
              <option value="speaker">Speaker</option>
              <option value="musical-number">Musical number</option>
            </select>
            <button
              type="button"
              onClick={() =>
                saveSpeakers(speakers.filter((_, speakerIndex) => speakerIndex !== index))
              }
              className={secondaryButtonClassName}
            >
              Remove
            </button>
          </div>
        ))}

        <button
          type="button"
          onClick={() =>
            saveSpeakers([...speakers, { name: "", topic: "", type: "speaker" }])
          }
          className={`${secondaryButtonClassName} w-fit`}
        >
          + Add speaker
        </button>

        <input type="hidden" name="speakers" value={JSON.stringify(speakers)} />
        {renderError("speakers")}
      </fieldset>
    );
  }

  return (
    <form action={formAction} className="mt-6 grid gap-4">
      {state.message && (
        <p role="alert" className="text-sm text-red-700">
          {state.message}
        </p>
      )}

      <div className="grid gap-1">
        {renderLabel("date")}
        <DatePicker
          id={fieldId("date")}
          name="date"
          value={values.date ?? ""}
          onChange={(nextDate) => setFieldValue("date", nextDate)}
          invalid={getErrors("date").length > 0}
          describedBy={errorId("date")}
          className={controlClassName}
        />
        {renderError("date")}
      </div>

      <div className="grid gap-1">
        {renderLabel("meetingType")}
        <select
          {...controlProps("meetingType")}
          name="meetingType"
          required
          className={selectClassName}
        >
          <option value="testimony">Testimony</option>
          <option value="regular">Regular</option>
          <option value="stake">Stake</option>
          <option value="general">General</option>
        </select>
        {renderError("meetingType")}
      </div>

      <div className="grid gap-1">
        {renderLabel("presiding")}
        <input
          {...controlProps("presiding")}
          name="presiding"
          required
          className={controlClassName}
        />
        {renderError("presiding")}
      </div>

      <div className="grid gap-1">
        {renderLabel("conducting")}
        <input
          {...controlProps("conducting")}
          name="conducting"
          required
          className={controlClassName}
        />
        {renderError("conducting")}
      </div>

      {renderTextList("announcements", "Announcement")}

      {renderHymn("openingHymn")}

      <div className="grid gap-1">
        {renderLabel("openingPrayer")}
        <input
          {...controlProps("openingPrayer")}
          name="openingPrayer"
          required
          className={controlClassName}
        />
        {renderError("openingPrayer")}
      </div>

      {renderTextList("wardBusiness", "Ward business item")}

      <div className="grid gap-1">
        {renderLabel("stakeBusiness")}
        <select
          {...controlProps("stakeBusiness")}
          name="stakeBusiness"
          required
          className={selectClassName}
        >
          <option value="true">Yes</option>
          <option value="false">No</option>
        </select>
        {renderError("stakeBusiness")}
      </div>

      {renderHymn("sacramentHymn")}

      {renderSpeakers()}

      {renderHymn("closingHymn")}

      <div className="grid gap-1">
        {renderLabel("closingPrayer")}
        <input
          {...controlProps("closingPrayer")}
          name="closingPrayer"
          required
          className={controlClassName}
        />
        {renderError("closingPrayer")}
      </div>

      <button
        type="submit"
        disabled={isPending}
        className={
          mode === "create"
            ? "mt-2 w-fit rounded-sm bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-700 disabled:opacity-60"
            : "mt-2 w-fit rounded-sm bg-[var(--color-primary)] px-4 py-2 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-60"
        }
      >
        {isPending ? "Saving…" : mode === "create" ? "Create meeting" : "Save changes"}
      </button>
    </form>
  );
}