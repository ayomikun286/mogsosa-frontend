
import React, { useEffect, useState } from "react";
import {
    X,
    Megaphone,
    LoaderCircle,
    Save,
    Send,
    AlertCircle,
    Eye
} from "lucide-react";
import { getAvailableYearSets } from "../../services/public/yearSetService.js";

import { createAnnouncement } from "../../services/Announcement/announcementService.js";
import AnnouncementPreviewModal from "./AnnouncementPreviewModal";
const CATEGORY_OPTIONS = [
    { value: "general_news", label: "General News" },
    { value: "class_set_updates", label: "Class Set Updates" },
    { value: "meetings_events", label: "Meetings and Events" },
    { value: "welfare_information", label: "Welfare Information" },
    { value: "school_development", label: "School Development" },
    { value: "heritage_history", label: "Heritage and History" },
];

const PRIORITY_OPTIONS = [
    { value: "general", label: "General" },
    { value: "important", label: "Important" },
    { value: "urgent", label: "Urgent" },
];

const AUDIENCE_OPTIONS = [
    { value: "everyone", label: "Everyone" },
    { value: "verified_members", label: "Verified members" },
    { value: "class_set", label: "Specific Class Set" },
    { value: "executive_only", label: "Executive officers" },
];

const INITIAL_FORM = {
    title: "",
    summary: "",
    content: "",
    category: "general_news",
    priority: "general",
    audience: "everyone",
    yearSetIds: [],
    publishToPublicPage: false,
    requiresExecutiveReview: false,
};

function CreateAnnouncementModal({ onClose, onSuccess }) {
    const [formState, setFormState] = useState(INITIAL_FORM);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [previewOpen, setPreviewOpen] = useState(false);

    const [yearSets, setYearSets] = useState([]);
    const [loadingYearSets, setLoadingYearSets] = useState(false);



    useEffect(() => {
        const fetchYearSets = async () => {
            try {
                setLoadingYearSets(true);

                const response = await getAvailableYearSets();

                setYearSets(response.yearSets || []);
            } catch (err) {
                setError(err.message || "Unable to load Class Sets.");
            } finally {
                setLoadingYearSets(false);
            }
        };

        fetchYearSets();
    }, []);

    useEffect(() => {
        const previousOverflow = document.body.style.overflow;

        document.body.style.overflow = "hidden";

        const handleEscape = (event) => {
            if (event.key === "Escape" && !saving) {
                onClose();
            }
        };

        window.addEventListener("keydown", handleEscape);

        return () => {
            document.body.style.overflow = previousOverflow;
            window.removeEventListener("keydown", handleEscape);
        };
    }, [onClose, saving]);

    const handleChange = (event) => {
        const { name, value, type, checked } = event.target;

        setFormState((current) => {
            const updated = {
                ...current,
                [name]: type === "checkbox" ? checked : value,
            };

            if (name === "audience" && value !== "class_set") {
                updated.yearSetIds = [];
                updated.publishToPublicPage = false;
            }

            return updated;
        });

        setError("");
    };

    const handleSubmit = async (action) => {
        setError("");

        if (!formState.title.trim()) {
            setError("Please enter an announcement title.");
            return;
        }

        if (!formState.content.trim()) {
            setError("Please enter the announcement content.");
            return;
        }

        if (
            formState.audience === "class_set" &&
            formState.yearSetIds.length === 0
        ) {
            setError("Please select at least one Class Set.");
            return;
        }

        const payload = {
            ...formState,
            title: formState.title.trim(),
            summary: formState.summary.trim(),
            content: formState.content.trim(),
            action,
        };

        try {
            setSaving(true);

            const response = await createAnnouncement(payload);

            onSuccess?.(response);
        } catch (err) {
            setError(err.message || "Unable to create announcement.");
        } finally {
            setSaving(false);
        }
    };


    const handleYearSetToggle = (yearSetId) => {
        setFormState((current) => {
            const isSelected = current.yearSetIds.includes(yearSetId);

            return {
                ...current,
                yearSetIds: isSelected
                    ? current.yearSetIds.filter((id) => id !== yearSetId)
                    : [...current.yearSetIds, yearSetId],
            };
        });

        setError("");
    };


    const inputClass =
        "w-full rounded-xl border border-ivory-200 bg-white px-4 py-3 text-sm text-heritage-950 outline-none transition focus:border-heritage-800 focus:ring-2 focus:ring-heritage-800/10";

    const labelClass =
        "mb-1.5 block text-sm font-semibold text-heritage-950";

    return (
        <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="create-announcement-title"
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-3 backdrop-blur-sm sm:p-6"
            onClick={() => !saving && onClose()}
        >
            <div
                className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-ivory-200 bg-white shadow-2xl"
                onClick={(event) => event.stopPropagation()}
            >
                {/* Header */}
                <div className="flex items-start justify-between gap-4 border-b border-ivory-200 px-5 py-5 sm:px-7">
                    <div className="flex items-start gap-3">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-heritage-800">
                            <Megaphone size={21} />
                        </div>

                        <div>
                            <h2
                                id="create-announcement-title"
                                className="font-heading text-xl font-semibold text-heritage-950 sm:text-2xl"
                            >
                                Create Announcement
                            </h2>

                            <p className="mt-1 text-sm text-ink-muted">
                                Share important updates with the MOGSOSA community.
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        disabled={saving}
                        aria-label="Close modal"
                        className="rounded-xl border border-ivory-200 p-2 text-ink-muted transition hover:bg-ivory-100 hover:text-heritage-950 disabled:opacity-50"
                    >
                        <X size={19} />
                    </button>
                </div>

                {/* Form */}
                <div className="overflow-y-auto px-5 py-6 sm:px-7">
                    <div className="space-y-5">
                        {error && (
                            <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                                <AlertCircle size={17} className="mt-0.5 shrink-0" />
                                <p>{error}</p>
                            </div>
                        )}

                        {/* Title */}
                        <div>
                            <label className={labelClass} htmlFor="announcement-title">
                                Announcement title <span className="text-red-600">*</span>
                            </label>

                            <input
                                id="announcement-title"
                                name="title"
                                type="text"
                                maxLength={200}
                                value={formState.title}
                                onChange={handleChange}
                                placeholder="Enter announcement title"
                                className={inputClass}
                            />

                            <p className="mt-1 text-right text-xs text-ink-muted">
                                {formState.title.length}/200
                            </p>
                        </div>

                        {/* Summary */}
                        <div>
                            <label className={labelClass} htmlFor="announcement-summary">
                                Short summary
                            </label>

                            <textarea
                                id="announcement-summary"
                                name="summary"
                                rows={2}
                                maxLength={500}
                                value={formState.summary}
                                onChange={handleChange}
                                placeholder="Give readers a brief overview..."
                                className={inputClass}
                            />

                            <p className="mt-1 text-right text-xs text-ink-muted">
                                {formState.summary.length}/500
                            </p>
                        </div>

                        {/* Content */}
                        <div>
                            <label className={labelClass} htmlFor="announcement-content">
                                Announcement content{" "}
                                <span className="text-red-600">*</span>
                            </label>

                            <textarea
                                id="announcement-content"
                                name="content"
                                rows={7}
                                value={formState.content}
                                onChange={handleChange}
                                placeholder="Write the full announcement here..."
                                className={`${inputClass} resize-y`}
                            />
                        </div>

                        {/* Category and Priority */}
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <div>
                                <label className={labelClass} htmlFor="announcement-category">
                                    Category
                                </label>

                                <select
                                    id="announcement-category"
                                    name="category"
                                    value={formState.category}
                                    onChange={handleChange}
                                    className={inputClass}
                                >
                                    {CATEGORY_OPTIONS.map((option) => (
                                        <option key={option.value} value={option.value}>
                                            {option.label}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className={labelClass} htmlFor="announcement-priority">
                                    Priority
                                </label>

                                <select
                                    id="announcement-priority"
                                    name="priority"
                                    value={formState.priority}
                                    onChange={handleChange}
                                    className={inputClass}
                                >
                                    {PRIORITY_OPTIONS.map((option) => (
                                        <option key={option.value} value={option.value}>
                                            {option.label}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        {/* Audience */}
                        <div>
                            <label className={labelClass} htmlFor="announcement-audience">
                                Target audience
                            </label>

                            <select
                                id="announcement-audience"
                                name="audience"
                                value={formState.audience}
                                onChange={handleChange}
                                className={inputClass}
                            >
                                {AUDIENCE_OPTIONS.map((option) => (
                                    <option key={option.value} value={option.value}>
                                        {option.label}
                                    </option>
                                ))}
                            </select>
                        </div>
                        {/* Class Set */}
                        {formState.audience === "class_set" && (
                            <div className="space-y-4 rounded-xl border border-ivory-200 bg-ivory-50/70 p-4">
                                <div>
                                    <h3 className="text-sm font-semibold text-heritage-950">
                                        Select Class Sets
                                    </h3>

                                    <p className="mt-1 text-xs text-ink-muted">
                                        Choose one or more Class Sets to receive this announcement.
                                    </p>
                                </div>

                                {loadingYearSets ? (
                                    <div className="flex items-center gap-2 py-4 text-sm text-ink-muted">
                                        <LoaderCircle size={17} className="animate-spin" />
                                        Loading Class Sets...
                                    </div>
                                ) : yearSets.length === 0 ? (
                                    <p className="rounded-lg bg-white p-4 text-sm text-ink-muted">
                                        No Class Sets are currently available.
                                    </p>
                                ) : (
                                    <div className="space-y-2">
    <div className="flex items-center justify-between">
        <span className="text-xs text-ink-muted">
            {formState.yearSetIds.length} of {yearSets.length} selected
        </span>

        <button
            type="button"
            onClick={() => {
                const allSelected =
                    formState.yearSetIds.length === yearSets.length;

                setFormState((current) => ({
                    ...current,
                    yearSetIds: allSelected
                        ? []
                        : yearSets.map((yearSet) => yearSet._id),
                }));
            }}
            className="text-xs font-semibold text-heritage-900 transition hover:text-heritage-700"
        >
                                                {formState.yearSetIds.length === yearSets.length
                                                    ? "Deselect All"
                                                    : "Select All"}
                                            </button>
                                        </div>

                                        <div className="grid max-h-64 grid-cols-1 gap-2 overflow-y-auto rounded-lg border border-ivory-200 bg-white p-3 sm:grid-cols-2">
                                            {yearSets.map((yearSet) => (
                                                <label
                                                    key={yearSet._id}
                                                    className="flex cursor-pointer items-center gap-3 rounded-lg p-2 text-sm text-heritage-950 transition hover:bg-ivory-50"
                                                >
                                                    <input
                                                        type="checkbox"
                                                        checked={formState.yearSetIds.includes(yearSet._id)}
                                                        onChange={() => handleYearSetToggle(yearSet._id)}
                                                        className="h-4 w-4 accent-heritage-900"
                                                    />

                                                    <span>{yearSet.name}</span>
                                                </label>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                <p className="text-xs text-ink-muted">
                                    {formState.yearSetIds.length} Class Set(s) selected.
                                </p>

                                <label className="flex items-start gap-3 border-t border-ivory-200 pt-4 text-sm text-heritage-950">
                                    <input
                                        type="checkbox"
                                        name="publishToPublicPage"
                                        checked={formState.publishToPublicPage}
                                        onChange={handleChange}
                                        className="mt-1 h-4 w-4 accent-heritage-900"
                                    />

                                    <span>
                                        <span className="block font-semibold">
                                            Publish on the public Class Set page
                                        </span>

                                        <span className="mt-1 block text-xs text-ink-muted">
                                            Also make this announcement visible on the public website.
                                        </span>
                                    </span>
                                </label>
                            </div>
                        )}
                        {/* Executive review */}
                        <label className="flex items-start gap-3 rounded-xl border border-ivory-200 p-4 text-sm text-heritage-950">
                            <input
                                type="checkbox"
                                name="requiresExecutiveReview"
                                checked={formState.requiresExecutiveReview}
                                onChange={handleChange}
                                className="mt-1 h-4 w-4 accent-heritage-900"
                            />

                            <span>
                                <span className="block font-semibold">
                                    Require Executive Review
                                </span>
                                <span className="mt-1 block text-xs leading-relaxed text-ink-muted">
                                    Send this announcement to the Executive for review instead
                                    of publishing it immediately.
                                </span>
                            </span>
                        </label>
                    </div>
                </div>

                {/* Footer */}
                <div className="flex flex-col-reverse gap-3 border-t border-ivory-200 bg-ivory-50/50 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-7">
                    <button
                        type="button"
                        onClick={onClose}
                        disabled={saving}
                        className="rounded-xl border border-ivory-200 bg-white px-5 py-3 text-sm font-semibold text-heritage-950 transition hover:bg-ivory-100 disabled:opacity-50"
                    >
                        Cancel
                    </button>

                    <div className="flex flex-col gap-3 sm:flex-row">
                        <button
                            type="button"
                            disabled={saving}
                            onClick={() => handleSubmit("save_draft")}
                            className="inline-flex items-center justify-center gap-2 rounded-xl border border-heritage-900 px-5 py-3 text-sm font-semibold text-heritage-900 transition hover:bg-heritage-50 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {saving ? (
                                <LoaderCircle size={17} className="animate-spin" />
                            ) : (
                                <Save size={17} />
                            )}
                            Save Draft
                        </button>

                        <button
                            type="button"
                            disabled={saving}
                            onClick={() => setPreviewOpen(true)}
                            className="inline-flex items-center justify-center gap-2 rounded-xl border border-ivory-200 bg-white px-5 py-3 text-sm font-semibold text-heritage-950 transition hover:bg-ivory-100 disabled:opacity-50"
                        >
                            <Eye size={17} />
                            Preview
                        </button>

                        <button
                            type="button"
                            disabled={saving}
                            onClick={() => handleSubmit("submit")}
                            className="inline-flex items-center justify-center gap-2 rounded-xl bg-heritage-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-heritage-800 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {saving ? (
                                <LoaderCircle size={17} className="animate-spin" />
                            ) : (
                                <Send size={17} />
                            )}
                            Submit Announcement
                        </button>
                    </div>
                </div>
            </div>

            {previewOpen && (
                <AnnouncementPreviewModal
                    announcement={formState}
                    onClose={() => setPreviewOpen(false)}
                />
            )}
        </div>
    );
}

export default CreateAnnouncementModal;
