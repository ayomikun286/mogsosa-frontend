import React, { useEffect, useMemo, useState } from "react";
import { MapPin, Briefcase, FileText, CheckCircle2 } from "lucide-react";

const INITIAL_VISIBILITY = {
  listedInDirectory: true, // "yes" | "no"
  townAndCountry: "all", // "all" | "set" | "me"
  profession: "all", // "all" | "set" | "me"
  shortBio: "set", // "all" | "set" | "me"
};

function getInitials(name = "Demo Member") {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");
}

function RadioOptionCard({
  name,
  checked,
  onChange,
  title,
  description = "",
}) {
  return (
    <label
      className={`flex items-start gap-3 rounded-2xl border px-4 py-3.5 transition-colors cursor-pointer ${checked
        ? "border-heritage-800 bg-[#fdf7f6]"
        : "border-ivory-300/90 bg-white hover:border-ivory-300 hover:bg-ivory-50/50"
        }`}
    >
      <span
        aria-hidden="true"
        className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${checked ? "border-heritage-800" : "border-ivory-300 bg-white"
          }`}
      >
        {checked && (
          <span className="h-2 w-2 rounded-full bg-heritage-800" />
        )}
      </span>

      <input
        type="radio"
        name={name}
        checked={checked}
        onChange={onChange}
        className="sr-only"
      />

      <div className="min-w-0 space-y-0.5">
        <p className="text-sm font-semibold text-heritage-950 leading-snug">
          {title}
        </p>
        {description && (
          <p className="text-xs leading-relaxed text-ink-muted">
            {description}
          </p>
        )}
      </div>
    </label>
  );
}

function DirectoryVisibilityTab({
  memberName = "Member",
  setName = "Year Set not available",
  townOrCity = "",
  countryOfResidence = "",
  profession = "",
  bio = "",
  initialSettings = INITIAL_VISIBILITY,
  onSaveVisibility = null,
}) {
  const [savedSettings, setSavedSettings] = useState(initialSettings);
  const [settings, setSettings] = useState(initialSettings);
  const [saving, setSaving] = useState(false);
  const [savedMessage, setSavedMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");



  useEffect(() => {
    setSettings(initialSettings);
    setSavedSettings(initialSettings);
  }, [initialSettings]);

  const isDirty = useMemo(() => {
    return JSON.stringify(settings) !== JSON.stringify(savedSettings);
  }, [settings, savedSettings]);

  const updateSetting = (key, value) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
    if (savedMessage) setSavedMessage("");
    if (errorMessage) setErrorMessage("");
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!isDirty || saving) return;

    if (!onSaveVisibility) {
      setErrorMessage("Saving privacy preferences is not available yet.");
      return;
    }

    try {
      setSaving(true);
      setErrorMessage("");
      setSavedMessage("");

      const result = await onSaveVisibility(settings);

      const updatedSettings = result?.directoryVisibility || settings;

      setSettings(updatedSettings);
      setSavedSettings(updatedSettings);
      setSavedMessage("Your directory privacy preferences have been saved.");

    } catch (err) {
      setErrorMessage(
        err?.message ||
        "Could not save your privacy preferences. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  // How a member from ANOTHER set sees the user
  const locationText = useMemo(() => {
    if (!settings.listedInDirectory) return null;
    if (settings.townAndCountry !== "all") return null;
    const parts = [townOrCity, countryOfResidence].filter(Boolean);
    return parts.length > 0 ? parts.join(", ") : null;
  }, [settings.listedInDirectory, settings.townAndCountry, townOrCity, countryOfResidence]);

  const professionText = useMemo(() => {
    if (!settings.listedInDirectory) return null;
    if (settings.profession !== "all") return "Profession not shared";
    return profession?.trim() ? profession.trim() : "Profession not shared";
  }, [settings.listedInDirectory, settings.profession, profession]);

  const bioText = useMemo(() => {
    if (!settings.listedInDirectory) return null;
    if (settings.shortBio !== "all") return null;
    return bio?.trim() ? bio.trim() : null;
  }, [settings.listedInDirectory, settings.shortBio, bio]);

  return (
    <form
      onSubmit={handleSave}
      className="rounded-3xl border border-ivory-200 bg-white p-6 sm:p-8 shadow-2xs"
    >
      {/* items-start is required so the right column can use sticky positioning */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Scrollable Controls Column */}
        <div className="lg:col-span-7 space-y-7">
          {/* 1. Appear in the member directory? */}
          <fieldset className="space-y-3">
            <legend className="text-sm font-semibold text-heritage-950">
              Appear in the member directory?{" "}
              <span className="text-heritage-800">*</span>
            </legend>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <RadioOptionCard
                name="listedInDirectory"
                checked={settings.listedInDirectory === true}
                onChange={() => updateSetting("listedInDirectory", true)}
                title="Yes, list me"
                description="Verified members can find you by name and set."
              />
              <RadioOptionCard
                name="listedInDirectory"
                checked={settings.listedInDirectory === false}
                onChange={() => updateSetting("listedInDirectory", false)}
                title="No, keep me hidden"
                description="You can still use every other part of the website."
              />
            </div>
          </fieldset>

          {/* 2. Who can see your town and country? */}
          <fieldset className="space-y-3">
            <legend className="text-sm font-semibold text-heritage-950">
              Who can see your town and country?{" "}
              <span className="text-heritage-800">*</span>
            </legend>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <RadioOptionCard
                name="townAndCountry"
                checked={settings.townAndCountry === "all"}
                onChange={() => updateSetting("townAndCountry", "all")}
                title="All verified members"
              />
              <RadioOptionCard
                name="townAndCountry"
                checked={settings.townAndCountry === "set"}
                onChange={() => updateSetting("townAndCountry", "set")}
                title="My graduating set only"
              />
              <RadioOptionCard
                name="townAndCountry"
                checked={settings.townAndCountry === "me"}
                onChange={() => updateSetting("townAndCountry", "me")}
                title="Only me"
              />
            </div>
          </fieldset>

          {/* 3. Who can see your profession? */}
          <fieldset className="space-y-3">
            <legend className="text-sm font-semibold text-heritage-950">
              Who can see your profession?{" "}
              <span className="text-heritage-800">*</span>
            </legend>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <RadioOptionCard
                name="profession"
                checked={settings.profession === "all"}
                onChange={() => updateSetting("profession", "all")}
                title="All verified members"
              />
              <RadioOptionCard
                name="profession"
                checked={settings.profession === "set"}
                onChange={() => updateSetting("profession", "set")}
                title="My graduating set only"
              />
              <RadioOptionCard
                name="profession"
                checked={settings.profession === "me"}
                onChange={() => updateSetting("profession", "me")}
                title="Only me"
              />
            </div>
          </fieldset>

          {/* 4. Who can see your short biography? */}
          <fieldset className="space-y-3">
            <legend className="text-sm font-semibold text-heritage-950">
              Who can see your short biography?{" "}
              <span className="text-heritage-800">*</span>
            </legend>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <RadioOptionCard
                name="shortBio"
                checked={settings.shortBio === "all"}
                onChange={() => updateSetting("shortBio", "all")}
                title="All verified members"
              />
              <RadioOptionCard
                name="shortBio"
                checked={settings.shortBio === "set"}
                onChange={() => updateSetting("shortBio", "set")}
                title="My graduating set only"
              />
              <RadioOptionCard
                name="shortBio"
                checked={settings.shortBio === "me"}
                onChange={() => updateSetting("shortBio", "me")}
                title="Only me"
              />
            </div>
          </fieldset>

          {/* Privacy Guarantee Callout */}
          <div className="rounded-2xl border border-ivory-200 bg-[#faf7f2] px-4 py-3.5 text-xs sm:text-sm leading-relaxed text-ink-muted">
            Your email address, phone number and membership number are never
            shown to other members.
          </div>

          {errorMessage && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs sm:text-sm font-semibold text-red-800">
              {errorMessage}
            </div>
          )}

          {savedMessage && (
            <div className="rounded-xl border border-emerald-200 bg-[#edf8f1] px-4 py-3 text-xs sm:text-sm font-semibold text-emerald-900 flex items-center gap-2">
              <CheckCircle2 size={16} className="shrink-0 text-emerald-700" />
              <span>{savedMessage}</span>
            </div>
          )}

          {/* Save Button */}
          <div className="pt-1">
            <button
              type="submit"
              disabled={!isDirty || saving}
              className="rounded-xl bg-heritage-800 px-6 py-3 text-sm font-semibold text-white shadow-2xs transition-colors hover:bg-heritage-900 cursor-pointer disabled:bg-[#c59a9a] disabled:cursor-not-allowed"
            >
              {saving ? "Saving..." : "Save privacy preferences"}
            </button>
          </div>
        </div>

        {/* Right Sticky Preview Card */}
        <aside className="lg:col-span-5 lg:sticky lg:top-24 space-y-3">
          <h2 className="text-sm font-semibold text-heritage-950">
            How a member from another set sees you
          </h2>

          <div className="rounded-2xl border border-ivory-200/90 bg-white p-5 shadow-2xs">
            {!settings.listedInDirectory ? (
              <p className="text-sm text-ink-muted py-4">
                You are currently hidden from the member directory.
              </p>
            ) : (
              <div className="flex items-start gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-red-200/80 bg-[#fdf3f2] text-sm font-semibold text-heritage-800">
                  {getInitials(memberName)}
                </div>

                <div className="min-w-0 flex-1 space-y-1.5">
                  <h3 className="font-heading text-lg font-semibold text-heritage-950 leading-snug">
                    {memberName}
                  </h3>
                  <p className="text-sm font-semibold text-heritage-800">
                    {setName}
                  </p>

                  <div className="pt-1 space-y-1.5 text-xs sm:text-sm text-ink-muted">
                    {locationText && (
                      <p className="flex items-center gap-2">
                        <MapPin
                          size={15}
                          strokeWidth={1.8}
                          className="shrink-0 text-ink-muted"
                        />
                        <span>{locationText}</span>
                      </p>
                    )}

                    {professionText && (
                      <p className="flex items-center gap-2">
                        <Briefcase
                          size={15}
                          strokeWidth={1.8}
                          className="shrink-0 text-ink-muted"
                        />
                        <span>{professionText}</span>
                      </p>
                    )}

                    {bioText && (
                      <p className="flex items-start gap-2 pt-1 text-xs leading-relaxed text-ink-muted">
                        <FileText
                          size={15}
                          strokeWidth={1.8}
                          className="mt-0.5 shrink-0 text-ink-muted"
                        />
                        <span>{bioText}</span>
                      </p>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>

          <p className="text-xs leading-relaxed text-ink-muted">
            Updates as you change the options. Save to keep them.
          </p>
        </aside>
      </div>
    </form>
  );
}

export default DirectoryVisibilityTab;