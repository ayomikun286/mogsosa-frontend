
import React, { useCallback, useEffect, useState } from "react";

import {
    BookOpen,
    Search,
    ChevronDown,
    Upload,
    FileText,
    CheckCircle2,
    Clock,
    Archive,
    RefreshCw,
    Pencil,
    X,
    Save,
    Trash2,
    Eye,
    LoaderCircle,
} from "lucide-react";

import {
    getDocuments,
    getDocumentById,
    createDocument,
    updateDocument,
    updateDocumentStatus,
    deleteDocument,
} from "../../services/document/documentService.js";

const STATUS_OPTIONS = [
    { value: "all", label: "All" },
    { value: "draft", label: "Draft" },
    { value: "published", label: "Published" },
    { value: "archived", label: "Archived" },
];

const CATEGORY_OPTIONS = [
    { value: "all", label: "All categories" },
    { value: "constitution_governance", label: "Constitution & Governance" },
    { value: "policies", label: "Policies" },
    { value: "guides_handbooks", label: "Guides & Handbooks" },
    { value: "financial_reports", label: "Financial Reports" },
    { value: "forms_templates", label: "Forms & Templates" },
];

const INITIAL_FORM = {
    title: "",
    description: "",
    category: "",
    file: null,
    status: "draft",
};

function StatusBadge({ status }) {
    if (status === "published") {
        return (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-300/80 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-800 whitespace-nowrap">
                <CheckCircle2 size={14} />
                Published
            </span>
        );
    }

    if (status === "archived") {
        return (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-ivory-300 bg-ivory-100 px-3 py-1 text-xs font-medium text-heritage-800 whitespace-nowrap">
                <Archive size={14} />
                Archived
            </span>
        );
    }

    return (
        <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/80 bg-amber-50 px-3 py-1 text-xs font-medium text-amber-900 whitespace-nowrap">
            <Clock size={14} />
            Draft
        </span>
    );
}

function getCategoryLabel(category) {
    return (
        CATEGORY_OPTIONS.find((item) => item.value === category)?.label ||
        category ||
        "Uncategorized"
    );
}

function formatDate(date) {
    if (!date) return "Date unavailable";

    return new Date(date).toLocaleDateString("en-NG", {
        day: "numeric",
        month: "short",
        year: "numeric",
    });
}

function formatFileSize(size) {
    if (!size) return "";

    if (size < 1024 * 1024) {
        return `${(size / 1024).toFixed(1)} KB`;
    }

    return `${(size / (1024 * 1024)).toFixed(1)} MB`;
}

function DocumentsManagement() {
    const [documents, setDocuments] = useState([]);
    const [searchQuery, setSearchQuery] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");
    const [categoryFilter, setCategoryFilter] = useState("all");

    const [page, setPage] = useState(1);
    const [pagination, setPagination] = useState({
        total: 0,
        totalPages: 1,
        limit: 20,
    });

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [notice, setNotice] = useState("");

    const [selectedDocument, setSelectedDocument] = useState(null);
    const [modalLoading, setModalLoading] = useState(false);
    const [saving, setSaving] = useState(false);

    const [actionLoading, setActionLoading] = useState({
        id: null,
        action: null,
    });

    const [editForm, setEditForm] = useState(INITIAL_FORM);
    const [newFile, setNewFile] = useState(null);
    const [showUploadModal, setShowUploadModal] = useState(false);

    const fetchDocuments = useCallback(async () => {
        try {
            setLoading(true);
            setError("");

            const response = await getDocuments({
                search: searchQuery,
                status: statusFilter,
                category: categoryFilter,
                page,
                limit: 20,
            });

            setDocuments(response.documents || []);

            setPagination({
                total: response.total || 0,
                totalPages: response.totalPages || 1,
                limit: response.limit || 20,
            });
        } catch (err) {
            setError(err.message || "Unable to load documents.");
        } finally {
            setLoading(false);
        }
    }, [searchQuery, statusFilter, categoryFilter, page]);

    useEffect(() => {
        const timeout = setTimeout(fetchDocuments, 300);
        return () => clearTimeout(timeout);
    }, [fetchDocuments]);

    useEffect(() => {
        setPage(1);
    }, [searchQuery, statusFilter, categoryFilter]);

    const openDocument = async (documentId) => {
        try {
            setModalLoading(true);
            setError("");
            setNotice("");

            const response = await getDocumentById(documentId);
            const document = response.document;

            if (!document) {
                throw new Error("Document record not found.");
            }

            setSelectedDocument(document);

            setEditForm({
                title: document.title || "",
                description: document.description || "",
                category: document.category || "",
                file: null,
                status: document.status || "draft",
            });

            setNewFile(null);
        } catch (err) {
            setError(err.message || "Unable to load document.");
        } finally {
            setModalLoading(false);
        }
    };

    const closeModal = () => {
        if (saving) return;

        setSelectedDocument(null);
        setNewFile(null);
        setEditForm(INITIAL_FORM);
    };

    const handleEditChange = (event) => {
        const { name, value } = event.target;

        setEditForm((current) => ({
            ...current,
            [name]: value,
        }));
    };

    const handleSaveEdit = async (event) => {
        event.preventDefault();

        if (!selectedDocument) return;

        try {
            setSaving(true);
            setError("");
            setNotice("");

            const formData = new FormData();

            formData.append("title", editForm.title.trim());
            formData.append("description", editForm.description.trim());
            formData.append("category", editForm.category);

            if (newFile) {
                formData.append("file", newFile);
            }

            const response = await updateDocument(
                selectedDocument._id,
                formData
            );

            setSelectedDocument(response.document || selectedDocument);
            setNotice("Document updated successfully.");
            setNewFile(null);

            await fetchDocuments();
        } catch (err) {
            setError(err.message || "Unable to update document.");
        } finally {
            setSaving(false);
        }
    };

    const handleUpload = async (event) => {
        event.preventDefault();

        if (!editForm.title.trim()) {
            setError("Please enter a document title.");
            return;
        }

        if (!editForm.category) {
            setError("Please select a category.");
            return;
        }

        if (!newFile) {
            setError("Please select a document file.");
            return;
        }

        try {
            setSaving(true);
            setError("");
            setNotice("");

            const formData = new FormData();

            formData.append("title", editForm.title.trim());
            formData.append("description", editForm.description.trim());
            formData.append("category", editForm.category);
            formData.append("status", editForm.status);
            formData.append("file", newFile);

            await createDocument(formData);

            setNotice("Document uploaded successfully.");
            setShowUploadModal(false);
            setEditForm(INITIAL_FORM);
            setNewFile(null);

            setPage(1);
            await fetchDocuments();
        } catch (err) {
            setError(err.message || "Unable to upload document.");
        } finally {
            setSaving(false);
        }
    };

    const openUploadModal = () => {
        setError("");
        setNotice("");
        setEditForm(INITIAL_FORM);
        setNewFile(null);
        setShowUploadModal(true);
    };

    const closeUploadModal = () => {
        if (saving) return;

        setShowUploadModal(false);
        setEditForm(INITIAL_FORM);
        setNewFile(null);
    };

    const handleStatusChange = async (document, nextStatus) => {
        const actionLabels = {
            published: "publish",
            draft: "restore as draft",
            archived: "archive",
        };

        const confirmed = window.confirm(
            `Are you sure you want to ${actionLabels[nextStatus]} "${document.title}"?`
        );

        if (!confirmed) return;

        try {
            setActionLoading({
                id: document._id,
                action: nextStatus,
            });

            setError("");
            setNotice("");

            await updateDocumentStatus(document._id, nextStatus);

            setNotice(`Document ${nextStatus} successfully.`);

            if (selectedDocument?._id === document._id) {
                setSelectedDocument(null);
            }

            await fetchDocuments();
        } catch (err) {
            setError(err.message || "Unable to update document status.");
        } finally {
            setActionLoading({
                id: null,
                action: null,
            });
        }
    };

    const handleDelete = async (document) => {
        const confirmed = window.confirm(
            `Permanently delete "${document.title}"?\n\nThis action cannot be undone.`
        );

        if (!confirmed) return;

        try {
            setActionLoading({
                id: document._id,
                action: "delete",
            });

            setError("");
            setNotice("");

            await deleteDocument(document._id);

            setNotice("Document deleted successfully.");

            if (selectedDocument?._id === document._id) {
                setSelectedDocument(null);
            }

            await fetchDocuments();
        } catch (err) {
            setError(err.message || "Unable to delete document.");
        } finally {
            setActionLoading({
                id: null,
                action: null,
            });
        }
    };

    const getUploaderName = (uploader) => {
        if (!uploader) return "Unknown";
        if (typeof uploader === "string") return uploader;

        return (
            uploader.fullName ||
            [uploader.firstName, uploader.lastName].filter(Boolean).join(" ") ||
            uploader.name ||
            "Unknown"
        );
    };

    const getDocumentFileName = (document) =>
        document.file?.originalName || "Document file";

    return (
        <div className="space-y-6">
            {/* Page Header */}
            <header className="space-y-2 border-b border-ivory-200 pb-6">
                <p className="text-xs font-semibold tracking-[0.14em] uppercase text-heritage-800">
                    Content
                </p>

                <h1 className="font-heading text-3xl font-semibold tracking-tight text-heritage-950 sm:text-4xl">
                    Document Library
                </h1>

                <p className="text-sm text-ink-muted sm:text-base">
                    Manage official association documents, policies, reports,
                    guides and resources for members.
                </p>
            </header>

            {/* Document Library Notice */}
            <section className="flex items-start gap-3 rounded-2xl border border-sky-200/80 bg-sky-50/70 px-5 py-4 shadow-2xs">
                <BookOpen
                    size={18}
                    className="mt-0.5 shrink-0 text-sky-800"
                />

                <div className="space-y-1 text-sm">
                    <h2 className="font-semibold text-sky-950">
                        Manage published association documents
                    </h2>

                    <p className="leading-relaxed text-sky-900/85">
                        Draft documents remain private. Published documents are
                        available to verified members, while archived documents
                        are retained but hidden from the member library.
                    </p>
                </div>
            </section>

            {/* Search and Filters */}
            <section aria-label="Filter documents" className="space-y-3">
                <div className="flex flex-col justify-between gap-3 md:flex-row md:items-end">
                    <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-end">
                        <div className="relative max-w-md flex-1">
                            <Search
                                size={18}
                                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-muted"
                            />

                            <input
                                type="search"
                                value={searchQuery}
                                onChange={(event) => setSearchQuery(event.target.value)}
                                placeholder="Search documents"
                                aria-label="Search documents"
                                className="w-full rounded-xl border border-ivory-200 bg-white py-2.5 pl-10 pr-4 text-sm text-heritage-950 shadow-2xs outline-none placeholder:text-ink-muted/80 focus:border-heritage-800/50 focus:ring-2 focus:ring-heritage-800/10"
                            />
                        </div>

                        <div className="w-full space-y-1.5 sm:w-44">
                            <label
                                htmlFor="documents-status-filter"
                                className="block text-xs font-medium text-ink-muted"
                            >
                                Status
                            </label>

                            <div className="relative">
                                <select
                                    id="documents-status-filter"
                                    value={statusFilter}
                                    onChange={(event) => setStatusFilter(event.target.value)}
                                    className="w-full appearance-none rounded-xl border border-ivory-200 bg-white py-2.5 pl-3.5 pr-9 text-sm text-heritage-950 shadow-2xs outline-none focus:border-heritage-800/50 focus:ring-2 focus:ring-heritage-800/10"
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
                                htmlFor="documents-category-filter"
                                className="block text-xs font-medium text-ink-muted"
                            >
                                Category
                            </label>

                            <div className="relative">
                                <select
                                    id="documents-category-filter"
                                    value={categoryFilter}
                                    onChange={(event) => setCategoryFilter(event.target.value)}
                                    className="w-full appearance-none rounded-xl border border-ivory-200 bg-white py-2.5 pl-3.5 pr-9 text-sm text-heritage-950 shadow-2xs outline-none focus:border-heritage-800/50 focus:ring-2 focus:ring-heritage-800/10"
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

                    <button
                        type="button"
                        onClick={openUploadModal}
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-heritage-900 px-4 py-2.5 text-sm font-semibold text-white shadow-2xs transition-colors hover:bg-heritage-800"
                    >
                        <Upload size={16} />
                        Upload a document
                    </button>
                </div>

                <div className="flex items-center justify-between gap-3">
                    <p className="text-xs text-ink-muted">
                        {loading
                            ? "Loading records..."
                            : `Showing ${documents.length} of ${pagination.total} records`}
                    </p>

                    <button
                        type="button"
                        onClick={fetchDocuments}
                        disabled={loading}
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-heritage-800 hover:text-heritage-950 disabled:opacity-50"
                    >
                        <RefreshCw
                            size={13}
                            className={loading ? "animate-spin" : ""}
                        />
                        Refresh
                    </button>
                </div>
            </section>

            {/* Feedback */}
            {error && (
                <div className="flex items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3">
                    <p className="text-sm text-red-700">{error}</p>

                    <button
                        type="button"
                        onClick={() => setError("")}
                        className="text-red-700"
                    >
                        <X size={16} />
                    </button>
                </div>
            )}

            {notice && (
                <div className="flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3">
                    <p className="text-sm text-emerald-800">{notice}</p>

                    <button
                        type="button"
                        onClick={() => setNotice("")}
                        className="text-emerald-800"
                    >
                        <X size={16} />
                    </button>
                </div>
            )}

            {/* Documents Table */}
            <section className="overflow-x-auto rounded-2xl border border-ivory-200/90 bg-white shadow-2xs">
                <table className="min-w-full divide-y divide-ivory-200/80 text-left text-sm">
                    <thead className="bg-ivory-50/60 text-xs font-semibold text-heritage-950">
                        <tr>
                            <th className="px-5 py-3.5">Document</th>
                            <th className="px-5 py-3.5">Category</th>
                            <th className="px-5 py-3.5">Status</th>
                            <th className="px-5 py-3.5">Last updated</th>
                            <th className="px-5 py-3.5 text-right">Actions</th>
                        </tr>
                    </thead>

                    <tbody className="divide-y divide-ivory-200/80">
                        {loading ? (
                            <tr>
                                <td colSpan={5} className="px-5 py-12 text-center text-ink-muted">
                                    Loading documents...
                                </td>
                            </tr>
                        ) : documents.length === 0 ? (
                            <tr>
                                <td colSpan={5} className="px-5 py-12 text-center text-ink-muted">
                                    No documents found.
                                </td>
                            </tr>
                        ) : (
                            documents.map((document) => {
                                const busy = actionLoading.id === document._id;

                                return (
                                    <tr key={document._id} className="hover:bg-[#fffdfb]">
                                        <td className="px-5 py-4 align-middle">
                                            <div className="flex min-w-0 items-start gap-3">
                                                <FileText
                                                    size={20}
                                                    className="mt-0.5 shrink-0 text-heritage-800"
                                                />

                                                <div className="min-w-0 space-y-0.5">
                                                    <p className="font-semibold text-heritage-950">
                                                        {document.title}
                                                    </p>

                                                    <p className="text-xs text-ink-muted">
                                                        Uploaded by {getUploaderName(document.uploadedBy)} on{" "}
                                                        {formatDate(document.createdAt)}
                                                    </p>

                                                    <p className="text-xs text-ink-muted">
                                                        {getDocumentFileName(document)}
                                                        {document.file?.size
                                                            ? ` · ${formatFileSize(document.file.size)}`
                                                            : ""}
                                                    </p>
                                                </div>
                                            </div>
                                        </td>

                                        <td className="px-5 py-4 align-middle text-heritage-950">
                                            {getCategoryLabel(document.category)}
                                        </td>

                                        <td className="px-5 py-4 align-middle">
                                            <StatusBadge status={document.status} />
                                        </td>

                                        <td className="px-5 py-4 align-middle text-ink-muted">
                                            {formatDate(document.updatedAt)}
                                        </td>

                                        <td className="px-5 py-4 align-middle">
                                            <div className="flex flex-wrap items-center justify-end gap-2">
                                                <button
                                                    type="button"
                                                    onClick={() => openDocument(document._id)}
                                                    disabled={modalLoading || !!actionLoading.id}
                                                    title="View and edit"
                                                    className="rounded-lg border border-ivory-200 p-2 text-heritage-800 hover:bg-ivory-50 disabled:opacity-50"
                                                >
                                                    <Eye size={15} />
                                                </button>

                                                {document.status === "draft" && (
                                                    <button
                                                        type="button"
                                                        onClick={() => handleStatusChange(document, "published")}
                                                        disabled={!!actionLoading.id}
                                                        title="Publish"
                                                        className="rounded-lg border border-emerald-200 bg-emerald-50 p-2 text-emerald-800 hover:bg-emerald-100 disabled:opacity-50"
                                                    >
                                                        {busy && actionLoading.action === "published" ? (
                                                            <LoaderCircle size={15} className="animate-spin" />
                                                        ) : (
                                                            <CheckCircle2 size={15} />
                                                        )}
                                                    </button>
                                                )}

                                                {document.status === "published" && (
                                                    <button
                                                        type="button"
                                                        onClick={() => handleStatusChange(document, "archived")}
                                                        disabled={!!actionLoading.id}
                                                        title="Archive"
                                                        className="rounded-lg border border-amber-200 bg-amber-50 p-2 text-amber-800 hover:bg-amber-100 disabled:opacity-50"
                                                    >
                                                        {busy && actionLoading.action === "archived" ? (
                                                            <LoaderCircle size={15} className="animate-spin" />
                                                        ) : (
                                                            <Archive size={15} />
                                                        )}
                                                    </button>
                                                )}

                                                {document.status === "archived" && (
                                                    <button
                                                        type="button"
                                                        onClick={() => handleStatusChange(document, "draft")}
                                                        disabled={!!actionLoading.id}
                                                        title="Restore as draft"
                                                        className="rounded-lg border border-emerald-200 bg-emerald-50 p-2 text-emerald-800 hover:bg-emerald-100 disabled:opacity-50"
                                                    >
                                                        {busy && actionLoading.action === "draft" ? (
                                                            <LoaderCircle size={15} className="animate-spin" />
                                                        ) : (
                                                            <RefreshCw size={15} />
                                                        )}
                                                    </button>
                                                )}

                                                <button
                                                    type="button"
                                                    onClick={() => handleDelete(document)}
                                                    disabled={!!actionLoading.id}
                                                    title="Delete"
                                                    className="rounded-lg border border-red-200 bg-red-50 p-2 text-red-700 hover:bg-red-100 disabled:opacity-50"
                                                >
                                                    {busy && actionLoading.action === "delete" ? (
                                                        <LoaderCircle size={15} className="animate-spin" />
                                                    ) : (
                                                        <Trash2 size={15} />
                                                    )}
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })
                        )}
                    </tbody>
                </table>
            </section>

            {/* Pagination */}
            {pagination.totalPages > 1 && (
                <div className="flex items-center justify-between gap-3">
                    <button
                        type="button"
                        disabled={page <= 1 || loading}
                        onClick={() => setPage((current) => current - 1)}
                        className="rounded-lg border border-ivory-200 px-4 py-2 text-sm font-medium text-heritage-900 disabled:opacity-40"
                    >
                        Previous
                    </button>

                    <p className="text-sm text-ink-muted">
                        Page {page} of {pagination.totalPages}
                    </p>

                    <button
                        type="button"
                        disabled={page >= pagination.totalPages || loading}
                        onClick={() => setPage((current) => current + 1)}
                        className="rounded-lg border border-ivory-200 px-4 py-2 text-sm font-medium text-heritage-900 disabled:opacity-40"
                    >
                        Next
                    </button>
                </div>
            )}

            {/* View / Edit Modal */}
            {(selectedDocument || modalLoading) && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-xl">
                        <div className="flex items-center justify-between border-b border-ivory-200 px-6 py-4">
                            <div>
                                <h2 className="font-heading text-xl font-semibold text-heritage-950">
                                    {selectedDocument ? "View / Edit document" : "Loading document"}
                                </h2>

                                <p className="mt-1 text-xs text-ink-muted">
                                    Review the document and update its information.
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={closeModal}
                                disabled={saving}
                                className="rounded-lg p-2 text-ink-muted hover:bg-ivory-50"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        {modalLoading || !selectedDocument ? (
                            <div className="flex items-center justify-center gap-2 p-12 text-sm text-ink-muted">
                                <LoaderCircle size={18} className="animate-spin" />
                                Loading document...
                            </div>
                        ) : (
                            <form
                                onSubmit={handleSaveEdit}
                                className="space-y-5 overflow-y-auto p-6"
                            >
                                <div className="flex flex-wrap items-center justify-between gap-3">
                                    <StatusBadge status={selectedDocument.status} />

                                    <p className="text-xs text-ink-muted">
                                        Uploaded {formatDate(selectedDocument.createdAt)}
                                    </p>
                                </div>

                                {error && (
                                    <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                                        {error}
                                    </div>
                                )}

                                {notice && (
                                    <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
                                        {notice}
                                    </div>
                                )}

                                {/* Document Details */}
                                <div className="grid gap-4 sm:grid-cols-2">
                                    <div className="space-y-1.5 sm:col-span-2">
                                        <label className="text-sm font-medium text-heritage-950">
                                            Title
                                        </label>

                                        <input
                                            required
                                            maxLength={150}
                                            name="title"
                                            value={editForm.title}
                                            onChange={handleEditChange}
                                            className="w-full rounded-xl border border-ivory-200 px-4 py-2.5 text-sm outline-none focus:border-heritage-800"
                                        />
                                    </div>

                                    <div className="space-y-1.5 sm:col-span-2">
                                        <label className="text-sm font-medium text-heritage-950">
                                            Description
                                        </label>

                                        <textarea
                                            rows={3}
                                            maxLength={2000}
                                            name="description"
                                            value={editForm.description}
                                            onChange={handleEditChange}
                                            className="w-full rounded-xl border border-ivory-200 px-4 py-2.5 text-sm outline-none focus:border-heritage-800"
                                        />
                                    </div>

                                    <div className="space-y-1.5 sm:col-span-2">
                                        <label className="text-sm font-medium text-heritage-950">
                                            Category
                                        </label>

                                        <select
                                            required
                                            name="category"
                                            value={editForm.category}
                                            onChange={handleEditChange}
                                            className="w-full rounded-xl border border-ivory-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-heritage-800"
                                        >
                                            {CATEGORY_OPTIONS.filter((item) => item.value !== "all").map((item) => (
                                                <option key={item.value} value={item.value}>
                                                    {item.label}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                </div>

                                {/* Existing File */}
                                <div className="space-y-3">
                                    <h3 className="text-sm font-semibold text-heritage-950">
                                        Document file
                                    </h3>

                                    {selectedDocument.file?.url ? (
                                        <div className="flex items-center justify-between gap-3 rounded-xl border border-ivory-200 p-3">
                                            <a
                                                href={selectedDocument.file.url}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="flex min-w-0 items-center gap-2 text-sm font-medium text-heritage-800 hover:underline"
                                            >
                                                <FileText size={18} />

                                                <span className="truncate">
                                                    {selectedDocument.file.originalName || "View document"}
                                                </span>
                                            </a>

                                            <span className="shrink-0 text-xs text-ink-muted">
                                                {formatFileSize(selectedDocument.file.size)}
                                            </span>
                                        </div>
                                    ) : (
                                        <p className="text-sm text-ink-muted">
                                            No file attached.
                                        </p>
                                    )}

                                    <div className="space-y-2">
                                        <label className="text-sm font-medium text-heritage-950">
                                            Upload or replace document
                                        </label>

                                        <input
                                            type="file"
                                            accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx"
                                            onChange={(event) =>
                                                setNewFile(event.target.files?.[0] || null)
                                            }
                                            className="block w-full text-sm text-ink-muted file:mr-3 file:rounded-lg file:border-0 file:bg-ivory-100 file:px-4 file:py-2 file:text-xs file:font-semibold file:text-heritage-900"
                                        />

                                        {newFile && (
                                            <p className="text-xs text-emerald-700">
                                                Selected: {newFile.name}
                                            </p>
                                        )}
                                    </div>
                                </div>

                                {/* Modal Footer */}
                                <div className="flex flex-col-reverse gap-3 border-t border-ivory-200 pt-5 sm:flex-row sm:items-center sm:justify-end">
                                    <button
                                        type="button"
                                        onClick={closeModal}
                                        disabled={saving || !!actionLoading.id}
                                        className="rounded-xl border border-ivory-200 px-4 py-2.5 text-sm font-semibold text-heritage-900 hover:bg-ivory-50"
                                    >
                                        Close
                                    </button>

                                    <button
                                        type="submit"
                                        disabled={saving || !!actionLoading.id}
                                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-heritage-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-heritage-800 disabled:opacity-60"
                                    >
                                        {saving ? (
                                            <LoaderCircle size={16} className="animate-spin" />
                                        ) : (
                                            <Save size={16} />
                                        )}

                                        {saving ? "Saving..." : "Save changes"}
                                    </button>
                                </div>
                            </form>
                        )}
                    </div>
                </div>
            )}

            {/* Upload Modal */}
            {showUploadModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-xl">
                        <div className="flex items-center justify-between border-b border-ivory-200 px-6 py-4">
                            <div>
                                <h2 className="font-heading text-xl font-semibold text-heritage-950">
                                    Upload document
                                </h2>

                                <p className="mt-1 text-xs text-ink-muted">
                                    Add an official document to the association library.
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={closeUploadModal}
                                disabled={saving}
                                className="rounded-lg p-2 text-ink-muted hover:bg-ivory-50"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <form onSubmit={handleUpload} className="space-y-5 overflow-y-auto p-6">
                            {error && (
                                <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                                    {error}
                                </div>
                            )}

                            <div className="grid gap-4 sm:grid-cols-2">
                                <div className="space-y-1.5 sm:col-span-2">
                                    <label className="text-sm font-medium text-heritage-950">
                                        Title
                                    </label>

                                    <input
                                        required
                                        maxLength={150}
                                        name="title"
                                        value={editForm.title}
                                        onChange={handleEditChange}
                                        placeholder="e.g. MOGSOSA Constitution"
                                        className="w-full rounded-xl border border-ivory-200 px-4 py-2.5 text-sm outline-none focus:border-heritage-800"
                                    />
                                </div>

                                <div className="space-y-1.5 sm:col-span-2">
                                    <label className="text-sm font-medium text-heritage-950">
                                        Description
                                    </label>

                                    <textarea
                                        rows={3}
                                        maxLength={2000}
                                        name="description"
                                        value={editForm.description}
                                        onChange={handleEditChange}
                                        placeholder="Briefly describe this document..."
                                        className="w-full rounded-xl border border-ivory-200 px-4 py-2.5 text-sm outline-none focus:border-heritage-800"
                                    />
                                </div>

                                <div className="space-y-1.5 sm:col-span-2">
                                    <label className="text-sm font-medium text-heritage-950">
                                        Category
                                    </label>

                                    <select
                                        required
                                        name="category"
                                        value={editForm.category}
                                        onChange={handleEditChange}
                                        className="w-full rounded-xl border border-ivory-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-heritage-800"
                                    >
                                        <option value="">Select a category</option>

                                        {CATEGORY_OPTIONS.filter((item) => item.value !== "all").map((item) => (
                                            <option key={item.value} value={item.value}>
                                                {item.label}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div className="space-y-1.5 sm:col-span-2">
                                    <label className="text-sm font-medium text-heritage-950">
                                        Initial status
                                    </label>

                                    <select
                                        name="status"
                                        value={editForm.status}
                                        onChange={handleEditChange}
                                        className="w-full rounded-xl border border-ivory-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-heritage-800"
                                    >
                                        <option value="draft">Draft — hidden from members</option>
                                        <option value="published">Published — visible to members</option>
                                    </select>
                                </div>

                                <div className="space-y-2 sm:col-span-2">
                                    <label className="text-sm font-medium text-heritage-950">
                                        Document file
                                    </label>

                                    <input
                                        required
                                        type="file"
                                        accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx"
                                        onChange={(event) =>
                                            setNewFile(event.target.files?.[0] || null)
                                        }
                                        className="block w-full text-sm text-ink-muted file:mr-3 file:rounded-lg file:border-0 file:bg-ivory-100 file:px-4 file:py-2 file:text-xs file:font-semibold file:text-heritage-900"
                                    />

                                    {newFile && (
                                        <p className="text-xs text-emerald-700">
                                            Selected: {newFile.name}
                                        </p>
                                    )}
                                </div>
                            </div>

                            <div className="flex flex-col-reverse gap-3 border-t border-ivory-200 pt-5 sm:flex-row sm:justify-end">
                                <button
                                    type="button"
                                    onClick={closeUploadModal}
                                    disabled={saving}
                                    className="rounded-xl border border-ivory-200 px-4 py-2.5 text-sm font-semibold text-heritage-900 hover:bg-ivory-50"
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-heritage-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-heritage-800 disabled:opacity-60"
                                >
                                    {saving ? (
                                        <LoaderCircle size={16} className="animate-spin" />
                                    ) : (
                                        <Upload size={16} />
                                    )}

                                    {saving ? "Uploading..." : "Upload document"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}

export default DocumentsManagement;
