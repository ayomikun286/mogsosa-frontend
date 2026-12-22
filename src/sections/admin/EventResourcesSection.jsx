
import React, { useEffect, useState } from "react";
import {
    FileText,
    File,
    Image,
    Video,
    Link2,
    Plus,
    Pencil,
    Trash2,
    CheckCircle2,
    XCircle,
    Download,
    LoaderCircle,
    X,
} from "lucide-react";

import {
    uploadEventResource,
    addEventResourceLink,
    updateEventResource,
    replaceEventResourceFile,
    replaceEventResourceLink,
    approveEventResource,
    rejectEventResource,
    deleteEventResource,
} from "../../services/admin/eventService.js";

const RESOURCE_TYPES = [
    { value: "agenda", label: "Agenda" },
    { value: "minutes", label: "Meeting minutes" },
    { value: "recording", label: "Recording" },
    { value: "other", label: "Other" },
];

const STATUS_STYLES = {
    approved: "bg-emerald-50 text-emerald-800 border-emerald-200",
    pending_review: "bg-amber-50 text-amber-800 border-amber-200",
    rejected: "bg-red-50 text-red-800 border-red-200",
};

const getResourceIcon = (resource) => {
    if (resource.type === "recording") return Video;
    if (resource.sourceType === "external_link") return Link2;
    if (resource.mimeType?.startsWith("image/")) return Image;
    if (resource.mimeType === "application/pdf") return FileText;

    return File;
};

function EventResourcesSection({ event, user }) {
    const [resources, setResources] = useState(event.resources || []);
    const [modalOpen, setModalOpen] = useState(false);
    const [editingResource, setEditingResource] = useState(null);

    const [form, setForm] = useState({
        title: "",
        type: "other",
        description: "",
        url: "",
        file: null,
    });

    const [reviewNote, setReviewNote] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [actionId, setActionId] = useState("");
    const [error, setError] = useState("");

    const roles = Array.isArray(user?.roles) ? user.roles : [];

    const canManageResources = roles.some((role) =>
        ["pro", "executive", "yearSetLeader"].includes(role)
    );

    const canReviewResources = roles.some((role) =>
        ["pro", "executive"].includes(role)
    );

    useEffect(() => {
        setResources(event.resources || []);
    }, [event.resources]);

    const visibleResources = canManageResources
        ? resources
        : resources.filter((resource) => resource.status === "approved");

    const resetForm = () => {
        setForm({
            title: "",
            type: "other",
            description: "",
            url: "",
            file: null,
        });

        setEditingResource(null);
        setError("");
        setModalOpen(false);
    };

    const openCreateModal = () => {
        setEditingResource(null);

        setForm({
            title: "",
            type: "other",
            description: "",
            url: "",
            file: null,
        });

        setError("");
        setModalOpen(true);
    };

    const openEditModal = (resource) => {
        setEditingResource(resource);

        setForm({
            title: resource.title || "",
            type: resource.type || "other",
            description: resource.description || "",
            url:
                resource.sourceType === "external_link"
                    ? resource.url || ""
                    : "",
            file: null,
        });

        setError("");
        setModalOpen(true);
    };

    const updateLocalResources = (response) => {
        if (response?.event?.resources) {
            setResources(response.event.resources);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!form.title.trim()) {
            setError("Please enter a resource title.");
            return;
        }

        if (!editingResource && !form.file && !form.url.trim()) {
            setError("Select a file or provide an external link.");
            return;
        }

        if (form.type === "recording" && form.file) {
            setError(
                "Recordings must be added using an external video link."
            );
            return;
        }

        if (
            editingResource?.sourceType === "external_link" &&
            !form.url.trim()
        ) {
            setError("Please provide a valid external URL.");
            return;
        }

        setSubmitting(true);
        setError("");

        try {
            let response;

            if (!editingResource) {
                // Create a new resource.
                if (form.file) {
                    const formData = new FormData();

                    formData.append("file", form.file);
                    formData.append("title", form.title.trim());
                    formData.append("type", form.type);
                    formData.append("description", form.description);

                    response = await uploadEventResource(
                        event._id,
                        formData
                    );
                } else {
                    response = await addEventResourceLink(
                        event._id,
                        {
                            title: form.title.trim(),
                            type: form.type,
                            description: form.description,
                            url: form.url.trim(),
                        }
                    );
                }
            } else {
                const resourceId = editingResource._id;

                if (
                    editingResource.sourceType === "file" &&
                    form.file
                ) {
                    // Replace an existing uploaded file.
                    const formData = new FormData();

                    formData.append("file", form.file);
                    formData.append("title", form.title.trim());
                    formData.append("description", form.description);

                    response = await replaceEventResourceFile(
                        event._id,
                        resourceId,
                        formData
                    );
                } else if (
                    editingResource.sourceType === "external_link"
                ) {
                    const urlChanged =
                        form.url.trim() !== editingResource.url;

                    if (urlChanged) {
                        // URL changed: use the replacement endpoint.
                        response = await replaceEventResourceLink(
                            event._id,
                            resourceId,
                            {
                                title: form.title.trim(),
                                description: form.description,
                                url: form.url.trim(),
                            }
                        );
                    } else {
                        // Only title/description changed.
                        response = await updateEventResource(
                            event._id,
                            resourceId,
                            {
                                title: form.title.trim(),
                                description: form.description,
                            }
                        );
                    }
                } else {
                    // Update metadata on an existing uploaded file.
                    response = await updateEventResource(
                        event._id,
                        resourceId,
                        {
                            title: form.title.trim(),
                            description: form.description,
                        }
                    );
                }
            }

            updateLocalResources(response);
            resetForm();
        } catch (err) {
            setError(err.message || "Unable to save resource.");
        } finally {
            setSubmitting(false);
        }
    };

    const handleReview = async (resource, action) => {
        setActionId(resource._id);
        setError("");

        try {
            const response =
                action === "approve"
                    ? await approveEventResource(
                        event._id,
                        resource._id
                    )
                    : await rejectEventResource(
                        event._id,
                        resource._id,
                        reviewNote
                    );

            updateLocalResources(response);
            setReviewNote("");
        } catch (err) {
            setError(
                err.message || `Unable to ${action} resource.`
            );
        } finally {
            setActionId("");
        }
    };

    const handleDelete = async (resource) => {
        const confirmed = window.confirm(
            `Delete "${resource.title}"? This action cannot be undone.`
        );

        if (!confirmed) return;

        setActionId(resource._id);
        setError("");

        try {
            const response = await deleteEventResource(
                event._id,
                resource._id
            );

            // Delete controller returns { success, message, event }.
            if (response?.event?.resources) {
                setResources(response.event.resources);
            }
        } catch (err) {
            setError(
                err.message || "Unable to delete resource."
            );
        } finally {
            setActionId("");
        }
    };

    if (!canManageResources && visibleResources.length === 0) {
        return null;
    }

    return (
        <section
            className="space-y-4"
            aria-labelledby="event-resources-heading"
        >
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="space-y-1">
                    <h2
                        id="event-resources-heading"
                        className="font-heading text-2xl font-semibold text-heritage-950"
                    >
                        Event resources
                    </h2>

                    <p className="text-sm text-ink-muted">
                        Agendas, minutes, recordings and supporting documents.
                    </p>
                </div>

                {canManageResources && (
                    <button
                        type="button"
                        onClick={openCreateModal}
                        className="inline-flex items-center gap-2 rounded-xl bg-heritage-800 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-heritage-900"
                    >
                        <Plus size={16} />
                        Add resource
                    </button>
                )}
            </div>

            {error && !modalOpen && (
                <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800">
                    {error}
                </div>
            )}

            {visibleResources.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-ivory-300 bg-white p-8 text-center">
                    <FileText
                        size={28}
                        className="mx-auto text-ink-muted"
                    />

                    <p className="mt-3 text-sm font-semibold text-heritage-950">
                        No resources added yet
                    </p>

                    <p className="mt-1 text-xs text-ink-muted">
                        Meeting documents and supporting materials will appear here.
                    </p>
                </div>
            ) : (
                <div className="space-y-3">
                    {visibleResources.map((resource) => {
                        const Icon = getResourceIcon(resource);

                        const statusStyle =
                            STATUS_STYLES[resource.status] ||
                            STATUS_STYLES.pending_review;

                        const isBusy = actionId === resource._id;

                        return (
                            <article
                                key={resource._id}
                                className="space-y-3 rounded-2xl border border-ivory-200 bg-white p-4 sm:p-5"
                            >
                                <div className="flex flex-wrap items-start justify-between gap-3">
                                    <div className="flex min-w-0 items-start gap-3">
                                        <div className="rounded-xl bg-[#faf7f2] p-3 text-heritage-800">
                                            <Icon size={20} />
                                        </div>

                                        <div className="min-w-0 space-y-1">
                                            <h3 className="break-words text-sm font-semibold text-heritage-950">
                                                {resource.title}
                                            </h3>

                                            <p className="text-xs capitalize text-ink-muted">
                                                {resource.type?.replaceAll("_", " ")}{" "}
                                                ·{" "}
                                                {resource.sourceType === "external_link"
                                                    ? "External link"
                                                    : "Uploaded file"}
                                            </p>

                                            {resource.description && (
                                                <p className="text-sm text-ink-muted">
                                                    {resource.description}
                                                </p>
                                            )}
                                        </div>
                                    </div>

                                    <span
                                        className={`shrink-0 rounded-full border px-3 py-1 text-xs font-semibold capitalize ${statusStyle}`}
                                    >
                                        {resource.status?.replaceAll("_", " ")}
                                    </span>
                                </div>

                                <div className="flex flex-wrap items-center gap-3 border-t border-ivory-100 pt-3">
                                    {resource.url && (
                                        <a
                                            href={resource.url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="inline-flex items-center gap-1.5 text-xs font-semibold text-heritage-800 hover:text-heritage-950"
                                        >
                                            <Download size={14} />

                                            {resource.sourceType === "external_link"
                                                ? "Open link"
                                                : "View file"}
                                        </a>
                                    )}

                                    {canManageResources && (
                                        <>
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    openEditModal(resource)
                                                }
                                                className="inline-flex items-center gap-1.5 text-xs font-semibold text-heritage-800 hover:text-heritage-950"
                                            >
                                                <Pencil size={14} />
                                                Edit
                                            </button>

                                            <button
                                                type="button"
                                                disabled={isBusy}
                                                onClick={() =>
                                                    handleDelete(resource)
                                                }
                                                className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-700 hover:text-red-900 disabled:opacity-50"
                                            >
                                                {isBusy ? (
                                                    <LoaderCircle
                                                        size={14}
                                                        className="animate-spin"
                                                    />
                                                ) : (
                                                    <Trash2 size={14} />
                                                )}

                                                Delete
                                            </button>
                                        </>
                                    )}

                                    {canReviewResources &&
                                        resource.status === "pending_review" && (
                                            <div className="ml-auto flex flex-wrap items-center gap-3">
                                                <button
                                                    type="button"
                                                    disabled={isBusy}
                                                    onClick={() =>
                                                        handleReview(
                                                            resource,
                                                            "approve"
                                                        )
                                                    }
                                                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 hover:text-emerald-900 disabled:opacity-50"
                                                >
                                                    <CheckCircle2 size={14} />
                                                    Approve
                                                </button>

                                                <button
                                                    type="button"
                                                    disabled={isBusy}
                                                    onClick={() =>
                                                        handleReview(
                                                            resource,
                                                            "reject"
                                                        )
                                                    }
                                                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-700 hover:text-red-900 disabled:opacity-50"
                                                >
                                                    <XCircle size={14} />
                                                    Reject
                                                </button>
                                            </div>
                                        )}
                                </div>

                                {canReviewResources &&
                                    resource.status === "pending_review" && (
                                        <input
                                            type="text"
                                            value={reviewNote}
                                            onChange={(e) =>
                                                setReviewNote(e.target.value)
                                            }
                                            placeholder="Optional review note before rejecting"
                                            className="w-full rounded-lg border border-ivory-300 px-3 py-2 text-xs outline-none focus:border-heritage-700"
                                        />
                                    )}
                            </article>
                        );
                    })}
                </div>
            )}

            {modalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white shadow-xl">
                        <div className="flex items-center justify-between border-b border-ivory-200 p-5">
                            <div>
                                <h3 className="font-heading text-xl font-semibold text-heritage-950">
                                    {editingResource
                                        ? "Edit resource"
                                        : "Add event resource"}
                                </h3>

                                <p className="mt-1 text-xs text-ink-muted">
                                    Add a document or an external resource link.
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={resetForm}
                                disabled={submitting}
                                className="rounded-lg p-2 text-ink-muted hover:bg-ivory-100"
                                aria-label="Close modal"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <form
                            onSubmit={handleSubmit}
                            className="space-y-4 p-5"
                        >
                            {error && (
                                <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800">
                                    {error}
                                </div>
                            )}

                            <div className="space-y-1.5">
                                <label className="text-sm font-semibold text-heritage-950">
                                    Resource title
                                </label>

                                <input
                                    required
                                    maxLength={200}
                                    value={form.title}
                                    onChange={(e) =>
                                        setForm({
                                            ...form,
                                            title: e.target.value,
                                        })
                                    }
                                    className="w-full rounded-xl border border-ivory-300 px-4 py-3 text-sm outline-none focus:border-heritage-700"
                                    placeholder="e.g. AGM Meeting Agenda"
                                />
                            </div>

                            <div className="space-y-1.5">
                                <label className="text-sm font-semibold text-heritage-950">
                                    Resource type
                                </label>

                                <select
                                    value={form.type}
                                    disabled={!!editingResource}
                                    onChange={(e) =>
                                        setForm({
                                            ...form,
                                            type: e.target.value,
                                        })
                                    }
                                    className="w-full rounded-xl border border-ivory-300 bg-white px-4 py-3 text-sm outline-none focus:border-heritage-700 disabled:cursor-not-allowed disabled:bg-ivory-100"
                                >
                                    {RESOURCE_TYPES.map((type) => (
                                        <option
                                            key={type.value}
                                            value={type.value}
                                        >
                                            {type.label}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="space-y-1.5">
                                <label className="text-sm font-semibold text-heritage-950">
                                    Description
                                </label>

                                <textarea
                                    rows={3}
                                    value={form.description}
                                    onChange={(e) =>
                                        setForm({
                                            ...form,
                                            description: e.target.value,
                                        })
                                    }
                                    className="w-full rounded-xl border border-ivory-300 px-4 py-3 text-sm outline-none focus:border-heritage-700"
                                    placeholder="Briefly describe this resource"
                                />
                            </div>

                            {(editingResource?.sourceType === "external_link" ||
                                (!editingResource && !form.file)) && (
                                <div className="space-y-1.5">
                                    <label className="text-sm font-semibold text-heritage-950">
                                        External URL
                                    </label>

                                    <input
                                        type="url"
                                        value={form.url}
                                        onChange={(e) =>
                                            setForm({
                                                ...form,
                                                url: e.target.value,
                                            })
                                        }
                                        className="w-full rounded-xl border border-ivory-300 px-4 py-3 text-sm outline-none focus:border-heritage-700"
                                        placeholder="https://..."
                                    />
                                </div>
                            )}

                            {(!editingResource ||
                                editingResource.sourceType === "file") && (
                                <div className="space-y-1.5">
                                    <label className="text-sm font-semibold text-heritage-950">
                                        {editingResource
                                            ? "Replace file (optional)"
                                            : "Upload file"}
                                    </label>

                                    <input
                                        type="file"
                                        onChange={(e) =>
                                            setForm({
                                                ...form,
                                                file: e.target.files?.[0] || null,
                                            })
                                        }
                                        className="w-full rounded-xl border border-ivory-300 px-4 py-3 text-sm"
                                    />

                                    <p className="text-xs text-ink-muted">
                                        Maximum file size: 10MB. Recordings should be added as links.
                                    </p>
                                </div>
                            )}

                            <div className="flex flex-wrap justify-end gap-3 border-t border-ivory-200 pt-4">
                                <button
                                    type="button"
                                    onClick={resetForm}
                                    disabled={submitting}
                                    className="rounded-xl border border-ivory-300 px-4 py-2.5 text-sm font-semibold text-heritage-950 hover:bg-ivory-100"
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    disabled={submitting}
                                    className="inline-flex items-center gap-2 rounded-xl bg-heritage-800 px-5 py-2.5 text-sm font-semibold text-white hover:bg-heritage-900 disabled:opacity-60"
                                >
                                    {submitting && (
                                        <LoaderCircle
                                            size={16}
                                            className="animate-spin"
                                        />
                                    )}

                                    {editingResource
                                        ? "Save changes"
                                        : "Add resource"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </section>
    );
}

export default EventResourcesSection;
