
import { useEffect, useState } from "react";
import {
  CalendarDays,
  MapPin,
  Video,
  Users,
  Plus,
  Trash2,
} from "lucide-react";

const INITIAL_FORM = {
  title: "",
  subtitle: "",
  description: "",
  eventType: "general_meeting",
  format: "in_person",
  startAt: "",
  endAt: "",
  timezone: "Africa/Lagos",
  venue: {
    name: "",
    address: "",
  },
  onlineMeeting: {
    provider: "",
    joiningUrl: "",
    instructions: "",
  },
  audience: "everyone",
  yearSetIds: [],
  registrationEnabled: false,
  capacity: "",
  registrationDeadline: "",
  registrationNote: "",
  programme: [],
  programmeNote: "",
};

const EVENT_TYPES = [
  ["general_meeting", "General Meeting"],
  ["executive_meeting", "Executive Meeting"],
  ["quarterly_meeting", "Quarterly Meeting"],
  ["agm", "Annual General Meeting"],
  ["webinar", "Webinar"],
  ["reunion", "Reunion"],
  ["social_gathering", "Social Gathering"],
  ["briefing", "Briefing"],
  ["other", "Other"],
];

const FORMATS = [
  ["in_person", "In person"],
  ["virtual", "Virtual"],
  ["hybrid", "Hybrid"],
];

const AUDIENCES = [
  ["everyone", "Everyone"],
  ["verified_members", "Verified Members"],
  ["executive_only", "Executive Only"],
  ["class_set", "Selected Class Sets"],
];

const PROVIDERS = [
  ["zoom", "Zoom"],
  ["google_meet", "Google Meet"],
  ["microsoft_teams", "Microsoft Teams"],
  ["other", "Other"],
];

const inputClass =
  "w-full rounded-xl border border-[#e7dfd2] bg-white px-4 py-3 text-sm text-[#29231e] outline-none transition focus:border-[#8e1b1b] focus:ring-2 focus:ring-[#8e1b1b]/10";

const labelClass =
  "mb-2 block text-sm font-semibold text-[#463b32]";

const sectionClass =
  "rounded-2xl border border-[#eee6dc] bg-[#fffdf9] p-5 sm:p-6";

const buttonClass =
  "inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50";

const getId = (value) => {
  if (!value) return "";

  if (typeof value === "string") return value;

  return String(value._id || value.id || "");
};

const toDateTimeLocal = (
  value,
  timeZone = "Africa/Lagos"
) => {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  try {
    const parts = new Intl.DateTimeFormat("en-GB", {
      timeZone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    }).formatToParts(date);

    const values = Object.fromEntries(
      parts.map(({ type, value }) => [type, value])
    );

    return `${values.year}-${values.month}-${values.day}T${values.hour}:${values.minute}`;
  } catch {
    return "";
  }
};

const toISOStringInTimeZone = (value, timeZone) => {
  if (!value) return null;

  const [datePart, timePart] = value.split("T");

  if (!datePart || !timePart) return null;

  const [year, month, day] = datePart.split("-").map(Number);
  const [hour, minute] = timePart.split(":").map(Number);

  if (
    !year ||
    !month ||
    !day ||
    Number.isNaN(hour) ||
    Number.isNaN(minute)
  ) {
    return null;
  }

  const desiredTime = Date.UTC(
    year,
    month - 1,
    day,
    hour,
    minute
  );

  let timestamp = desiredTime;

  try {
    for (let i = 0; i < 3; i += 1) {
      const parts = new Intl.DateTimeFormat("en-GB", {
        timeZone,
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hourCycle: "h23",
      }).formatToParts(new Date(timestamp));

      const values = Object.fromEntries(
        parts.map(({ type, value }) => [type, value])
      );

      const representedTime = Date.UTC(
        Number(values.year),
        Number(values.month) - 1,
        Number(values.day),
        Number(values.hour),
        Number(values.minute),
        Number(values.second)
      );

      timestamp += desiredTime - representedTime;
    }

    return new Date(timestamp).toISOString();
  } catch {
    return null;
  }
};

const EventForm = ({
  user,
  yearSets = [],
  initialData = null,
  onSubmit,
  onCancel,
  loading = false,
}) => {
  const isEditing = Boolean(initialData?._id || initialData?.id);

  const roles = user?.roles || [];

  const isPrivileged =
    roles.includes("pro") || roles.includes("executive");

  const isYearSetLeader =
    !isPrivileged && roles.includes("yearSetLeader");

  const assignedYearSetId = getId(user?.yearSetId);

  const [form, setForm] = useState({
    ...INITIAL_FORM,
    venue: { ...INITIAL_FORM.venue },
    onlineMeeting: { ...INITIAL_FORM.onlineMeeting },
    yearSetIds: [],
    programme: [],
  });

  const [programmeItem, setProgrammeItem] = useState({
    time: "",
    item: "",
  });

  const [error, setError] = useState("");

  useEffect(() => {
    if (!initialData) {
      setForm({
        ...INITIAL_FORM,
        venue: { ...INITIAL_FORM.venue },
        onlineMeeting: { ...INITIAL_FORM.onlineMeeting },
        audience: isYearSetLeader ? "class_set" : "everyone",
        yearSetIds:
          isYearSetLeader && assignedYearSetId
            ? [assignedYearSetId]
            : [],
        programme: [],
      });

      setProgrammeItem({ time: "", item: "" });
      setError("");

      return;
    }

    const timezone = initialData.timezone || "Africa/Lagos";

    const yearSetIds = Array.isArray(initialData.yearSetIds)
      ? initialData.yearSetIds.map(getId).filter(Boolean)
      : [];

    setForm({
      title: initialData.title || "",
      subtitle: initialData.subtitle || "",
      description: initialData.description || "",
      eventType: initialData.eventType || "general_meeting",
      format: initialData.format || "in_person",

      startAt: toDateTimeLocal(initialData.startAt, timezone),
      endAt: toDateTimeLocal(initialData.endAt, timezone),
      timezone,

      venue: {
        name: initialData.venue?.name || "",
        address: initialData.venue?.address || "",
      },

      onlineMeeting: {
        provider: initialData.onlineMeeting?.provider || "",
        joiningUrl: initialData.onlineMeeting?.joiningUrl || "",
        instructions: initialData.onlineMeeting?.instructions || "",
      },

      audience: isYearSetLeader
        ? "class_set"
        : initialData.audience || "everyone",

      yearSetIds: isYearSetLeader
        ? assignedYearSetId
          ? [assignedYearSetId]
          : []
        : yearSetIds,

      registrationEnabled: Boolean(initialData.registrationEnabled),

      capacity:
        initialData.capacity == null
          ? ""
          : String(initialData.capacity),

      registrationDeadline: toDateTimeLocal(
        initialData.registrationDeadline,
        timezone
      ),

      registrationNote: initialData.registrationNote || "",

      programme: Array.isArray(initialData.programme)
        ? initialData.programme.map((item) => ({
            time: item.time || "",
            item: item.item || "",
          }))
        : [],

      programmeNote: initialData.programmeNote || "",
    });

    setProgrammeItem({ time: "", item: "" });
    setError("");
  }, [initialData, isYearSetLeader, assignedYearSetId]);

  const updateField = (name, value) => {
    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const updateNestedField = (section, name, value) => {
    setForm((previous) => ({
      ...previous,
      [section]: {
        ...previous[section],
        [name]: value,
      },
    }));
  };

  const handleAudienceChange = (audience) => {
    if (isYearSetLeader) return;

    setForm((previous) => ({
      ...previous,
      audience,
      yearSetIds:
        audience === "class_set" ? previous.yearSetIds : [],
    }));
  };

  const toggleYearSet = (yearSetId) => {
    if (isYearSetLeader) return;

    setForm((previous) => {
      const exists = previous.yearSetIds.includes(yearSetId);

      return {
        ...previous,
        yearSetIds: exists
          ? previous.yearSetIds.filter((id) => id !== yearSetId)
          : [...previous.yearSetIds, yearSetId],
      };
    });
  };

  const addProgrammeItem = () => {
    const item = programmeItem.item.trim();

    if (!item) return;

    setForm((previous) => ({
      ...previous,
      programme: [
        ...previous.programme,
        {
          time: programmeItem.time.trim(),
          item,
        },
      ],
    }));

    setProgrammeItem({ time: "", item: "" });
  };

  const removeProgrammeItem = (index) => {
    setForm((previous) => ({
      ...previous,
      programme: previous.programme.filter(
        (_, i) => i !== index
      ),
    }));
  };

  const handleSubmit = (action) => {
    setError("");

    if (!form.title.trim()) {
      setError("Please enter an event title.");
      return;
    }

    if (!form.description.trim()) {
      setError("Please enter an event description.");
      return;
    }

    if (!form.startAt || !form.endAt) {
      setError("Please provide the event start and end dates.");
      return;
    }

    const startAt = toISOStringInTimeZone(
      form.startAt,
      form.timezone
    );

    const endAt = toISOStringInTimeZone(
      form.endAt,
      form.timezone
    );

    if (!startAt || !endAt) {
      setError("Please provide valid event dates and times.");
      return;
    }

    if (new Date(endAt) <= new Date(startAt)) {
      setError("The event end time must be after the start time.");
      return;
    }

    if (
      form.format !== "virtual" &&
      !form.venue.name.trim()
    ) {
      setError("Please provide the event venue.");
      return;
    }

    if (
      form.format !== "in_person" &&
      !form.onlineMeeting.joiningUrl.trim()
    ) {
      setError("Please provide the online meeting link.");
      return;
    }

    if (
      form.format !== "in_person" &&
      !/^https?:\/\//i.test(form.onlineMeeting.joiningUrl.trim())
    ) {
      setError("Please provide a valid online meeting URL.");
      return;
    }

    let yearSetIds = [...form.yearSetIds];
    let audience = form.audience;

    if (isYearSetLeader) {
      if (!assignedYearSetId) {
        setError(
          "Your account does not have an assigned Class Set."
        );
        return;
      }

      audience = "class_set";
      yearSetIds = [assignedYearSetId];
    }

    if (audience === "class_set" && yearSetIds.length === 0) {
      setError("Please select at least one Class Set.");
      return;
    }

    if (
      form.registrationEnabled &&
      form.capacity !== ""
    ) {
      const capacity = Number(form.capacity);

      if (!Number.isInteger(capacity) || capacity < 1) {
        setError(
          "Registration capacity must be a positive whole number."
        );
        return;
      }
    }

    const registrationDeadline =
      form.registrationEnabled && form.registrationDeadline
        ? toISOStringInTimeZone(
            form.registrationDeadline,
            form.timezone
          )
        : null;

    if (
      form.registrationEnabled &&
      form.registrationDeadline &&
      !registrationDeadline
    ) {
      setError("Please provide a valid registration deadline.");
      return;
    }

    const payload = {
      title: form.title.trim(),
      subtitle: form.subtitle.trim(),
      description: form.description.trim(),

      eventType: form.eventType,
      format: form.format,

      startAt,
      endAt,
      timezone: form.timezone,

      venue: {
        name: form.venue.name.trim(),
        address: form.venue.address.trim(),
      },

      onlineMeeting: {
        provider: form.onlineMeeting.provider,
        joiningUrl: form.onlineMeeting.joiningUrl.trim(),
        instructions: form.onlineMeeting.instructions.trim(),
      },

      audience,
      yearSetIds:
        audience === "class_set" ? yearSetIds : [],

      registrationEnabled: form.registrationEnabled,

      capacity:
        form.registrationEnabled && form.capacity !== ""
          ? Number(form.capacity)
          : null,

      registrationDeadline,

      registrationNote: form.registrationEnabled
        ? form.registrationNote.trim()
        : "",

      programme: form.programme.map((item) => ({
        time: item.time,
        item: item.item,
      })),

      programmeNote: form.programmeNote.trim(),

      action,
    };

    onSubmit?.(payload);
  };

  return (
    <div className="w-full space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#a17b35]">
            MOGSOSA Connect
          </p>

          <h2 className="mt-1 text-2xl font-bold text-[#342820]">
            {isEditing ? "Edit Event" : "Create Event"}
          </h2>

          <p className="mt-1 text-sm text-[#81766b]">
            Provide the details of your event below.
          </p>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {isEditing && initialData?.status === "published" && (
        <div className="rounded-xl border border-[#e8d9bd] bg-[#faf5e9] px-4 py-3 text-sm text-[#76551f]">
          {isYearSetLeader ? (
            <>
              Submitting changes sends this event back for PRO
              review. Saving as draft changes its status to draft.
            </>
          ) : (
            <>
              This event is already published. Saving as draft will
              not unpublish it. Use the publish action to save and
              publish your updated details.
            </>
          )}
        </div>
      )}

      {/* Basic information */}
      <section className={sectionClass}>
        <h3 className="mb-5 text-lg font-bold text-[#342820]">
          Basic Information
        </h3>

        <div className="space-y-5">
          <div>
            <label className={labelClass}>Event Title *</label>
            <input
              className={inputClass}
              value={form.title}
              onChange={(e) => updateField("title", e.target.value)}
              placeholder="e.g. MOGSOSA Annual General Meeting"
              required
            />
          </div>

          <div>
            <label className={labelClass}>Subtitle</label>
            <input
              className={inputClass}
              value={form.subtitle}
              onChange={(e) => updateField("subtitle", e.target.value)}
              placeholder="A short supporting title"
            />
          </div>

          <div>
            <label className={labelClass}>Description *</label>
            <textarea
              className={inputClass}
              rows={5}
              value={form.description}
              onChange={(e) =>
                updateField("description", e.target.value)
              }
              placeholder="Describe the event..."
            />
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className={labelClass}>Event Type *</label>
              <select
                className={inputClass}
                value={form.eventType}
                onChange={(e) =>
                  updateField("eventType", e.target.value)
                }
              >
                {EVENT_TYPES.map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className={labelClass}>Event Format *</label>
              <select
                className={inputClass}
                value={form.format}
                onChange={(e) =>
                  updateField("format", e.target.value)
                }
              >
                {FORMATS.map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </section>

      {/* Date and time */}
      <section className={sectionClass}>
        <div className="mb-5 flex items-center gap-2">
          <CalendarDays className="text-[#8e1b1b]" size={20} />
          <h3 className="text-lg font-bold text-[#342820]">
            Date and Time
          </h3>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className={labelClass}>Start Date and Time *</label>
            <input
              type="datetime-local"
              className={inputClass}
              value={form.startAt}
              onChange={(e) => updateField("startAt", e.target.value)}
            />
          </div>

          <div>
            <label className={labelClass}>End Date and Time *</label>
            <input
              type="datetime-local"
              className={inputClass}
              value={form.endAt}
              onChange={(e) => updateField("endAt", e.target.value)}
            />
          </div>

          <div className="sm:col-span-2">
            <label className={labelClass}>Timezone</label>
            <select
              className={inputClass}
              value={form.timezone}
              onChange={(e) => updateField("timezone", e.target.value)}
            >
              <option value="Africa/Lagos">Africa/Lagos (WAT)</option>
              <option value="UTC">UTC</option>
              <option value="Europe/London">Europe/London</option>
              <option value="America/New_York">America/New_York</option>
            </select>
          </div>
        </div>
      </section>

      {/* Venue */}
      {form.format !== "virtual" && (
        <section className={sectionClass}>
          <div className="mb-5 flex items-center gap-2">
            <MapPin className="text-[#8e1b1b]" size={20} />
            <h3 className="text-lg font-bold text-[#342820]">
              Venue Details
            </h3>
          </div>

          <div className="space-y-4">
            <div>
              <label className={labelClass}>Venue Name *</label>
              <input
                className={inputClass}
                value={form.venue.name}
                onChange={(e) =>
                  updateNestedField("venue", "name", e.target.value)
                }
                placeholder="Venue or location name"
              />
            </div>

            <div>
              <label className={labelClass}>Venue Address</label>
              <input
                className={inputClass}
                value={form.venue.address}
                onChange={(e) =>
                  updateNestedField("venue", "address", e.target.value)
                }
                placeholder="Full address"
              />
            </div>
          </div>
        </section>
      )}

      {/* Online meeting */}
      {form.format !== "in_person" && (
        <section className={sectionClass}>
          <div className="mb-5 flex items-center gap-2">
            <Video className="text-[#8e1b1b]" size={20} />
            <h3 className="text-lg font-bold text-[#342820]">
              Online Meeting Details
            </h3>
          </div>

          <div className="space-y-4">
            <div>
              <label className={labelClass}>Meeting Provider</label>
              <select
                className={inputClass}
                value={form.onlineMeeting.provider}
                onChange={(e) =>
                  updateNestedField(
                    "onlineMeeting",
                    "provider",
                    e.target.value
                  )
                }
              >
                <option value="">Select provider</option>
                {PROVIDERS.map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className={labelClass}>Joining URL *</label>
              <input
                type="url"
                className={inputClass}
                value={form.onlineMeeting.joiningUrl}
                onChange={(e) =>
                  updateNestedField(
                    "onlineMeeting",
                    "joiningUrl",
                    e.target.value
                  )
                }
                placeholder="https://..."
              />
            </div>

            <div>
              <label className={labelClass}>Joining Instructions</label>
              <textarea
                rows={3}
                className={inputClass}
                value={form.onlineMeeting.instructions}
                onChange={(e) =>
                  updateNestedField(
                    "onlineMeeting",
                    "instructions",
                    e.target.value
                  )
                }
                placeholder="Optional joining instructions"
              />
            </div>
          </div>
        </section>
      )}

      {/* Audience */}
      <section className={sectionClass}>
        <div className="mb-5 flex items-center gap-2">
          <Users className="text-[#8e1b1b]" size={20} />
          <h3 className="text-lg font-bold text-[#342820]">
            Event Audience
          </h3>
        </div>

        {isYearSetLeader ? (
          <div className="rounded-xl border border-[#e8d9bd] bg-[#faf5e9] p-4">
            <p className="text-sm font-semibold text-[#6e4d1c]">
              Class Set Event
            </p>

            <p className="mt-1 text-sm text-[#76695b]">
              This event will only be available to your assigned
              Class Set.
            </p>

            <p className="mt-2 text-sm font-bold text-[#342820]">
              {user?.yearSetId?.name ||
                user?.yearSetName ||
                "Your assigned Class Set"}
            </p>
          </div>
        ) : (
          <>
            <div>
              <label className={labelClass}>
                Who can access this event?
              </label>

              <select
                className={inputClass}
                value={form.audience}
                onChange={(e) =>
                  handleAudienceChange(e.target.value)
                }
              >
                {AUDIENCES.map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </div>

            {form.audience === "class_set" && (
              <div className="mt-5">
                <label className={labelClass}>
                  Select Class Sets *
                </label>

                {yearSets.length === 0 ? (
                  <p className="rounded-xl bg-[#f8f4ed] p-4 text-sm text-[#81766b]">
                    No Class Sets are available.
                  </p>
                ) : (
                  <div className="grid gap-3 sm:grid-cols-2">
                    {yearSets.map((yearSet) => {
                      const id = getId(yearSet);

                      if (!id) return null;

                      const checked = form.yearSetIds.includes(id);

                      return (
                        <label
                          key={id}
                          className={`flex cursor-pointer items-center gap-3 rounded-xl border p-4 transition ${
                            checked
                              ? "border-[#8e1b1b] bg-[#8e1b1b]/5"
                              : "border-[#e7dfd2] bg-white hover:border-[#c9a227]"
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleYearSet(id)}
                            className="h-4 w-4 accent-[#8e1b1b]"
                          />

                          <span className="text-sm font-medium text-[#463b32]">
                            {yearSet.name ||
                              `Class of ${yearSet.graduationYear}`}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </section>

      {/* Registration */}
      <section className={sectionClass}>
        <h3 className="mb-5 text-lg font-bold text-[#342820]">
          Registration
        </h3>

        <label className="flex cursor-pointer items-center gap-3">
          <input
            type="checkbox"
            checked={form.registrationEnabled}
            onChange={(e) =>
              updateField("registrationEnabled", e.target.checked)
            }
            className="h-4 w-4 accent-[#8e1b1b]"
          />

          <span className="text-sm font-medium text-[#463b32]">
            Enable event registration
          </span>
        </label>

        {form.registrationEnabled && (
          <div className="mt-5 space-y-4">
            <div>
              <label className={labelClass}>
                Registration Capacity
              </label>

              <input
                type="number"
                min="1"
                step="1"
                className={inputClass}
                value={form.capacity}
                onChange={(e) =>
                  updateField("capacity", e.target.value)
                }
                placeholder="Leave blank for unlimited"
              />
            </div>

            <div>
              <label className={labelClass}>
                Registration Deadline
              </label>

              <input
                type="datetime-local"
                className={inputClass}
                value={form.registrationDeadline}
                onChange={(e) =>
                  updateField("registrationDeadline", e.target.value)
                }
              />
            </div>

            <div>
              <label className={labelClass}>
                Registration Note
              </label>

              <textarea
                rows={3}
                className={inputClass}
                value={form.registrationNote}
                onChange={(e) =>
                  updateField("registrationNote", e.target.value)
                }
                placeholder="Additional registration information"
              />
            </div>
          </div>
        )}
      </section>

      {/* Programme */}
      <section className={sectionClass}>
        <h3 className="mb-2 text-lg font-bold text-[#342820]">
          Event Programme
        </h3>

        <p className="mb-5 text-sm text-[#81766b]">
          Add the planned activities for this event.
        </p>

        <div className="grid gap-3 sm:grid-cols-[140px_1fr_auto]">
          <input
            type="text"
            className={inputClass}
            value={programmeItem.time}
            onChange={(e) =>
              setProgrammeItem((previous) => ({
                ...previous,
                time: e.target.value,
              }))
            }
            placeholder="e.g. 10:00 AM"
          />

          <input
            type="text"
            className={inputClass}
            value={programmeItem.item}
            onChange={(e) =>
              setProgrammeItem((previous) => ({
                ...previous,
                item: e.target.value,
              }))
            }
            placeholder="Activity or programme item"
          />

          <button
            type="button"
            disabled={loading || !programmeItem.item.trim()}
            onClick={addProgrammeItem}
            className={`${buttonClass} bg-[#f1e8d8] text-[#704d20] hover:bg-[#e9dcc5]`}
          >
            <Plus size={17} />
            Add
          </button>
        </div>

        {form.programme.length > 0 && (
          <div className="mt-4 space-y-2">
            {form.programme.map((item, index) => (
              <div
                key={`${item.time}-${index}`}
                className="flex items-center justify-between gap-3 rounded-xl border border-[#eee6dc] bg-white p-3"
              >
                <div>
                  <p className="text-sm font-bold text-[#8e1b1b]">
                    {item.time || "Time not specified"}
                  </p>

                  <p className="text-sm text-[#463b32]">
                    {item.item}
                  </p>
                </div>

                <button
                  type="button"
                  disabled={loading}
                  onClick={() => removeProgrammeItem(index)}
                  className="rounded-lg p-2 text-red-600 hover:bg-red-50 disabled:opacity-50"
                  aria-label="Remove programme item"
                >
                  <Trash2 size={17} />
                </button>
              </div>
            ))}
          </div>
        )}

        <div className="mt-5">
          <label className={labelClass}>Programme Note</label>

          <textarea
            rows={3}
            className={inputClass}
            value={form.programmeNote}
            onChange={(e) =>
              updateField("programmeNote", e.target.value)
            }
            placeholder="Additional programme information"
          />
        </div>
      </section>

      {/* Actions */}
      <div className="flex flex-col-reverse justify-end gap-3 border-t border-[#eee6dc] pt-5 sm:flex-row">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            disabled={loading}
            className={`${buttonClass} border border-[#e7dfd2] bg-white text-[#65594e] hover:bg-[#f8f4ed]`}
          >
            Cancel
          </button>
        )}

        <button
          type="button"
          disabled={loading}
          onClick={() => handleSubmit("save_draft")}
          className={`${buttonClass} border border-[#8e1b1b] text-[#8e1b1b] hover:bg-[#8e1b1b]/5`}
        >
          Save as Draft
        </button>

        <button
          type="button"
          disabled={loading}
          onClick={() => handleSubmit("submit")}
          className={`${buttonClass} bg-[#8e1b1b] text-white hover:bg-[#701515]`}
        >
          {loading
            ? "Please wait..."
            : isYearSetLeader
              ? "Submit for Review"
              : isEditing
                ? "Save & Publish"
                : "Publish Event"}
        </button>
      </div>
    </div>
  );
};

export default EventForm;
