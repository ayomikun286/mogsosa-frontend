
import React, { useEffect, useState } from "react";
import {
    FileText,
    Download,
    LoaderCircle,
    AlertCircle,
    RefreshCw,
    ChevronLeft,
    ChevronRight,
} from "lucide-react";

import { getPublishedDocuments } from "../../services/document/documentService.js";

const DOCUMENT_GROUPS = [
    {
        id: "constitution_governance",
        title: "Constitution and Governance",
    },
    {
        id: "policies",
        title: "Policies",
    },
    {
        id: "guides_handbooks",
        title: "Guides and Handbooks",
    },
    {
        id: "financial_reports",
        title: "Financial Reports",
    },
    {
        id: "forms_templates",
        title: "Forms and Templates",
    },
];

const formatFileSize = (bytes = 0) => {
    if (!bytes) return "Size unavailable";

    if (bytes < 1024) return `${bytes} B`;

    if (bytes < 1024 * 1024) {
        return `${(bytes / 1024).toFixed(1)} KB`;
    }

    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

const formatDate = (date) => {
    if (!date) return "Date unavailable";

    return new Date(date).toLocaleDateString("en-GB", {
        day: "numeric",
        month: "long",
        year: "numeric",
    });
};

const getFileType = (file) => {
    if (file?.format) return file.format.toUpperCase();

    const extension = file?.originalName?.split(".").pop();

    return extension ? extension.toUpperCase() : "FILE";
};

function Documents() {
    const [documents, setDocuments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);

    const fetchDocuments = async (currentPage = 1) => {
        try {
            setLoading(true);
            setError("");

            const result = await getPublishedDocuments({
                page: currentPage,
                limit: 12,
            });

            setDocuments(result.documents || []);
            setTotalPages(result.totalPages || 1);
        } catch (err) {
            console.error("Fetch documents error:", err);
            setError(err.message || "Unable to load documents.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        let isMounted = true;

        const loadDocuments = async () => {
            try {
                setLoading(true);
                setError("");

                const result = await getPublishedDocuments({
                    page,
                    limit: 12,
                });

                if (!isMounted) return;

                setDocuments(result.documents || []);
                setTotalPages(result.totalPages || 1);
            } catch (err) {
                if (!isMounted) return;

                console.error("Fetch documents error:", err);
                setError(err.message || "Unable to load documents.");
            } finally {
                if (isMounted) setLoading(false);
            }
        };

        loadDocuments();

        return () => {
            isMounted = false;
        };
    }, [page]);

    const handleDownload = (doc) => {
        if (!doc.file?.url) return;

        window.open(doc.file.url, "_blank", "noopener,noreferrer");
    };

    const groupedDocuments = DOCUMENT_GROUPS.map((group) => ({
        ...group,
        items: documents.filter(
            (doc) => doc.category === group.id
        ),
    })).filter((group) => group.items.length > 0);

    return (
        <div className="space-y-7">
            {/* Page Header */}
            <div className="space-y-2 pb-6 border-b border-ivory-200">
                <p className="text-xs font-semibold tracking-[0.14em] uppercase text-heritage-800">
                    Member area
                </p>

                <h1 className="font-heading text-3xl sm:text-4xl font-semibold tracking-tight text-heritage-950">
                    Documents and resources
                </h1>

                <p className="text-sm sm:text-base text-ink-muted">
                    Access association documents, policies, guides and forms.
                </p>
            </div>

            {/* Loading */}
            {loading && (
                <div className="flex flex-col items-center justify-center py-16 text-ink-muted">
                    <LoaderCircle
                        size={28}
                        className="animate-spin text-heritage-800"
                    />
                    <p className="mt-3 text-sm">
                        Loading documents...
                    </p>
                </div>
            )}

            {/* Error */}
            {!loading && error && (
                <div className="rounded-2xl border border-red-200 bg-red-50 p-5">
                    <div className="flex items-start gap-3">
                        <AlertCircle
                            size={20}
                            className="shrink-0 text-red-700"
                        />

                        <div className="flex-1 space-y-2">
                            <p className="text-sm font-semibold text-red-900">
                                Unable to load documents
                            </p>

                            <p className="text-sm text-red-800">
                                {error}
                            </p>

                            <button
                                type="button"
                                onClick={() => fetchDocuments(page)}
                                className="inline-flex items-center gap-2 text-sm font-semibold text-red-900 hover:underline"
                            >
                                <RefreshCw size={14} />
                                Try again
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Empty State */}
            {!loading && !error && documents.length === 0 && (
                <div className="rounded-2xl border border-ivory-200 bg-white px-6 py-14 text-center">
                    <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#fdf3f2] text-heritage-800">
                        <FileText size={25} />
                    </span>

                    <h2 className="mt-4 font-heading text-xl font-semibold text-heritage-950">
                        No published documents yet
                    </h2>

                    <p className="mt-2 text-sm text-ink-muted">
                        Association documents and resources will appear here when they are published.
                    </p>
                </div>
            )}

            {/* Document Groups */}
            {!loading && !error && groupedDocuments.length > 0 && (
                <div className="space-y-8">
                    {groupedDocuments.map((group) => (
                        <section
                            key={group.id}
                            aria-labelledby={`documents-group-${group.id}`}
                            className="space-y-3.5"
                        >
                            <h2
                                id={`documents-group-${group.id}`}
                                className="font-heading text-xl sm:text-2xl font-semibold tracking-tight text-heritage-950"
                            >
                                {group.title}
                            </h2>

                            <div className="overflow-hidden rounded-2xl border border-ivory-200/90 bg-white shadow-2xs divide-y divide-ivory-200/80">
                                {group.items.map((doc) => (
                                    <article
                                        key={doc._id}
                                        className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 sm:p-6"
                                    >
                                        <div className="flex items-start gap-4 min-w-0">
                                            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-red-200/70 bg-[#fdf3f2] text-heritage-800">
                                                <FileText
                                                    size={20}
                                                    strokeWidth={1.8}
                                                />
                                            </span>

                                            <div className="min-w-0 space-y-1.5">
                                                <h3 className="text-sm sm:text-base font-semibold text-heritage-950 leading-snug">
                                                    {doc.title}
                                                </h3>

                                                {doc.description && (
                                                    <p className="text-xs sm:text-sm text-ink-muted leading-relaxed">
                                                        {doc.description}
                                                    </p>
                                                )}

                                                <p className="text-xs text-ink-muted">
                                                    {getFileType(doc.file)}
                                                    {" · "}
                                                    {formatFileSize(doc.file?.size)}
                                                    {" · "}
                                                    Updated{" "}
                                                    {formatDate(doc.updatedAt)}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="sm:shrink-0 pl-[60px] sm:pl-0">
                                            <button
                                                type="button"
                                                disabled={!doc.file?.url}
                                                onClick={() => handleDownload(doc)}
                                                className="inline-flex items-center gap-2 rounded-xl border border-ivory-200 bg-[#faf8f4] px-4 py-2.5 text-sm font-semibold text-ink-muted transition-colors hover:border-heritage-800/40 hover:bg-white hover:text-heritage-950 cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"
                                            >
                                                <Download size={15} />
                                                <span>Download</span>
                                            </button>
                                        </div>
                                    </article>
                                ))}
                            </div>
                        </section>
                    ))}
                </div>
            )}

            {/* Pagination */}
            {!loading && !error && documents.length > 0 && totalPages > 1 && (
                <div className="flex items-center justify-between border-t border-ivory-200 pt-5">
                    <p className="text-sm text-ink-muted">
                        Page {page} of {totalPages}
                    </p>

                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            disabled={page <= 1}
                            onClick={() => setPage((current) => current - 1)}
                            className="inline-flex items-center gap-1 rounded-xl border border-ivory-200 px-3 py-2 text-sm font-medium text-heritage-950 hover:bg-white disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            <ChevronLeft size={16} />
                            Previous
                        </button>

                        <button
                            type="button"
                            disabled={page >= totalPages}
                            onClick={() => setPage((current) => current + 1)}
                            className="inline-flex items-center gap-1 rounded-xl border border-ivory-200 px-3 py-2 text-sm font-medium text-heritage-950 hover:bg-white disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            Next
                            <ChevronRight size={16} />
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}

export default Documents;
