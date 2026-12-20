
import React, { useEffect, useState } from "react";
import {
    AlertCircle,
    Search,
    ChevronDown,
    Plus,
    Clock,
    CheckCircle2,
    Eye,
    Pencil,
    Trash2,
    LoaderCircle,
    X
} from "lucide-react";

import CreateAnnouncementModal from "../../components/announcements/CreateAnnouncementModal";
import { getYearSetLeaderAnnouncements } from "../../services/Announcement/announcementService.js";
import { useAuth } from "../../context/AuthContext";

const STATUS_OPTIONS = [
    { value: "all", label: "All" },
    { value: "draft", label: "Draft" },
    { value: "pending_pro_review", label: "Awaiting review" },
    { value: "changes_requested", label: "Returned with note" },
    { value: "approved", label: "Approved" },
    { value: "published", label: "Published" },
    { value: "rejected", label: "Rejected" },
];

const CATEGORY_OPTIONS = [
    { value: "all", label: "All" },
    { value: "class_set_updates", label: "Class-Set Updates" },
    { value: "meetings_events", label: "Reunions & Events" },
    { value: "heritage_history", label: "Heritage & Photos" },
];

const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    });
};

const formatCategory = (category) => {
    const option = CATEGORY_OPTIONS.find(
        (item) => item.value === category
    );

    return option?.label || category?.replaceAll("_", " ") || "—";
};

const getStatusLabel = (status) => {
    const labels = {
        draft: "Draft",
        pending_pro_review: "Awaiting review",
        changes_requested: "Returned with note",
        approved: "Approved",
        published: "Published",
        rejected: "Rejected",
        pending_executive_review: "Executive review",
        archived: "Archived",
    };

    return labels[status] || status;
};

function StatusBadge({ status }) {
    if (status === "published" || status === "approved") {
        return (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-300/80 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-800 whitespace-nowrap">
                <CheckCircle2 size={14} strokeWidth={2} />
                {getStatusLabel(status)}
            </span>
        );
    }

    if (
        status === "pending_pro_review" ||
        status === "pending_executive_review"
    ) {
        return (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/80 bg-amber-50 px-3 py-1 text-xs font-medium text-amber-900 whitespace-nowrap">
                <Clock size={14} strokeWidth={1.8} />
                {getStatusLabel(status)}
            </span>
        );
    }

    if (status === "rejected") {
        return (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-red-300/80 bg-red-50 px-3 py-1 text-xs font-medium text-red-800 whitespace-nowrap">
                {getStatusLabel(status)}
            </span>
        );
    }

    return (
        <span className="inline-flex items-center gap-1.5 rounded-full border border-ivory-200 bg-ivory-50 px-3 py-1 text-xs font-medium text-ink-muted whitespace-nowrap">
            {getStatusLabel(status)}
        </span>
    );
}

function ClassSetUpdates({ onPreview, onDelete }) {
    const { user } = useAuth();

    // Get the assigned Class Set from the authenticated user.
    const assignedYearSetId =
        user?.yearSetId && typeof user.yearSetId === "object"
            ? user.yearSetId._id
            : user?.yearSetId || "";

    const setName =
        user?.yearSetId && typeof user.yearSetId === "object"
            ? user.yearSetId.name
            : "Your Class Set";

    const [items, setItems] = useState([]);
    const [searchQuery, setSearchQuery] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");
    const [categoryFilter, setCategoryFilter] = useState("all");
    const [previewAnnouncement, setPreviewAnnouncement] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [showAnnouncementModal, setShowAnnouncementModal] = useState(false);
    const [selectedAnnouncement, setSelectedAnnouncement] = useState(null);

    const [pagination, setPagination] = useState({
        totalAnnouncements: 0,
        currentPage: 1,
        totalPages: 1,
        hasMore: false,
    });

    const fetchAnnouncements = async (page = 1) => {
        try {
            setLoading(true);
            setError("");

            const data = await getYearSetLeaderAnnouncements({
                status: statusFilter,
                category: categoryFilter,
                page,
                limit: 8,
            });

            setItems(data.announcements || []);

            setPagination({
                totalAnnouncements: data.totalAnnouncements || 0,
                currentPage: data.currentPage || 1,
                totalPages: data.totalPages || 1,
                hasMore: data.hasMore || false,
            });
        } catch (error) {
            setError(
                error.message || "Unable to load your announcements."
            );
        } finally {
            setLoading(false);
        }
    };

    // Open modal for a new announcement.
    const handleNewUpdate = () => {
        setSelectedAnnouncement(null);
        setShowAnnouncementModal(true);
    };

    // Open modal with existing announcement details.
    const handleEditUpdate = (announcement) => {
        setSelectedAnnouncement(announcement);
        setShowAnnouncementModal(true);
    };

    const handlePreview = (announcement) => {
        setPreviewAnnouncement(announcement);
    };

    const handleCloseModal = () => {
        setShowAnnouncementModal(false);
        setSelectedAnnouncement(null);
    };

    // Refresh the table after successful create/update.
    const handleAnnouncementSuccess = async () => {
        handleCloseModal();
        await fetchAnnouncements(1);
    };

    useEffect(() => {
        fetchAnnouncements(1);
    }, [statusFilter, categoryFilter]);

    const filteredItems = items.filter((item) => {
        const search = searchQuery.toLowerCase().trim();

        if (!search) return true;

        return (
            item.title?.toLowerCase().includes(search) ||
            item.summary?.toLowerCase().includes(search)
        );
    });

    return (
        <div className="space-y-6">
            <header className="space-y-2 pb-6 border-b border-ivory-200">
                <p className="text-xs font-semibold tracking-[0.14em] uppercase text-heritage-800">
                    Your Graduating Set
                </p>

                <h1 className="font-heading text-3xl sm:text-4xl font-semibold tracking-tight text-heritage-950">
                    Class-set updates
                </h1>

                <p className="text-sm sm:text-base text-ink-muted">
                    Write updates for your graduating set. The PRO reviews them before
                    they are published.
                </p>
            </header>

            <section
                aria-labelledby="how-set-updates-work-heading"
                className="flex items-start gap-3 rounded-2xl border border-ivory-200/90 bg-white px-5 py-4 shadow-2xs"
            >
                <AlertCircle
                    size={18}
                    strokeWidth={1.8}
                    className="mt-0.5 shrink-0 text-heritage-800"
                />

                <div className="space-y-1 text-sm">
                    <h2
                        id="how-set-updates-work-heading"
                        className="font-semibold text-heritage-950"
                    >
                        How set updates work
                    </h2>

                    <p className="text-ink-muted leading-relaxed">
                        You can write updates for {setName} only. Only verified members of
                        that set will see them. Send each update for review: the PRO checks
                        it and publishes it, or returns it with a note.
                    </p>
                </div>
            </section>

            <section aria-label="Filter class-set updates" className="space-y-3">
                <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-3">
                    <div className="flex flex-col sm:flex-row sm:items-end gap-3 flex-1">
                        <div className="relative flex-1 max-w-md">
                            <Search
                                size={18}
                                strokeWidth={1.8}
                                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-muted"
                            />

                            <input
                                type="search"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Search updates"
                                aria-label="Search updates"
                                className="w-full rounded-xl border border-ivory-200 bg-white py-2.5 pl-10 pr-4 text-sm text-heritage-950 placeholder:text-ink-muted/80 shadow-2xs focus:border-heritage-800/50 focus:outline-none focus:ring-2 focus:ring-heritage-800/10"
                            />
                        </div>

                        <div className="space-y-1.5 w-full sm:w-48">
                            <label
                                htmlFor="set-updates-status-filter"
                                className="block text-xs font-medium text-ink-muted"
                            >
                                Status
                            </label>

                            <div className="relative">
                                <select
                                    id="set-updates-status-filter"
                                    value={statusFilter}
                                    onChange={(e) => setStatusFilter(e.target.value)}
                                    className="w-full appearance-none rounded-xl border border-ivory-200 bg-white py-2.5 pl-3.5 pr-9 text-sm text-heritage-950 shadow-2xs focus:border-heritage-800/50 focus:outline-none focus:ring-2 focus:ring-heritage-800/10"
                                >
                                    {STATUS_OPTIONS.map((opt) => (
                                        <option key={opt.value} value={opt.value}>
                                            {opt.label}
                                        </option>
                                    ))}
                                </select>

                                <ChevronDown
                                    size={16}
                                    strokeWidth={1.8}
                                    className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-ink-muted"
                                />
                            </div>
                        </div>

                        <div className="space-y-1.5 w-full sm:w-48">
                            <label
                                htmlFor="set-updates-category-filter"
                                className="block text-xs font-medium text-ink-muted"
                            >
                                Category
                            </label>

                            <div className="relative">
                                <select
                                    id="set-updates-category-filter"
                                    value={categoryFilter}
                                    onChange={(e) => setCategoryFilter(e.target.value)}
                                    className="w-full appearance-none rounded-xl border border-ivory-200 bg-white py-2.5 pl-3.5 pr-9 text-sm text-heritage-950 shadow-2xs focus:border-heritage-800/50 focus:outline-none focus:ring-2 focus:ring-heritage-800/10"
                                >
                                    {CATEGORY_OPTIONS.map((opt) => (
                                        <option key={opt.value} value={opt.value}>
                                            {opt.label}
                                        </option>
                                    ))}
                                </select>

                                <ChevronDown
                                    size={16}
                                    strokeWidth={1.8}
                                    className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-ink-muted"
                                />
                            </div>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={handleNewUpdate}
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-heritage-900 px-4 py-2.5 text-sm font-semibold text-white shadow-2xs transition-colors hover:bg-heritage-800"
                    >
                        <Plus size={16} strokeWidth={2.2} />
                        New set update
                    </button>
                </div>

                <p className="text-xs text-ink-muted">
                    {loading
                        ? "Loading announcements..."
                        : `Showing ${filteredItems.length ? (pagination.currentPage - 1) * 8 + 1 : 0}–${(pagination.currentPage - 1) * 8 + filteredItems.length} of ${pagination.totalAnnouncements}`}
                </p>
            </section>

            <section className="overflow-x-auto rounded-2xl border border-ivory-200/90 bg-white shadow-2xs">
                <table className="min-w-full divide-y divide-ivory-200/80 text-left text-sm">
                    <thead className="bg-ivory-50/60 text-xs font-semibold text-heritage-950">
                        <tr>
                            <th scope="col" className="px-5 py-3.5">Title</th>
                            <th scope="col" className="px-5 py-3.5">Status</th>
                            <th scope="col" className="px-5 py-3.5">Date</th>
                            <th scope="col" className="px-5 py-3.5 text-right">Actions</th>
                        </tr>
                    </thead>

                    <tbody className="divide-y divide-ivory-200/80">
                        {loading ? (
                            <tr>
                                <td colSpan={4} className="px-5 py-12 text-center text-ink-muted">
                                    <span className="inline-flex items-center gap-2">
                                        <LoaderCircle size={18} className="animate-spin" />
                                        Loading your announcements...
                                    </span>
                                </td>
                            </tr>
                        ) : error ? (
                            <tr>
                                <td colSpan={4} className="px-5 py-12 text-center text-red-700">
                                    {error}
                                    <button
                                        type="button"
                                        onClick={() => fetchAnnouncements(pagination.currentPage)}
                                        className="ml-2 font-semibold underline"
                                    >
                                        Try again
                                    </button>
                                </td>
                            </tr>
                        ) : filteredItems.length === 0 ? (
                            <tr>
                                <td colSpan={4} className="px-5 py-12 text-center text-sm text-ink-muted">
                                    No set updates found.
                                </td>
                            </tr>
                        ) : (
                            filteredItems.map((item) => (
                                <tr key={item._id} className="hover:bg-[#fffdfb]">
                                    <td className="px-5 py-4 align-top">
                                        <div className="space-y-0.5">
                                            <p className="font-semibold text-heritage-950">
                                                {item.title}
                                            </p>

                                            <p className="text-xs text-ink-muted">
                                                {formatCategory(item.category)} ·{" "}
                                                {item.yearSetIds?.map((set) => set.name).join(", ") || setName}
                                            </p>

                                            <p className="text-xs text-ink-muted/85">
                                                By {item.author
                                                    ? `${item.author.firstName || ""} ${item.author.lastName || ""}`.trim()
                                                    : "You"}
                                            </p>
                                        </div>
                                    </td>

                                    <td className="px-5 py-4 align-middle">
                                        <StatusBadge status={item.status} />
                                    </td>

                                    <td className="px-5 py-4 align-middle text-xs sm:text-sm text-ink-muted whitespace-nowrap">
                                        {formatDate(item.createdAt)}
                                    </td>

                                    <td className="px-5 py-4 align-middle text-right whitespace-nowrap">
                                        <div className="inline-flex items-center gap-1">
                                            <button
                                                type="button"
                                                onClick={() => handlePreview(item)}
                                                aria-label={`Preview ${item.title}`}
                                                className="rounded-lg p-2 text-ink-muted hover:bg-ivory-100 hover:text-heritage-950"
                                            >
                                                <Eye size={16} strokeWidth={1.8} />
                                            </button>

                                            <button
                                                type="button"
                                                onClick={() => handleEditUpdate(item)}
                                                aria-label={`Edit ${item.title}`}
                                                className="rounded-lg p-2 text-ink-muted hover:bg-ivory-100 hover:text-heritage-950"
                                            >
                                                <Pencil size={16} strokeWidth={1.8} />
                                            </button>

                                            <button
                                                type="button"
                                                onClick={() => onDelete?.(item)}
                                                aria-label={`Delete ${item.title}`}
                                                className="rounded-lg p-2 text-ink-muted hover:bg-red-50 hover:text-red-700"
                                            >
                                                <Trash2 size={16} strokeWidth={1.8} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </section>

            {pagination.totalPages > 1 && (
                <div className="flex items-center justify-between">
                    <p className="text-xs text-ink-muted">
                        Page {pagination.currentPage} of {pagination.totalPages}
                    </p>

                    <div className="flex gap-2">
                        <button
                            type="button"
                            disabled={pagination.currentPage === 1 || loading}
                            onClick={() => fetchAnnouncements(pagination.currentPage - 1)}
                            className="rounded-lg border border-ivory-200 px-3 py-2 text-sm disabled:opacity-40"
                        >
                            Previous
                        </button>

                        <button
                            type="button"
                            disabled={!pagination.hasMore || loading}
                            onClick={() => fetchAnnouncements(pagination.currentPage + 1)}
                            className="rounded-lg border border-ivory-200 px-3 py-2 text-sm disabled:opacity-40"
                        >
                            Next
                        </button>
                    </div>
                </div>
            )}

            {showAnnouncementModal && (
                <CreateAnnouncementModal
                    isYearSetLeader
                    assignedYearSetId={assignedYearSetId}
                    announcement={selectedAnnouncement}
                    onClose={handleCloseModal}
                    onSuccess={handleAnnouncementSuccess}
                />
            )}

            {/* Announcement Preview Modal */}
            {previewAnnouncement && (
                <div
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="set-preview-title"
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-[2px]"
                    onClick={() => setPreviewAnnouncement(null)}
                >
                    <div
                        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-ivory-200 bg-white shadow-xl"
                        onClick={(e) => e.stopPropagation()}
                    >
                        {/* Header */}
                        <div className="flex items-center justify-between gap-4 border-b border-ivory-200 px-6 py-5">
                            <div>
                                <p className="text-xs font-semibold uppercase tracking-wider text-heritage-800">
                                    Class-set announcement
                                </p>

                                <h2
                                    id="set-preview-title"
                                    className="mt-1 font-heading text-2xl font-semibold text-heritage-950"
                                >
                                    Announcement preview
                                </h2>
                            </div>

                            <button
                                type="button"
                                onClick={() => setPreviewAnnouncement(null)}
                                className="rounded-xl border border-ivory-200 p-2 hover:bg-ivory-50"
                                aria-label="Close preview"
                            >
                                <X size={18} />
                            </button>
                        </div>

                        {/* Content */}
                        <div className="space-y-5 px-6 py-5">
                            <div className="flex flex-wrap items-center gap-2">
                                <StatusBadge status={previewAnnouncement.status} />

                                <span className="rounded-full border border-ivory-200 bg-ivory-50 px-3 py-1 text-xs text-ink-muted">
                                    {formatCategory(previewAnnouncement.category)}
                                </span>
                            </div>

                            <div className="space-y-2">
                                <h3 className="font-heading text-2xl font-semibold text-heritage-950">
                                    {previewAnnouncement.title}
                                </h3>

                                {previewAnnouncement.summary && (
                                    <p className="text-sm font-medium text-ink-muted">
                                        {previewAnnouncement.summary}
                                    </p>
                                )}
                            </div>

                            <div className="whitespace-pre-line text-sm leading-relaxed text-heritage-950">
                                {previewAnnouncement.content || "No announcement content."}
                            </div>

                            {/* Image */}
                            {previewAnnouncement.image?.url && (
                                <img
                                    src={previewAnnouncement.image.url}
                                    alt={previewAnnouncement.title}
                                    className="max-h-80 w-full rounded-xl object-contain"
                                />
                            )}

                            {/* Documents */}
                            {previewAnnouncement.documents?.length > 0 && (
                                <div className="space-y-2">
                                    <h4 className="text-sm font-semibold text-heritage-950">
                                        Attachments
                                    </h4>

                                    {previewAnnouncement.documents.map((document, index) => (
                                        <a
                                            key={document.publicId || index}
                                            href={document.url}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="block rounded-xl border border-ivory-200 px-4 py-3 text-sm text-heritage-800 hover:bg-ivory-50"
                                        >
                                            {document.name || "View attachment"}
                                        </a>
                                    ))}
                                </div>
                            )}

                            {/* PRO Feedback */}
                            {["changes_requested", "rejected"].includes(
                                previewAnnouncement.status
                            ) && (
                                    <div className="space-y-2 rounded-xl border border-amber-200 bg-amber-50 p-4">
                                        <div className="flex items-center gap-2">
                                            <AlertCircle size={17} className="text-amber-800" />

                                            <h4 className="text-sm font-semibold text-amber-950">
                                                PRO's feedback
                                            </h4>
                                        </div>

                                        <p className="whitespace-pre-line text-sm leading-relaxed text-amber-900">
                                            {previewAnnouncement.reviewNote ||
                                                "No feedback message was provided."}
                                        </p>

                                        {previewAnnouncement.reviewedAt && (
                                            <p className="text-xs text-amber-800">
                                                Reviewed on {formatDate(previewAnnouncement.reviewedAt)}
                                            </p>
                                        )}
                                    </div>
                                )}
                        </div>

                        {/* Footer */}
                        <div className="flex flex-wrap justify-end gap-2 border-t border-ivory-200 px-6 py-4">
                            <button
                                type="button"
                                onClick={() => setPreviewAnnouncement(null)}
                                className="rounded-xl border border-ivory-200 px-4 py-2.5 text-sm font-semibold text-heritage-950 hover:bg-ivory-50"
                            >
                                Close
                            </button>

                            {["changes_requested", "draft"].includes(
                                previewAnnouncement.status
                            ) && (
                                    <button
                                        type="button"
                                        onClick={() => {
                                            const announcement = previewAnnouncement;
                                            setPreviewAnnouncement(null);
                                            handleEditUpdate(announcement);
                                        }}
                                        className="inline-flex items-center gap-2 rounded-xl bg-heritage-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-heritage-800"
                                    >
                                        <Pencil size={15} />
                                        Edit announcement
                                    </button>
                                )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default ClassSetUpdates;
