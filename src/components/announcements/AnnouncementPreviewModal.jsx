
import React from "react";
import { X, Megaphone, Circle, Eye } from "lucide-react";

const CATEGORY_LABELS = {
    general_news: "General News",
    class_set_updates: "Class Set Updates",
    meetings_events: "Meetings and Events",
    welfare_information: "Welfare Information",
    school_development: "School Development",
    heritage_history: "Heritage and History",
};

const PRIORITY_LABELS = {
    general: "General",
    important: "Important",
    urgent: "Urgent",
};

const AUDIENCE_LABELS = {
    everyone: "Everyone",
    verified_members: "Verified members",
    class_set: "Specific Class Set",
    executive_only: "Executive officers",
};

function getAuthorName(author) {
    if (!author || typeof author === "string") return "Unknown";

    return [author.firstName, author.lastName]
        .filter(Boolean)
        .join(" ") || "Unknown";
}

function getAuthorRole(announcement) {
    const roleLabels = {
        pro: "PRO",
        yearSetLeader: "Year Set Leader",
        executive: "Executive",
    };

    const role =
        announcement?.authorRole ||
        announcement?.author?.roles?.find((item) =>
            Object.keys(roleLabels).includes(item)
        );

    return roleLabels[role] || "Role unavailable";
}

function AnnouncementPreviewModal({
    announcement,
    yearSets = [],
    onClose,
}) {
    if (!announcement) return null;

    const selectedYearSets = yearSets.filter((yearSet) =>
        (announcement.yearSetIds || []).some(
            (id) => String(id) === String(yearSet._id)
        )
    );

    return (
        <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="announcement-preview-title"
            className="fixed inset-0 z-[110] flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
            onClick={onClose}
        >
            <div
                className="w-full max-w-2xl overflow-hidden rounded-2xl border border-ivory-200 bg-white shadow-2xl"
                onClick={(event) => event.stopPropagation()}
            >
                {/* Header */}
                <div className="flex items-start justify-between border-b border-ivory-200 px-5 py-5 sm:px-7">
                    <div>
                        <div className="mb-1 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-heritage-800">
                            <Eye size={15} />
                            Announcement preview
                        </div>

                        <h2
                            id="announcement-preview-title"
                            className="font-heading text-2xl font-semibold text-heritage-950"
                        >
                            Preview
                        </h2>

                        <p className="mt-1 text-sm text-ink-muted">
                            This is how your announcement will appear.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close preview"
                        className="rounded-xl border border-ivory-200 p-2 text-ink-muted transition hover:bg-ivory-100"
                    >
                        <X size={19} />
                    </button>
                </div>

                {/* Preview Content */}
                <div className="max-h-[65vh] space-y-5 overflow-y-auto px-5 py-6 sm:px-7">
                    <div className="rounded-2xl border border-ivory-200 bg-white p-5">
                        <div className="mb-4 flex items-start gap-3">
                            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-heritage-800">
                                <Megaphone size={20} />
                            </div>

                            <div className="min-w-0 flex-1">
                                <div className="mb-3 flex flex-wrap items-center gap-2 text-xs">
                                    <span className="inline-flex items-center gap-1.5 rounded-full border border-ivory-200 bg-ivory-50 px-3 py-1 font-medium text-heritage-950">
                                        <Circle size={11} />
                                        {PRIORITY_LABELS[announcement.priority] ||
                                            announcement.priority}
                                    </span>

                                    <span className="font-semibold text-heritage-800">
                                        {CATEGORY_LABELS[announcement.category] ||
                                            announcement.category}
                                    </span>
                                </div>

                                <h3 className="font-heading text-xl font-semibold text-heritage-950">
                                    {announcement.title || "Announcement title"}
                                </h3>

                                {announcement.summary && (
                                    <p className="mt-2 text-sm font-medium leading-relaxed text-ink-muted">
                                        {announcement.summary}
                                    </p>
                                )}
                            </div>
                        </div>

                        <div className="whitespace-pre-wrap text-sm leading-7 text-heritage-950">
                            {announcement.content ||
                                "Your announcement content will appear here."}
                        </div>
                    </div>

                    {/* Audience and publication details */}
                    <div className="grid grid-cols-1 gap-3 rounded-xl bg-ivory-50/80 px-5 py-4 text-sm sm:grid-cols-2">
                        <p className="sm:col-span-2">
                            <span className="font-semibold text-heritage-950">
                                Created by:
                            </span>{" "}
                            {getAuthorName(announcement.author)}

                            <span className="ml-2 inline-flex rounded-full border border-heritage-200 bg-white px-2 py-0.5 text-[10px] font-semibold text-heritage-800">
                                {getAuthorRole(announcement)}
                            </span>
                        </p>

                        <p>
                            <span className="font-semibold text-heritage-950">
                                Audience:
                            </span>{" "}
                            {AUDIENCE_LABELS[announcement.audience] ||
                                announcement.audience}
                        </p>

                        {announcement.audience === "class_set" && (
                            <div className="sm:col-span-2">
                                <p className="mb-2 font-semibold text-heritage-950">
                                    Selected Class Sets (
                                    {selectedYearSets.length})
                                </p>

                                {selectedYearSets.length > 0 ? (
                                    <div className="flex flex-wrap gap-2">
                                        {selectedYearSets.map((yearSet) => (
                                            <span
                                                key={yearSet._id}
                                                className="rounded-full border border-heritage-200 bg-white px-3 py-1.5 text-xs font-medium text-heritage-900"
                                            >
                                                {yearSet.name}
                                            </span>
                                        ))}
                                    </div>
                                ) : (
                                    <p className="text-xs text-ink-muted">
                                        No Class Sets selected.
                                    </p>
                                )}
                            </div>
                        )}

                        <p>
                            <span className="font-semibold text-heritage-950">
                                Priority:
                            </span>{" "}
                            {PRIORITY_LABELS[announcement.priority] ||
                                announcement.priority}
                        </p>

                        {announcement.publishToPublicPage && (
                            <p className="text-emerald-800 sm:col-span-2">
                                This announcement will also appear on the public Class Set page.
                            </p>
                        )}

                        {announcement.requiresExecutiveReview && (
                            <p className="text-amber-800 sm:col-span-2">
                                This announcement requires Executive review before publication.
                            </p>
                        )}
                    </div>
                </div>

                {/* Footer */}
                <div className="flex justify-end border-t border-ivory-200 bg-ivory-50/70 px-5 py-4 sm:px-7">
                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-xl bg-heritage-900 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-heritage-800"
                    >
                        Back to editing
                    </button>
                </div>
            </div>
        </div>
    );
}

export default AnnouncementPreviewModal;
