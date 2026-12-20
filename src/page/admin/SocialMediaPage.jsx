
import React, { useEffect, useMemo, useState } from "react";
import {
    Search,
    ChevronDown,
    ChevronLeft,
    ChevronRight,
    Eye,
    X,
    Plus,
    Pencil,
    CheckCircle2,
    Clock,
    AlertCircle,
    LoaderCircle,
    Ban,
    Save,
    ExternalLink,
    MessageCircle,
    Send,
    Link2,
} from "lucide-react";

import {
    LuFacebook,
    LuInstagram,
    LuYoutube,
} from "react-icons/lu";

import { useAuth } from "../../context/AuthContext";

import {
    getManagedSocialMediaLinks,
    createSocialMediaLink,
    updateSocialMediaLink,
    approveSocialMediaLink,
    rejectSocialMediaLink,
} from "../../services/admin/socialMediaService.js";

import { getAvailableYearSets } from "../../services/public/yearSetService.js";

import { useActionFeedback } from "../../components/shared/useActionFeedback.js";

const PAGE_SIZE = 8;

const STATUS_OPTIONS = [
    { value: "all", label: "All statuses" },
    { value: "pending", label: "Pending" },
    { value: "approved", label: "Approved" },
    { value: "rejected", label: "Rejected" },
];

const PLATFORM_OPTIONS = [
    { value: "facebook", label: "Facebook" },
    { value: "instagram", label: "Instagram" },
    { value: "whatsapp", label: "WhatsApp" },
    { value: "youtube", label: "YouTube" },
    { value: "telegram", label: "Telegram" },
    { value: "tiktok", label: "TikTok" },
    { value: "x", label: "X" },
    { value: "linkedin", label: "LinkedIn" },
    { value: "other", label: "Other" },
];

const STRUCTURE_OPTIONS = [
    { value: "national", label: "National" },
    { value: "subNational", label: "State / Regional" },
    { value: "yearSet", label: "Class Set" },
];

const STATUS_LABELS = {
    pending: "Pending review",
    approved: "Approved",
    rejected: "Rejected",
};

const EMPTY_FORM = {
    name: "",
    structureType: "national",
    yearSet: "",
    platform: "facebook",
    url: "",
    description: "",
};

function formatDate(date) {
    if (!date) return "—";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) return "—";

    return parsedDate.toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
    });
}

function getPersonName(person) {
    if (!person || typeof person === "string") return "Unknown";

    return [person.firstName, person.lastName]
        .filter(Boolean)
        .join(" ") || "Unknown";
}

function getPlatformLabel(platform) {
    return PLATFORM_OPTIONS.find(
        (item) => item.value === platform
    )?.label || platform || "Other";
}

function getStructureLabel(structureType) {
    return STRUCTURE_OPTIONS.find(
        (item) => item.value === structureType
    )?.label || structureType;
}

function getYearSetName(yearSet) {
    if (!yearSet) return "—";

    if (typeof yearSet === "object") {
        return yearSet.name || "—";
    }

    return "—";
}

function StatusBadge({ status, pendingChanges }) {
    if (pendingChanges) {
        return (
            <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-orange-300 bg-orange-50 px-3 py-1 text-xs font-medium text-orange-800">
                <Clock size={13} />
                Changes pending
            </span>
        );
    }

    const styles = {
        approved: "border-emerald-300 bg-emerald-50 text-emerald-800",
        pending: "border-amber-300 bg-amber-50 text-amber-900",
        rejected: "border-red-300 bg-red-50 text-red-800",
    };

    const Icon =
        status === "approved"
            ? CheckCircle2
            : status === "pending"
                ? Clock
                : AlertCircle;

    return (
        <span
            className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-3 py-1 text-xs font-medium ${
                styles[status] || styles.pending
            }`}
        >
            <Icon size={13} />
            {STATUS_LABELS[status] || status}
        </span>
    );
}

function PlatformIcon({ platform, size = 18 }) {
    const icons = {
        facebook: LuFacebook,
        instagram: LuInstagram,
        youtube: LuYoutube,
        whatsapp: MessageCircle,
        telegram: Send,
    };

    const Icon = icons[platform] || Link2;

    return <Icon size={size} />;
}

function SocialMediaPage() {
    const { user } = useAuth();
    const { showSuccess, showError } = useActionFeedback();

    // --------------------------------------------------
    // Permissions
    // --------------------------------------------------

    const roles = user?.roles || [];

    const isPrivileged =
        roles.includes("pro") || roles.includes("executive");

    const isYearSetLeader =
        roles.includes("yearSetLeader") && !isPrivileged;

    const canManageSocialLinks =
        isPrivileged || isYearSetLeader;

    const userId = user?._id || user?.id;

    const assignedYearSetId =
        typeof user?.yearSetId === "object"
            ? user?.yearSetId?._id
            : user?.yearSetId;

    // --------------------------------------------------
    // State
    // --------------------------------------------------

    const [items, setItems] = useState([]);
    const [yearSets, setYearSets] = useState([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [searchQuery, setSearchQuery] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");
    const [page, setPage] = useState(1);

    const [previewItem, setPreviewItem] = useState(null);
    const [formOpen, setFormOpen] = useState(false);
    const [editingItem, setEditingItem] = useState(null);

    const [formData, setFormData] = useState(EMPTY_FORM);
    const [saving, setSaving] = useState(false);

    const [approving, setApproving] = useState(false);
    const [rejecting, setRejecting] = useState(false);

    const [rejectReason, setRejectReason] = useState("");
    const [showRejectForm, setShowRejectForm] = useState(false);

    const actionLoading = saving || approving || rejecting;

    // --------------------------------------------------
    // Class Sets the current user can manage
    // --------------------------------------------------

    const managedYearSets = useMemo(() => {
        if (isPrivileged) {
            return yearSets;
        }

        if (!isYearSetLeader) {
            return [];
        }

        const ledSets = yearSets.filter((yearSet) =>
            yearSet.leaders?.some((leader) => {
                const leaderId =
                    typeof leader === "object"
                        ? leader?._id
                        : leader;

                return (
                    String(leaderId) === String(userId)
                );
            })
        );

        // Fallback for accounts using the older yearSetId field.
        if (ledSets.length === 0 && assignedYearSetId) {
            return yearSets.filter(
                (yearSet) =>
                    String(yearSet._id) ===
                    String(assignedYearSetId)
            );
        }

        return ledSets;
    }, [
        yearSets,
        isPrivileged,
        isYearSetLeader,
        userId,
        assignedYearSetId,
    ]);

    // Preserve the Class Set currently attached to an edited link.
    const classSetOptions = useMemo(() => {
        const options = [...managedYearSets];

        const editingYearSet =
            typeof editingItem?.yearSet === "object"
                ? editingItem.yearSet
                : null;

        if (
            editingYearSet?._id &&
            !options.some(
                (yearSet) =>
                    String(yearSet._id) ===
                    String(editingYearSet._id)
            )
        ) {
            options.push(editingYearSet);
        }

        return options;
    }, [managedYearSets, editingItem]);

    // --------------------------------------------------
    // Fetch social media links
    // --------------------------------------------------

    const fetchLinks = async () => {
        try {
            setLoading(true);
            setError("");

            const data = await getManagedSocialMediaLinks();

            setItems(data?.links || []);
        } catch (err) {
            setError(
                err.message || "Failed to load social media links."
            );
        } finally {
            setLoading(false);
        }
    };

    // --------------------------------------------------
    // Fetch Class Sets and social media links
    // --------------------------------------------------

    useEffect(() => {
        fetchLinks();

        getAvailableYearSets()
            .then((data) => {
                const sets =
                    data?.yearSets ||
                    data?.sets ||
                    data?.data?.yearSets ||
                    data?.data?.sets ||
                    data?.data ||
                    [];

                setYearSets(Array.isArray(sets) ? sets : []);
            })
            .catch((err) => {
                console.error("Load Class Sets error:", err);
            });

        // Initial page load.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // --------------------------------------------------
    // Filtering and pagination
    // --------------------------------------------------

    const filteredItems = useMemo(() => {
        const query = searchQuery.trim().toLowerCase();

        return items.filter((item) => {
            const matchesSearch =
                !query ||
                item.name?.toLowerCase().includes(query) ||
                item.description?.toLowerCase().includes(query) ||
                item.platform?.toLowerCase().includes(query) ||
                getYearSetName(item.yearSet)
                    .toLowerCase()
                    .includes(query);

            const matchesStatus =
                statusFilter === "all" ||
                item.status === statusFilter;

            return matchesSearch && matchesStatus;
        });
    }, [items, searchQuery, statusFilter]);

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
        filteredItems.length === 0
            ? 0
            : (currentPage - 1) * PAGE_SIZE + 1;

    const endIndex = Math.min(
        currentPage * PAGE_SIZE,
        filteredItems.length
    );

    const resetFilters = () => {
        setSearchQuery("");
        setStatusFilter("all");
        setPage(1);
    };

    // --------------------------------------------------
    // Create social media link
    // --------------------------------------------------

    const openCreateForm = () => {
        if (!canManageSocialLinks) {
            showError(
                "Access denied",
                "You are not authorized to create social media links."
            );
            return;
        }

        setEditingItem(null);

        setFormData({
            ...EMPTY_FORM,
            structureType: isYearSetLeader
                ? "yearSet"
                : "national",
            yearSet:
                isYearSetLeader && managedYearSets.length === 1
                    ? managedYearSets[0]._id
                    : "",
        });

        setFormOpen(true);
    };

    // --------------------------------------------------
    // Edit social media link
    // --------------------------------------------------

    const openEditForm = (item) => {
        if (!canManageSocialLinks) return;

        setEditingItem(item);

        const itemYearSet =
            typeof item.yearSet === "object"
                ? item.yearSet?._id || ""
                : item.yearSet || "";

        setFormData({
            name: item.name || "",
            structureType: isYearSetLeader
                ? "yearSet"
                : item.structureType || "national",
            yearSet: itemYearSet,
            platform: item.platform || "facebook",
            url: item.url || "",
            description: item.description || "",
        });

        setPreviewItem(null);
        setFormOpen(true);
    };

    const closeForm = () => {
        if (saving) return;

        setFormOpen(false);
        setEditingItem(null);
        setFormData(EMPTY_FORM);
    };

    const handleFormChange = (field, value) => {
        setFormData((current) => ({
            ...current,
            [field]: value,
            ...(field === "structureType" && value !== "yearSet"
                ? { yearSet: "" }
                : {}),
        }));
    };

    // --------------------------------------------------
    // Save social media link
    // --------------------------------------------------

    const handleSave = async (event) => {
        event.preventDefault();

        if (saving) return;

        if (!canManageSocialLinks) {
            showError(
                "Access denied",
                "You are not authorized to manage social media links."
            );
            return;
        }

        const structureType = isYearSetLeader
            ? "yearSet"
            : formData.structureType;

        const yearSetId = formData.yearSet;

        if (
            structureType === "yearSet" &&
            !yearSetId
        ) {
            showError(
                "Class Set required",
                "Please select the Class Set for this social media link."
            );
            return;
        }

        const payload = {
            ...formData,
            structureType,
            yearSet:
                structureType === "yearSet"
                    ? yearSetId
                    : null,
        };

        const wasEditing = Boolean(editingItem);

        try {
            setSaving(true);

            const data = wasEditing
                ? await updateSocialMediaLink(
                    editingItem._id,
                    payload
                )
                : await createSocialMediaLink(payload);

            setFormOpen(false);
            setEditingItem(null);
            setFormData(EMPTY_FORM);

            await fetchLinks();

            showSuccess(
                wasEditing ? "Link updated" : "Link submitted",
                data.message ||
                    (wasEditing
                        ? "Your changes have been submitted successfully."
                        : "Social media link submitted successfully.")
            );
        } catch (err) {
            showError(
                "Unable to save link",
                err.message || "The social media link could not be saved."
            );
        } finally {
            setSaving(false);
        }
    };

    // --------------------------------------------------
    // Approve social media link
    // --------------------------------------------------

    const handleApprove = async () => {
        if (!isPrivileged || !previewItem?._id || actionLoading) {
            return;
        }

        try {
            setApproving(true);

            const data = await approveSocialMediaLink(
                previewItem._id
            );

            setPreviewItem(null);

            await fetchLinks();

            showSuccess(
                "Link approved",
                data.message ||
                    "Social media link approved successfully."
            );
        } catch (err) {
            showError(
                "Approval failed",
                err.message || "Unable to approve this link."
            );
        } finally {
            setApproving(false);
        }
    };

    // --------------------------------------------------
    // Reject social media link
    // --------------------------------------------------

    const handleReject = async () => {
        if (!isPrivileged || !previewItem?._id || actionLoading) {
            return;
        }

        const reason = rejectReason.trim();

        if (!reason) {
            showError(
                "Reason required",
                "Please provide a reason for rejecting this link."
            );
            return;
        }

        try {
            setRejecting(true);

            const data = await rejectSocialMediaLink(
                previewItem._id,
                reason
            );

            setPreviewItem(null);
            setRejectReason("");
            setShowRejectForm(false);

            await fetchLinks();

            showSuccess(
                "Link rejected",
                data.message ||
                    "Social media link rejected successfully."
            );
        } catch (err) {
            showError(
                "Rejection failed",
                err.message || "Unable to reject this link."
            );
        } finally {
            setRejecting(false);
        }
    };

    const closePreview = () => {
        if (actionLoading) return;

        setPreviewItem(null);
        setRejectReason("");
        setShowRejectForm(false);
    };

    // --------------------------------------------------
    // Summary counts
    // --------------------------------------------------

    const pendingCount = items.filter(
        (item) =>
            item.status === "pending" ||
            Boolean(item.pendingChanges)
    ).length;

    const approvedCount = items.filter(
        (item) => item.status === "approved"
    ).length;

    const rejectedCount = items.filter(
        (item) => item.status === "rejected"
    ).length;

    // --------------------------------------------------
    // Page
    // --------------------------------------------------

    return (
        <div className="space-y-6">
            {/* Page Header */}
            <header className="flex flex-col gap-4 border-b border-ivory-200 pb-6 sm:flex-row sm:items-center sm:justify-between">
                <div className="space-y-2">
                    <p className="text-xs font-semibold uppercase tracking-[0.14em] text-heritage-800">
                        Content Management
                    </p>

                    <h1 className="font-heading text-3xl font-semibold tracking-tight text-heritage-950 sm:text-4xl">
                        Social Media Directory
                    </h1>

                    <p className="text-sm text-ink-muted sm:text-base">
                        Manage association and Class Set social media links.
                    </p>
                </div>

                {canManageSocialLinks && (
                    <button
                        type="button"
                        onClick={openCreateForm}
                        className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-heritage-900 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-heritage-800"
                    >
                        <Plus size={18} />
                        Add Social Link
                    </button>
                )}
            </header>

            {/* Summary */}
            <section className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="rounded-2xl border border-ivory-200 bg-white p-4">
                    <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
                            <Clock size={19} />
                        </div>

                        <div>
                            <p className="text-xs text-ink-muted">
                                Pending review
                            </p>
                            <p className="text-2xl font-semibold text-heritage-950">
                                {pendingCount}
                            </p>
                        </div>
                    </div>
                </div>

                <div className="rounded-2xl border border-ivory-200 bg-white p-4">
                    <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                            <CheckCircle2 size={19} />
                        </div>

                        <div>
                            <p className="text-xs text-ink-muted">
                                Approved links
                            </p>
                            <p className="text-2xl font-semibold text-heritage-950">
                                {approvedCount}
                            </p>
                        </div>
                    </div>
                </div>

                <div className="rounded-2xl border border-ivory-200 bg-white p-4">
                    <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-50 text-red-700">
                            <AlertCircle size={19} />
                        </div>

                        <div>
                            <p className="text-xs text-ink-muted">
                                Rejected links
                            </p>
                            <p className="text-2xl font-semibold text-heritage-950">
                                {rejectedCount}
                            </p>
                        </div>
                    </div>
                </div>
            </section>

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
                            placeholder="Search social media links"
                            className="w-full rounded-xl border border-ivory-200 bg-white py-2.5 pl-10 pr-4 text-sm text-heritage-950 shadow-2xs focus:border-heritage-800/50 focus:outline-none focus:ring-2 focus:ring-heritage-800/10"
                        />
                    </div>

                    <div className="w-full space-y-1.5 sm:w-52">
                        <label
                            htmlFor="social-status-filter"
                            className="block text-xs font-medium text-ink-muted"
                        >
                            Status
                        </label>

                        <div className="relative">
                            <select
                                id="social-status-filter"
                                value={statusFilter}
                                onChange={(e) => {
                                    setStatusFilter(e.target.value);
                                    setPage(1);
                                }}
                                className="w-full appearance-none rounded-xl border border-ivory-200 bg-white py-2.5 pl-3.5 pr-9 text-sm text-heritage-950 focus:outline-none"
                            >
                                {STATUS_OPTIONS.map((option) => (
                                    <option
                                        key={option.value}
                                        value={option.value}
                                    >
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

                    {(searchQuery || statusFilter !== "all") && (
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

            {/* Social Media Table */}
            <section className="overflow-x-auto rounded-2xl border border-ivory-200/90 bg-white shadow-2xs">
                <table className="min-w-full divide-y divide-ivory-200/80 text-left text-sm">
                    <thead className="bg-ivory-50/60 text-xs font-semibold text-heritage-950">
                        <tr>
                            <th className="px-5 py-3.5">Social Link</th>
                            <th className="px-5 py-3.5">Structure</th>
                            <th className="px-5 py-3.5">Status</th>
                            <th className="px-5 py-3.5">Date added</th>
                            <th className="px-5 py-3.5 text-right">Action</th>
                        </tr>
                    </thead>

                    <tbody className="divide-y divide-ivory-200/80">
                        {loading ? (
                            <tr>
                                <td colSpan={5} className="px-5 py-14 text-center">
                                    <div className="flex items-center justify-center gap-2 text-sm text-ink-muted">
                                        <LoaderCircle
                                            size={18}
                                            className="animate-spin"
                                        />
                                        Loading social media links...
                                    </div>
                                </td>
                            </tr>
                        ) : error ? (
                            <tr>
                                <td
                                    colSpan={5}
                                    className="px-5 py-14 text-center text-sm text-red-600"
                                >
                                    {error}
                                </td>
                            </tr>
                        ) : paginatedItems.length === 0 ? (
                            <tr>
                                <td
                                    colSpan={5}
                                    className="px-5 py-14 text-center text-sm text-ink-muted"
                                >
                                    No social media links found.
                                </td>
                            </tr>
                        ) : (
                            paginatedItems.map((item) => (
                                <tr
                                    key={item._id}
                                    className="hover:bg-[#fffdfb]"
                                >
                                    <td className="px-5 py-4 align-top">
                                        <div className="flex items-start gap-3">
                                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-ivory-200 bg-ivory-50 text-heritage-800">
                                                <PlatformIcon
                                                    platform={item.platform}
                                                />
                                            </div>

                                            <div className="min-w-0 space-y-1">
                                                <p className="font-semibold text-heritage-950">
                                                    {item.name}
                                                </p>

                                                <p className="text-xs text-ink-muted">
                                                    {getPlatformLabel(item.platform)}
                                                </p>

                                                {isPrivileged && (
                                                    <>
                                                        {item.pendingChanges && (
                                                            <p className="text-xs font-medium text-orange-700">
                                                                An update is awaiting review.
                                                            </p>
                                                        )}
                                                    </>
                                                )}

                                                
                                            </div>
                                        </div>
                                    </td>

                                    <td className="px-5 py-4 align-middle">
                                        <div className="space-y-1">
                                            <p className="text-sm text-heritage-950">
                                                {getStructureLabel(item.structureType)}
                                            </p>

                                            {item.structureType === "yearSet" && (
                                                <p className="text-xs text-ink-muted">
                                                    {getYearSetName(item.yearSet)}
                                                </p>
                                            )}
                                        </div>
                                    </td>

                                    <td className="px-5 py-4 align-middle">
                                        <StatusBadge
                                            status={item.status}
                                            pendingChanges={item.pendingChanges}
                                        />
                                    </td>

                                    <td className="whitespace-nowrap px-5 py-4 align-middle text-xs text-ink-muted sm:text-sm">
                                        {formatDate(item.createdAt)}
                                    </td>

                                    <td className="whitespace-nowrap px-5 py-4 text-right align-middle">
                                        <div className="inline-flex items-center gap-2">
                                            <button
                                                type="button"
                                                onClick={() => setPreviewItem(item)}
                                                aria-label={`View ${item.name}`}
                                                title="View social media link"
                                                className="rounded-lg p-2 text-ink-muted hover:bg-ivory-100 hover:text-heritage-950"
                                            >
                                                <Eye size={17} />
                                            </button>

                                            {canManageSocialLinks && (
                                                <button
                                                    type="button"
                                                    onClick={() => openEditForm(item)}
                                                    aria-label={`Edit ${item.name}`}
                                                    title="Edit social media link"
                                                    className="rounded-lg p-2 text-ink-muted transition hover:bg-ivory-100 hover:text-heritage-900"
                                                >
                                                    <Pencil size={16} />
                                                </button>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))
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
                        onClick={() =>
                            setPage((current) => Math.max(1, current - 1))
                        }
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
                            setPage((current) =>
                                Math.min(totalPages, current + 1)
                            )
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
                    aria-labelledby="social-preview-title"
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-[2px]"
                    onClick={closePreview}
                >
                    <div
                        className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-ivory-200 bg-white shadow-xl"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="flex items-start justify-between gap-4 border-b border-ivory-200 px-6 py-5">
                            <div>
                                <h2
                                    id="social-preview-title"
                                    className="font-heading text-2xl font-semibold text-heritage-950"
                                >
                                    Social media link details
                                </h2>

                                <p className="mt-1 text-sm text-ink-muted">
                                    Added {formatDate(previewItem.createdAt)}
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={closePreview}
                                disabled={actionLoading}
                                className="rounded-xl border border-ivory-200 p-2 text-heritage-950 hover:bg-ivory-100 disabled:opacity-50"
                                aria-label="Close preview"
                            >
                                <X size={18} />
                            </button>
                        </div>

                        <div className="space-y-5 px-6 py-5">
                            <div className="flex items-start gap-4 rounded-2xl border border-ivory-200 p-5">
                                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-ivory-50 text-heritage-800">
                                    <PlatformIcon
                                        platform={previewItem.platform}
                                        size={22}
                                    />
                                </div>

                                <div className="min-w-0 flex-1 space-y-2">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <StatusBadge
                                            status={previewItem.status}
                                            pendingChanges={previewItem.pendingChanges}
                                        />

                                        <span className="text-xs font-medium text-ink-muted">
                                            {getPlatformLabel(previewItem.platform)}
                                        </span>
                                    </div>

                                    <h3 className="font-heading text-xl font-semibold text-heritage-950">
                                        {previewItem.name}
                                    </h3>

                                    {previewItem.description && (
                                        <p className="text-sm leading-relaxed text-ink-muted">
                                            {previewItem.description}
                                        </p>
                                    )}

                                    <a
                                        href={previewItem.url}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="inline-flex items-center gap-2 break-all text-sm font-semibold text-heritage-800 hover:underline"
                                    >
                                        Visit social media page
                                        <ExternalLink size={14} />
                                    </a>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 gap-3 rounded-xl bg-ivory-50/80 px-5 py-4 text-xs text-ink-muted sm:grid-cols-2">
                                <p>
                                    <span className="font-semibold text-heritage-950">
                                        Structure:
                                    </span>{" "}
                                    {getStructureLabel(previewItem.structureType)}
                                </p>

                                {previewItem.structureType === "yearSet" && (
                                    <p>
                                        <span className="font-semibold text-heritage-950">
                                            Class Set:
                                        </span>{" "}
                                        {getYearSetName(previewItem.yearSet)}
                                    </p>
                                )}

                                <p>
                                    <span className="font-semibold text-heritage-950">
                                        Created by:
                                    </span>{" "}
                                    {getPersonName(previewItem.createdBy)}
                                </p>

                                <p>
                                    <span className="font-semibold text-heritage-950">
                                        Reviewed by:
                                    </span>{" "}
                                    {getPersonName(previewItem.reviewedBy)}
                                </p>

                                <p>
                                    <span className="font-semibold text-heritage-950">
                                        Reviewed date:
                                    </span>{" "}
                                    {formatDate(previewItem.reviewedAt)}
                                </p>

                                {previewItem.rejectionReason && (
                                    <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-red-800 sm:col-span-2">
                                        <p className="mb-1 font-semibold">
                                            Rejection reason
                                        </p>
                                        {previewItem.rejectionReason}
                                    </div>
                                )}
                            </div>

                            {previewItem.pendingChanges && (
                                <div className="space-y-3 rounded-xl border border-orange-200 bg-orange-50/70 p-4">
                                    <div>
                                        <h4 className="text-sm font-semibold text-orange-950">
                                            Proposed changes
                                        </h4>

                                        <p className="mt-1 text-xs text-orange-800">
                                            These changes have not yet been published.
                                        </p>
                                    </div>

                                    <div className="space-y-2 text-sm text-orange-950">
                                        {Object.entries(previewItem.pendingChanges)
                                            .filter(
                                                ([, value]) =>
                                                    value !== undefined &&
                                                    value !== null
                                            )
                                            .map(([key, value]) => (
                                                <p key={key}>
                                                    <span className="font-semibold capitalize">
                                                        {key}:
                                                    </span>{" "}
                                                    {String(value)}
                                                </p>
                                            ))}
                                    </div>
                                </div>
                            )}

                            {showRejectForm && isPrivileged && (
                                <div className="space-y-3 rounded-xl border border-red-200 bg-red-50/60 p-4">
                                    <h4 className="text-sm font-semibold text-red-900">
                                        Reason for rejection
                                    </h4>

                                    <textarea
                                        value={rejectReason}
                                        onChange={(e) =>
                                            setRejectReason(e.target.value)
                                        }
                                        rows={3}
                                        maxLength={1000}
                                        disabled={actionLoading}
                                        placeholder="Explain why this link is being rejected..."
                                        className="w-full resize-y rounded-xl border border-red-200 bg-white px-3.5 py-3 text-sm text-heritage-950 outline-none focus:ring-2 focus:ring-red-800/10 disabled:opacity-60"
                                    />

                                    <div className="flex justify-end gap-2">
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setShowRejectForm(false);
                                                setRejectReason("");
                                            }}
                                            disabled={actionLoading}
                                            className="rounded-xl border border-ivory-200 bg-white px-4 py-2 text-xs font-semibold text-heritage-950"
                                        >
                                            Cancel
                                        </button>

                                        <button
                                            type="button"
                                            onClick={handleReject}
                                            disabled={
                                                actionLoading ||
                                                !rejectReason.trim()
                                            }
                                            className="inline-flex items-center gap-2 rounded-xl bg-red-700 px-4 py-2 text-xs font-semibold text-white disabled:opacity-50"
                                        >
                                            {rejecting && (
                                                <LoaderCircle
                                                    size={14}
                                                    className="animate-spin"
                                                />
                                            )}

                                            {rejecting
                                                ? "Rejecting..."
                                                : "Confirm Rejection"}
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>

                        <div className="flex flex-col-reverse gap-3 border-t border-ivory-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                            <button
                                type="button"
                                onClick={closePreview}
                                disabled={actionLoading}
                                className="rounded-xl border border-ivory-200 px-5 py-2.5 text-sm font-semibold text-heritage-950 hover:bg-ivory-100 disabled:opacity-50"
                            >
                                Close
                            </button>

                            <div className="flex flex-wrap justify-end gap-2">
                                {canManageSocialLinks && (
                                    <button
                                        type="button"
                                        onClick={() => openEditForm(previewItem)}
                                        disabled={actionLoading}
                                        className="inline-flex items-center gap-2 rounded-xl border border-heritage-200 bg-white px-4 py-2.5 text-sm font-semibold text-heritage-900 hover:bg-ivory-50 disabled:opacity-50"
                                    >
                                        <Pencil size={15} />
                                        Edit Link
                                    </button>
                                )}

                                {isPrivileged &&
                                    (previewItem.status === "pending" ||
                                        previewItem.pendingChanges) && (
                                        <>
                                            {!showRejectForm && (
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        setShowRejectForm(true)
                                                    }
                                                    disabled={actionLoading}
                                                    className="inline-flex items-center gap-2 rounded-xl border border-red-200 bg-white px-4 py-2.5 text-sm font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50"
                                                >
                                                    <Ban size={15} />
                                                    Reject
                                                </button>
                                            )}

                                            <button
                                                type="button"
                                                onClick={handleApprove}
                                                disabled={actionLoading}
                                                className="inline-flex items-center gap-2 rounded-xl bg-heritage-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-heritage-800 disabled:opacity-60"
                                            >
                                                {approving ? (
                                                    <LoaderCircle
                                                        size={16}
                                                        className="animate-spin"
                                                    />
                                                ) : (
                                                    <CheckCircle2 size={16} />
                                                )}

                                                {approving
                                                    ? "Processing..."
                                                    : "Approve"}
                                            </button>
                                        </>
                                    )}
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Create / Edit Modal */}
            {formOpen && (
                <div
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="social-form-title"
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-[2px]"
                    onClick={closeForm}
                >
                    <div
                        className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-ivory-200 bg-white shadow-xl"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="flex items-start justify-between gap-4 border-b border-ivory-200 px-6 py-5">
                            <div>
                                <h2
                                    id="social-form-title"
                                    className="font-heading text-2xl font-semibold text-heritage-950"
                                >
                                    {editingItem
                                        ? "Edit Social Media Link"
                                        : "Add Social Media Link"}
                                </h2>

                                <p className="mt-1 text-sm text-ink-muted">
                                    Provide the details of the social media page.
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={closeForm}
                                disabled={saving}
                                className="rounded-xl border border-ivory-200 p-2 text-heritage-950 hover:bg-ivory-100 disabled:opacity-50"
                                aria-label="Close form"
                            >
                                <X size={18} />
                            </button>
                        </div>

                        <form
                            onSubmit={handleSave}
                            className="space-y-5 px-6 py-5"
                        >
                            <div className="space-y-1.5">
                                <label className="block text-xs font-semibold text-heritage-950">
                                    Display name
                                </label>

                                <input
                                    type="text"
                                    required
                                    maxLength={100}
                                    value={formData.name}
                                    onChange={(e) =>
                                        handleFormChange("name", e.target.value)
                                    }
                                    placeholder="e.g. MOGSOSA Official Facebook"
                                    disabled={saving}
                                    className="w-full rounded-xl border border-ivory-200 bg-white px-3.5 py-3 text-sm text-heritage-950 outline-none focus:border-heritage-800/50 focus:ring-2 focus:ring-heritage-800/10 disabled:opacity-60"
                                />
                            </div>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <div className="space-y-1.5">
                                    <label className="block text-xs font-semibold text-heritage-950">
                                        Structure
                                    </label>

                                    <div className="relative">
                                        <select
                                            value={formData.structureType}
                                            onChange={(e) =>
                                                handleFormChange(
                                                    "structureType",
                                                    e.target.value
                                                )
                                            }
                                            disabled={
                                                saving || isYearSetLeader
                                            }
                                            className="w-full appearance-none rounded-xl border border-ivory-200 bg-white px-3.5 py-3 pr-9 text-sm text-heritage-950 outline-none focus:border-heritage-800/50 disabled:opacity-60"
                                        >
                                            {STRUCTURE_OPTIONS
                                                .filter((option) =>
                                                    isPrivileged ||
                                                    option.value === "yearSet"
                                                )
                                                .map((option) => (
                                                    <option
                                                        key={option.value}
                                                        value={option.value}
                                                    >
                                                        {option.label}
                                                    </option>
                                                ))}
                                        </select>

                                        <ChevronDown
                                            size={15}
                                            className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-ink-muted"
                                        />
                                    </div>
                                </div>

                                <div className="space-y-1.5">
                                    <label className="block text-xs font-semibold text-heritage-950">
                                        Platform
                                    </label>

                                    <div className="relative">
                                        <select
                                            value={formData.platform}
                                            onChange={(e) =>
                                                handleFormChange(
                                                    "platform",
                                                    e.target.value
                                                )
                                            }
                                            disabled={saving}
                                            className="w-full appearance-none rounded-xl border border-ivory-200 bg-white px-3.5 py-3 pr-9 text-sm text-heritage-950 outline-none focus:border-heritage-800/50 disabled:opacity-60"
                                        >
                                            {PLATFORM_OPTIONS.map((option) => (
                                                <option
                                                    key={option.value}
                                                    value={option.value}
                                                >
                                                    {option.label}
                                                </option>
                                            ))}
                                        </select>

                                        <ChevronDown
                                            size={15}
                                            className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-ink-muted"
                                        />
                                    </div>
                                </div>
                            </div>

                            {formData.structureType === "yearSet" && (
                                <div className="space-y-1.5">
                                    <label className="block text-xs font-semibold text-heritage-950">
                                        Class Set
                                    </label>

                                    <div className="relative">
                                        <select
                                            required
                                            value={formData.yearSet}
                                            onChange={(e) =>
                                                handleFormChange(
                                                    "yearSet",
                                                    e.target.value
                                                )
                                            }
                                            disabled={saving}
                                            className="w-full appearance-none rounded-xl border border-ivory-200 bg-white px-3.5 py-3 pr-9 text-sm text-heritage-950 outline-none focus:border-heritage-800/50 disabled:opacity-60"
                                        >
                                            <option value="">
                                                Select Class Set
                                            </option>

                                            {classSetOptions.map((yearSet) => (
                                                <option
                                                    key={yearSet._id}
                                                    value={yearSet._id}
                                                >
                                                    {yearSet.name}
                                                </option>
                                            ))}
                                        </select>

                                        <ChevronDown
                                            size={15}
                                            className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-ink-muted"
                                        />
                                    </div>

                                    {isYearSetLeader &&
                                        classSetOptions.length === 0 && (
                                            <p className="text-xs text-red-600">
                                                No Class Sets could be identified
                                                for your account. Please contact
                                                the administrator.
                                            </p>
                                        )}
                                </div>
                            )}

                            <div className="space-y-1.5">
                                <label className="block text-xs font-semibold text-heritage-950">
                                    Social media URL
                                </label>

                                <input
                                    type="url"
                                    required
                                    value={formData.url}
                                    onChange={(e) =>
                                        handleFormChange("url", e.target.value)
                                    }
                                    placeholder="https://..."
                                    disabled={saving}
                                    className="w-full rounded-xl border border-ivory-200 bg-white px-3.5 py-3 text-sm text-heritage-950 outline-none focus:border-heritage-800/50 focus:ring-2 focus:ring-heritage-800/10 disabled:opacity-60"
                                />
                            </div>

                            <div className="space-y-1.5">
                                <label className="block text-xs font-semibold text-heritage-950">
                                    Description
                                    <span className="ml-1 font-normal text-ink-muted">
                                        (Optional)
                                    </span>
                                </label>

                                <textarea
                                    rows={3}
                                    maxLength={300}
                                    value={formData.description}
                                    onChange={(e) =>
                                        handleFormChange(
                                            "description",
                                            e.target.value
                                        )
                                    }
                                    placeholder="Briefly describe this social media page..."
                                    disabled={saving}
                                    className="w-full resize-y rounded-xl border border-ivory-200 bg-white px-3.5 py-3 text-sm text-heritage-950 outline-none focus:border-heritage-800/50 focus:ring-2 focus:ring-heritage-800/10 disabled:opacity-60"
                                />

                                <p className="text-right text-xs text-ink-muted">
                                    {formData.description.length}/300
                                </p>
                            </div>

                            <div className="flex flex-col-reverse gap-3 border-t border-ivory-200 pt-4 sm:flex-row sm:justify-end">
                                <button
                                    type="button"
                                    onClick={closeForm}
                                    disabled={saving}
                                    className="rounded-xl border border-ivory-200 px-5 py-2.5 text-sm font-semibold text-heritage-950 hover:bg-ivory-100 disabled:opacity-50"
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    disabled={
                                        saving ||
                                        !canManageSocialLinks ||
                                        (
                                            formData.structureType === "yearSet" &&
                                            classSetOptions.length === 0
                                        )
                                    }
                                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-heritage-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-heritage-800 disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                    {saving ? (
                                        <LoaderCircle
                                            size={17}
                                            className="animate-spin"
                                        />
                                    ) : (
                                        <Save size={17} />
                                    )}

                                    {saving
                                        ? "Saving..."
                                        : editingItem
                                            ? "Save Changes"
                                            : "Submit Link"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}

export default SocialMediaPage;
