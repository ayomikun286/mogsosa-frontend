
import React, { useEffect, useMemo, useState } from "react";
import {
    Search,
    ChevronDown,
    ChevronLeft,
    ChevronRight,
    Eye,
    X,
    Megaphone,
    Circle,
    Clock,
    CheckCircle2,
    AlertCircle,
    LoaderCircle,
    Plus,
} from "lucide-react";

import CreateAnnouncementModal from "../../components/announcements/CreateAnnouncementModal";
import { getProAnnouncements } from "../../services/admin/announcementService";

const STATUS_OPTIONS = [
    { value: "all", label: "All statuses" },
    { value: "draft", label: "Draft" },
    { value: "pending_pro_review", label: "Pending PRO review" },
    { value: "pending_executive_review", label: "Pending Executive review" },
    { value: "changes_requested", label: "Changes requested" },
    { value: "approved", label: "Approved" },
    { value: "published", label: "Published" },
    { value: "rejected", label: "Rejected" },
];

const CATEGORY_OPTIONS = [
    { value: "all", label: "All categories" },
    { value: "general_news", label: "General News" },
    { value: "class_set_updates", label: "Class Set Updates" },
    { value: "meetings_events", label: "Meetings and Events" },
    { value: "welfare_information", label: "Welfare Information" },
    { value: "school_development", label: "School Development" },
    { value: "heritage_history", label: "Heritage and History" },
];

const PAGE_SIZE = 8;

const CATEGORY_LABELS = {
    general_news: "General News",
    class_set_updates: "Class Set Updates",
    meetings_events: "Meetings and Events",
    welfare_information: "Welfare Information",
    school_development: "School Development",
    heritage_history: "Heritage and History",
};

const AUDIENCE_LABELS = {
    everyone: "Everyone",
    verified_members: "Verified members",
    class_set: "Specific Class Set",
    executive_only: "Executive officers",
};

const STATUS_LABELS = {
    draft: "Draft",
    pending_pro_review: "Pending PRO review",
    pending_executive_review: "Pending Executive review",
    changes_requested: "Changes requested",
    approved: "Approved",
    published: "Published",
    rejected: "Rejected",
    archived: "Archived",
};

function formatDate(date) {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
    });
}

function getAuthorName(author) {
    if (!author || typeof author === "string") return "Unknown";

    return [author.firstName, author.lastName]
        .filter(Boolean)
        .join(" ") || "Unknown";
}

function getAuthorRole(announcement) {
    const role =
        announcement.authorRole ||
        announcement.author?.roles?.find((role) =>
            ["pro", "yearSetLeader", "executive"].includes(role)
        );

    const roleLabels = {
        pro: "PRO",
        yearSetLeader: "Year Set Leader",
        executive: "Executive",
    };

    return roleLabels[role] || "Unknown role";
}

function getYearSetNames(yearSetIds = []) {
    if (!Array.isArray(yearSetIds)) return [];

    return yearSetIds
        .map((yearSet) => {
            if (typeof yearSet === "object" && yearSet !== null) {
                return yearSet.name;
            }

            return null;
        })
        .filter(Boolean);
}

function StatusBadge({ status }) {
    const label = STATUS_LABELS[status] || status;

    const styles = {
        published: "border-emerald-300 bg-emerald-50 text-emerald-800",
        approved: "border-green-300 bg-green-50 text-green-800",
        pending_pro_review: "border-amber-300 bg-amber-50 text-amber-900",
        pending_executive_review: "border-blue-300 bg-blue-50 text-blue-800",
        changes_requested: "border-orange-300 bg-orange-50 text-orange-800",
        rejected: "border-red-300 bg-red-50 text-red-800",
        draft: "border-ivory-200 bg-ivory-50 text-ink-muted",
        archived: "border-gray-300 bg-gray-50 text-gray-700",
    };

    const Icon =
        status === "published" || status === "approved"
            ? CheckCircle2
            : status === "pending_pro_review" ||
                status === "pending_executive_review"
                ? Clock
                : AlertCircle;

    return (
        <span
            className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-3 py-1 text-xs font-medium ${
                styles[status] || styles.draft
            }`}
        >
            <Icon size={13} />
            {label}
        </span>
    );
}

function AnnouncementsPage() {
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [searchQuery, setSearchQuery] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");
    const [categoryFilter, setCategoryFilter] = useState("all");
    const [page, setPage] = useState(1);

    const [previewItem, setPreviewItem] = useState(null);
    const [editorOpen, setEditorOpen] = useState(false);

    const fetchAnnouncements = async () => {
        try {
            setLoading(true);
            setError("");

            const data = await getProAnnouncements({ limit: 50 });

            setItems(data.announcements || []);
        } catch (err) {
            setError(err.message || "Failed to load announcements.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAnnouncements();
    }, []);

    const filteredItems = useMemo(() => {
        const query = searchQuery.trim().toLowerCase();

        return items.filter((item) => {
            const author = getAuthorName(item.author);

            const matchesSearch =
                !query ||
                item.title?.toLowerCase().includes(query) ||
                item.summary?.toLowerCase().includes(query) ||
                author.toLowerCase().includes(query);

            const matchesStatus =
                statusFilter === "all" || item.status === statusFilter;

            const matchesCategory =
                categoryFilter === "all" || item.category === categoryFilter;

            return matchesSearch && matchesStatus && matchesCategory;
        });
    }, [items, searchQuery, statusFilter, categoryFilter]);

    const totalPages = Math.max(
        1,
        Math.ceil(filteredItems.length / PAGE_SIZE)
    );

    const currentPage = Math.min(page, totalPages);

    const paginatedItems = filteredItems.slice(
        (currentPage - 1) * PAGE_SIZE,
        currentPage * PAGE_SIZE
    );

    const startIndex =
        filteredItems.length === 0 ? 0 : (currentPage - 1) * PAGE_SIZE + 1;

    const endIndex = Math.min(
        currentPage * PAGE_SIZE,
        filteredItems.length
    );

    const resetFilters = () => {
        setSearchQuery("");
        setStatusFilter("all");
        setCategoryFilter("all");
        setPage(1);
    };

    return (
        <div className="space-y-6">
            {/* Page Header */}
            <header className="flex flex-col gap-4 border-b border-ivory-200 pb-6 sm:flex-row sm:items-center sm:justify-between">
                <div className="space-y-2">
                    <p className="text-xs font-semibold uppercase tracking-[0.14em] text-heritage-800">
                        Content Management
                    </p>

                    <h1 className="font-heading text-3xl font-semibold tracking-tight text-heritage-950 sm:text-4xl">
                        Announcements
                    </h1>

                    <p className="text-sm text-ink-muted sm:text-base">
                        Manage association announcements and review Class Set submissions.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={() => setEditorOpen(true)}
                    className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-heritage-900 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-heritage-800"
                >
                    <Plus size={18} />
                    Create Announcement
                </button>
            </header>

         

            {/* Filters */}
            <section className="space-y-3">
                <div className="flex flex-col gap-3 lg:flex-row lg:items-end">
                    <div className="relative max-w-md flex-1">
                        <Search
                            size={18}
                            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-muted"
                        />

                        <input
                            type="search"
                            value={searchQuery}
                            onChange={(e) => {
                                setSearchQuery(e.target.value);
                                setPage(1);
                            }}
                            placeholder="Search announcements"
                            className="w-full rounded-xl border border-ivory-200 bg-white py-2.5 pl-10 pr-4 text-sm text-heritage-950 shadow-2xs focus:border-heritage-800/50 focus:outline-none focus:ring-2 focus:ring-heritage-800/10"
                        />
                    </div>

                    <div className="w-full space-y-1.5 sm:w-48">
                        <label
                            htmlFor="ann-status-filter"
                            className="block text-xs font-medium text-ink-muted"
                        >
                            Status
                        </label>

                        <div className="relative">
                            <select
                                id="ann-status-filter"
                                value={statusFilter}
                                onChange={(e) => {
                                    setStatusFilter(e.target.value);
                                    setPage(1);
                                }}
                                className="w-full appearance-none rounded-xl border border-ivory-200 bg-white py-2.5 pl-3.5 pr-9 text-sm text-heritage-950 focus:outline-none"
                            >
                                {STATUS_OPTIONS.map((option) => (
                                    <option key={option.value} value={option.value}>
                                        {option.label}
                                    </option>
                                ))}
                            </select>

                            <ChevronDown
                                size={16}
                                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-ink-muted"
                            />
                        </div>
                    </div>

                    <div className="w-full space-y-1.5 sm:w-52">
                        <label
                            htmlFor="ann-category-filter"
                            className="block text-xs font-medium text-ink-muted"
                        >
                            Category
                        </label>

                        <div className="relative">
                            <select
                                id="ann-category-filter"
                                value={categoryFilter}
                                onChange={(e) => {
                                    setCategoryFilter(e.target.value);
                                    setPage(1);
                                }}
                                className="w-full appearance-none rounded-xl border border-ivory-200 bg-white py-2.5 pl-3.5 pr-9 text-sm text-heritage-950 focus:outline-none"
                            >
                                {CATEGORY_OPTIONS.map((option) => (
                                    <option key={option.value} value={option.value}>
                                        {option.label}
                                    </option>
                                ))}
                            </select>

                            <ChevronDown
                                size={16}
                                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-ink-muted"
                            />
                        </div>
                    </div>
                </div>

                <div className="flex items-center justify-between">
                    <p className="text-xs text-ink-muted">
                        Showing {startIndex}–{endIndex} of {filteredItems.length}
                    </p>

                    {(searchQuery ||
                        statusFilter !== "all" ||
                        categoryFilter !== "all") && (
                        <button
                            type="button"
                            onClick={resetFilters}
                            className="text-xs font-medium text-heritage-800 hover:underline"
                        >
                            Clear filters
                        </button>
                    )}
                </div>
            </section>

            {/* Announcements Table */}
            <section className="overflow-x-auto rounded-2xl border border-ivory-200/90 bg-white shadow-2xs">
                <table className="min-w-full divide-y divide-ivory-200/80 text-left text-sm">
                    <thead className="bg-ivory-50/60 text-xs font-semibold text-heritage-950">
                        <tr>
                            <th className="px-5 py-3.5">Announcement</th>
                            <th className="px-5 py-3.5">Status</th>
                            <th className="px-5 py-3.5">Date submitted</th>
                            <th className="px-5 py-3.5 text-right">Action</th>
                        </tr>
                    </thead>

                    <tbody className="divide-y divide-ivory-200/80">
                        {loading ? (
                            <tr>
                                <td colSpan={4} className="px-5 py-14 text-center">
                                    <div className="flex items-center justify-center gap-2 text-sm text-ink-muted">
                                        <LoaderCircle size={18} className="animate-spin" />
                                        Loading announcements...
                                    </div>
                                </td>
                            </tr>
                        ) : error ? (
                            <tr>
                                <td
                                    colSpan={4}
                                    className="px-5 py-14 text-center text-sm text-red-600"
                                >
                                    {error}
                                </td>
                            </tr>
                        ) : paginatedItems.length === 0 ? (
                            <tr>
                                <td
                                    colSpan={4}
                                    className="px-5 py-14 text-center text-sm text-ink-muted"
                                >
                                    No announcements found.
                                </td>
                            </tr>
                        ) : (
                            paginatedItems.map((item) => {
                                const yearSetNames = getYearSetNames(item.yearSetIds);

                                return (
                                    <tr key={item._id} className="hover:bg-[#fffdfb]">
                                        <td className="px-5 py-4 align-top">
                                            <div className="space-y-1">
                                                <p className="font-semibold text-heritage-950">
                                                    {item.title}
                                                </p>

                                                <p className="text-xs text-ink-muted">
                                                    {CATEGORY_LABELS[item.category] || item.category}
                                                    {" · "}
                                                    {AUDIENCE_LABELS[item.audience] || item.audience}
                                                    {yearSetNames.length > 0
                                                        ? ` · ${yearSetNames.join(", ")}`
                                                        : ""}
                                                </p>

                                                <div className="flex flex-wrap items-center gap-2 pt-1">
                                                    <span className="text-xs text-ink-muted">
                                                        By {getAuthorName(item.author)}
                                                    </span>

                                                    <span className="rounded-full border border-heritage-200 bg-ivory-50 px-2 py-0.5 text-[10px] font-semibold text-heritage-800">
                                                        {getAuthorRole(item)}
                                                    </span>
                                                </div>
                                            </div>
                                        </td>

                                        <td className="px-5 py-4 align-middle">
                                            <StatusBadge status={item.status} />
                                        </td>

                                        <td className="whitespace-nowrap px-5 py-4 align-middle text-xs text-ink-muted sm:text-sm">
                                            {formatDate(item.submittedAt || item.createdAt)}
                                        </td>

                                        <td className="whitespace-nowrap px-5 py-4 text-right align-middle">
                                            <button
                                                type="button"
                                                onClick={() => setPreviewItem(item)}
                                                aria-label={`View ${item.title}`}
                                                className="rounded-lg p-2 text-ink-muted hover:bg-ivory-100 hover:text-heritage-950"
                                            >
                                                <Eye size={17} />
                                            </button>
                                        </td>
                                    </tr>
                                );
                            })
                        )}
                    </tbody>
                </table>
            </section>

            {/* Pagination */}
            {!loading && !error && filteredItems.length > 0 && (
                <div className="flex items-center justify-between pt-1">
                    <button
                        type="button"
                        disabled={currentPage <= 1}
                        onClick={() => setPage((current) => Math.max(1, current - 1))}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-ivory-200 bg-white px-4 py-2 text-xs font-medium text-ink-muted disabled:opacity-50"
                    >
                        <ChevronLeft size={14} />
                        Previous
                    </button>

                    <span className="text-xs text-ink-muted">
                        Page {currentPage} of {totalPages}
                    </span>

                    <button
                        type="button"
                        disabled={currentPage >= totalPages}
                        onClick={() =>
                            setPage((current) => Math.min(totalPages, current + 1))
                        }
                        className="inline-flex items-center gap-1.5 rounded-xl border border-ivory-200 bg-white px-4 py-2 text-xs font-medium text-heritage-950 disabled:opacity-50"
                    >
                        Next
                        <ChevronRight size={14} />
                    </button>
                </div>
            )}

            {/* Preview Modal */}
            {previewItem && (
                <div
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="preview-modal-title"
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-[2px]"
                    onClick={() => setPreviewItem(null)}
                >
                    <div
                        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-ivory-200 bg-white shadow-xl"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="flex items-start justify-between gap-4 border-b border-ivory-200 px-6 py-5">
                            <div>
                                <h2
                                    id="preview-modal-title"
                                    className="font-heading text-2xl font-semibold text-heritage-950"
                                >
                                    Announcement details
                                </h2>

                                <p className="mt-1 text-sm text-ink-muted">
                                    {formatDate(previewItem.createdAt)}
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={() => setPreviewItem(null)}
                                className="rounded-xl border border-ivory-200 p-2 text-heritage-950 hover:bg-ivory-100"
                            >
                                <X size={18} />
                            </button>
                        </div>

                        <div className="space-y-5 px-6 py-5">
                            <div className="flex items-start gap-4 rounded-2xl border border-ivory-200 p-5">
                                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-heritage-800">
                                    <Megaphone size={19} />
                                </div>

                                <div className="min-w-0 flex-1 space-y-2">
                                    <div className="flex flex-wrap items-center gap-2 text-xs">
                                        <span className="inline-flex items-center gap-1 rounded-full border border-ivory-200 px-2.5 py-1 text-ink-muted">
                                            <Circle size={11} />
                                            {previewItem.priority}
                                        </span>

                                        <span className="font-semibold text-heritage-950">
                                            {CATEGORY_LABELS[previewItem.category] ||
                                                previewItem.category}
                                        </span>
                                    </div>

                                    <h3 className="font-heading text-xl font-semibold text-heritage-950">
                                        {previewItem.title}
                                    </h3>

                                    {previewItem.summary && (
                                        <p className="text-sm font-medium text-ink-muted">
                                            {previewItem.summary}
                                        </p>
                                    )}

                                    <div className="whitespace-pre-line text-sm leading-relaxed text-heritage-950">
                                        {previewItem.content}
                                    </div>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 gap-3 rounded-xl bg-ivory-50/80 px-5 py-4 text-xs text-ink-muted sm:grid-cols-2">
                                <p>
                                    <span className="font-semibold text-heritage-950">
                                        Status:
                                    </span>{" "}
                                    {STATUS_LABELS[previewItem.status] || previewItem.status}
                                </p>

                                <p>
                                    <span className="font-semibold text-heritage-950">
                                        Audience:
                                    </span>{" "}
                                    {AUDIENCE_LABELS[previewItem.audience] ||
                                        previewItem.audience}
                                </p>

                                {previewItem.audience === "class_set" && (
                                    <p className="sm:col-span-2">
                                        <span className="font-semibold text-heritage-950">
                                            Class Sets:
                                        </span>{" "}
                                        {getYearSetNames(previewItem.yearSetIds).join(", ") ||
                                            "No Class Set selected"}
                                    </p>
                                )}

                                <p>
                                    <span className="font-semibold text-heritage-950">
                                        Created by:
                                    </span>{" "}
                                    {getAuthorName(previewItem.author)}

                                    <span className="ml-2 inline-flex rounded-full border border-heritage-200 bg-white px-2 py-0.5 text-[10px] font-semibold text-heritage-800">
                                        {getAuthorRole(previewItem)}
                                    </span>
                                </p>

                                <p>
                                    <span className="font-semibold text-heritage-950">
                                        Submitted:
                                    </span>{" "}
                                    {formatDate(previewItem.submittedAt)}
                                </p>

                                {previewItem.reviewNote && (
                                    <p className="sm:col-span-2">
                                        <span className="font-semibold text-heritage-950">
                                            Review note:
                                        </span>{" "}
                                        {previewItem.reviewNote}
                                    </p>
                                )}
                            </div>

                            {previewItem.image?.url && (
                                <div>
                                    <p className="mb-2 text-sm font-semibold text-heritage-950">
                                        Image
                                    </p>

                                    <img
                                        src={previewItem.image.url}
                                        alt={previewItem.title}
                                        className="max-h-80 w-full rounded-xl object-contain"
                                    />
                                </div>
                            )}

                            {previewItem.documents?.length > 0 && (
                                <div className="space-y-2">
                                    <h4 className="text-sm font-semibold text-heritage-950">
                                        Attachments
                                    </h4>

                                    {previewItem.documents.map((document, index) => (
                                        <a
                                            key={document.publicId || index}
                                            href={document.url}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="block rounded-xl border border-ivory-200 px-4 py-3 text-sm text-heritage-800 hover:bg-ivory-50"
                                        >
                                            {document.name}
                                        </a>
                                    ))}
                                </div>
                            )}
                        </div>

                        <div className="flex justify-end border-t border-ivory-200 px-6 py-4">
                            <button
                                type="button"
                                onClick={() => setPreviewItem(null)}
                                className="rounded-xl bg-heritage-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-heritage-800"
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {editorOpen && (
                <CreateAnnouncementModal
                    onClose={() => setEditorOpen(false)}
                    onSuccess={() => {
                        setEditorOpen(false);
                        fetchAnnouncements();
                    }}
                />
            )}
        </div>
    );
}

export default AnnouncementsPage;
