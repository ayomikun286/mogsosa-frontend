
import React, { useCallback, useEffect, useState } from "react";

import {
  FlaskConical,
  Search,
  ChevronDown,
  Upload,
  Image as ImageIcon,
  FileText,
  CheckCircle2,
  Clock,
  XCircle,
  RefreshCw,
  Pencil,
  X,
  Save,
  Trash2,
  Eye,
  Ban,
  LoaderCircle,
} from "lucide-react";

import {
  getManageableMedia,
  getMediaById,
  updateMedia,
  approveMedia,
  rejectMedia,
  deleteMedia,
} from "../../services/admin/mediaService.js";
import { useAuth } from "../../context/AuthContext";

import MediaUploadModal from "../../components/admin/MediaUploadModal.jsx";

const STATUS_OPTIONS = [
  { value: "all", label: "All" },
  { value: "approved", label: "Approved" },
  { value: "pending", label: "Pending review" },
  { value: "rejected", label: "Rejected" },
];

const CATEGORY_OPTIONS = [
  "Photograph",
  "Document",
  "Historical record",
  "Milestone",
  "Other",
];

function StatusBadge({ status }) {
  if (status === "approved") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-300/80 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-800 whitespace-nowrap">
        <CheckCircle2 size={14} />
        Approved
      </span>
    );
  }

  if (status === "rejected") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-red-200 bg-red-50 px-3 py-1 text-xs font-medium text-red-700 whitespace-nowrap">
        <XCircle size={14} />
        Rejected
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/80 bg-amber-50 px-3 py-1 text-xs font-medium text-amber-900 whitespace-nowrap">
      <Clock size={14} />
      Pending review
    </span>
  );
}

function ImagesAndDocuments({ onUploadClick }) {

  const { user } = useAuth();
  const [files, setFiles] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({
    total: 0,
    totalPages: 1,
    limit: 20,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [selectedMedia, setSelectedMedia] = useState(null);
  const [modalLoading, setModalLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [actionLoading, setActionLoading] = useState({
    id: null,
    action: null,
  });

  const [editForm, setEditForm] = useState({
    title: "",
    description: "",
    category: "",
    dateLabel: "",
    source: "",
    copyright: "",
    badgeLabel: "",
  });

  const [showUploadModal, setShowUploadModal] = useState(false);
  const [newImages, setNewImages] = useState([]);
  const [newDocument, setNewDocument] = useState(null);
  const [removedImageIds, setRemovedImageIds] = useState([]);
  const [removeDocument, setRemoveDocument] = useState(false);

  const canManageMedia = user?.roles?.some((role) =>
    ["pro", "executive"].includes(role)
  );
  const fetchFiles = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getManageableMedia({
        search: "",
        status: "all",
        category: "all",
        page,
        limit: 20,
      });

      setFiles(response.media || []);

      setPagination({
        total: response.total || 0,
        totalPages: response.totalPages || 1,
        limit: response.limit || 20,
      });
    } catch (err) {
      setError(err.message || "Unable to load media records.");
    } finally {
      setLoading(false);
    }
  }, [page]);
  useEffect(() => {
    fetchFiles();
  }, [fetchFiles]);

  useEffect(() => {
    setPage(1);
  }, [searchQuery, statusFilter]);

  const formatDate = (date) => {
    if (!date) return "Date unavailable";

    return new Date(date).toLocaleDateString("en-NG", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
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

  const getFileType = (file) => {
    if (file.document?.url && !file.images?.length) {
      return "document";
    }

    return "image";
  };

  // Open a media record
  const openMedia = async (mediaId) => {
    try {
      setModalLoading(true);
      setError("");
      setNotice("");

      const response = await getMediaById(mediaId);
      const media = response.media;

      if (!media) {
        throw new Error("Media record not found.");
      }

      setSelectedMedia(media);

      console.log("PDF DOCUMENT:", media.document);

      setEditForm({
        title: media.title || "",
        description: media.description || "",
        category: media.category || "",
        dateLabel: media.dateLabel || "",
        source: media.source || "",
        copyright: media.copyright || "",
        badgeLabel: media.badgeLabel || "",
      });

      setNewImages([]);
      setNewDocument(null);
      setRemovedImageIds([]);
      setRemoveDocument(false);
    } catch (err) {
      setError(err.message || "Unable to load media record.");
    } finally {
      setModalLoading(false);
    }
  };

  const closeModal = () => {
    if (saving) return;

    setSelectedMedia(null);
    setNewImages([]);
    setNewDocument(null);
    setRemovedImageIds([]);
    setRemoveDocument(false);
  };

  const handleEditChange = (e) => {
    const { name, value } = e.target;

    setEditForm((current) => ({
      ...current,
      [name]: value,
    }));
  };

  const toggleImageRemoval = (imageId) => {
    setRemovedImageIds((current) =>
      current.includes(imageId)
        ? current.filter((id) => id !== imageId)
        : [...current, imageId]
    );
  };

  // Save media changes
  const handleSaveEdit = async (e) => {
    e.preventDefault();

    if (!selectedMedia) return;

    try {
      setSaving(true);
      setError("");
      setNotice("");

      const formData = new FormData();

      Object.entries(editForm).forEach(([key, value]) => {
        formData.append(key, value);
      });

      formData.append(
        "removeImageIds",
        JSON.stringify(removedImageIds)
      );

      formData.append("removeDocument", String(removeDocument));

      newImages.forEach((image) => {
        formData.append("images", image);
      });

      if (newDocument) {
        formData.append("document", newDocument);
      }

      const response = await updateMedia(selectedMedia._id, formData);

      setSelectedMedia(response.media || null);
      setNotice("Media record updated successfully.");

      setNewImages([]);
      setNewDocument(null);
      setRemovedImageIds([]);
      setRemoveDocument(false);


      await fetchFiles();
    } catch (err) {
      setError(err.message || "Unable to update media record.");
    } finally {
      setSaving(false);
    }
  };

  // Approve media
  const handleApprove = async (media) => {
    const confirmed = window.confirm(
      `Approve "${media.title}"?`
    );

    if (!confirmed) return;

    try {
      setActionLoading({ id: media._id, action: "approve" });
      setError("");
      setNotice("");

      await approveMedia(media._id);

      setNotice("Media approved successfully.");
      await fetchFiles();

      if (selectedMedia?._id === media._id) {
        setSelectedMedia(null);
      }
    } catch (err) {
      setError(err.message || "Unable to approve media.");
    } finally {
      setActionLoading({ id: null, action: null });
    }
  };

  // Reject media
  const handleReject = async (media) => {
    const reason = window.prompt(
      `Enter a reason for rejecting "${media.title}":`
    );

    if (reason === null) return;

    if (!reason.trim()) {
      setError("A rejection reason is required.");
      return;
    }

    try {
      setActionLoading({ id: media._id, action: "reject" });
      setError("");
      setNotice("");

      await rejectMedia(media._id, reason.trim());

      setNotice("Media rejected successfully.");
      await fetchFiles();

      if (selectedMedia?._id === media._id) {
        setSelectedMedia(null);
      }
    } catch (err) {
      setError(err.message || "Unable to reject media.");
    } finally {
      setActionLoading({ id: null, action: null });
    }
  };

  // Delete media
  const handleDelete = async (media) => {
    const confirmed = window.confirm(
      `Permanently delete "${media.title}"?\n\nThis action cannot be undone.`
    );

    if (!confirmed) return;

    try {
      setActionLoading({ id: media._id, action: "delete" });
      setError("");
      setNotice("");

      await deleteMedia(media._id);

      setNotice("Media record deleted successfully.");

      if (selectedMedia?._id === media._id) {
        setSelectedMedia(null);
      }

      await fetchFiles();
    } catch (err) {
      setError(err.message || "Unable to delete media.");
    } finally {
      setActionLoading({ id: null, action: null });
    }
  };


  return (
    <div className="space-y-6">
      {/* Page Header */}
      <header className="space-y-2 border-b border-ivory-200 pb-6">
        <p className="text-xs font-semibold tracking-[0.14em] uppercase text-heritage-800">
          Content
        </p>

        <h1 className="font-heading text-3xl font-semibold tracking-tight text-heritage-950 sm:text-4xl">
          Images and documents
        </h1>

        <p className="text-sm text-ink-muted sm:text-base">
          Manage uploaded files, review submissions and approve media for use
          in posts and heritage records.
        </p>
      </header>

      {/* Approved Files Notice */}
      <section className="flex items-start gap-3 rounded-2xl border border-sky-200/80 bg-sky-50/70 px-5 py-4 shadow-2xs">
        <FlaskConical size={18} className="mt-0.5 shrink-0 text-sky-800" />

        <div className="space-y-1 text-sm">
          <h2 className="font-semibold text-sky-950">
            Only approved files are used
          </h2>

          <p className="leading-relaxed text-sky-900/85">
            Files are private until approved. A publisher approves a file only
            when its copyright is clear: owned by the association, used with
            written permission, or in the public domain.
          </p>
        </div>
      </section>

      {/* Search and Filters */}
      <section aria-label="Filter files" className="space-y-3">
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
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search files"
                aria-label="Search files"
                className="w-full rounded-xl border border-ivory-200 bg-white py-2.5 pl-10 pr-4 text-sm text-heritage-950 shadow-2xs outline-none placeholder:text-ink-muted/80 focus:border-heritage-800/50 focus:ring-2 focus:ring-heritage-800/10"
              />
            </div>

            <div className="w-full space-y-1.5 sm:w-48">
              <label
                htmlFor="files-status-filter"
                className="block text-xs font-medium text-ink-muted"
              >
                Status
              </label>

              <div className="relative">
                <select
                  id="files-status-filter"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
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
          </div>

          <button
            type="button"
            onClick={() => setShowUploadModal(true)}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-heritage-900 px-4 py-2.5 text-sm font-semibold text-white shadow-2xs transition-colors hover:bg-heritage-800"
          >
            <Upload size={16} />
            Upload a file
          </button>
        </div>

        <div className="flex items-center justify-between gap-3">
          <p className="text-xs text-ink-muted">
            {loading
              ? "Loading records..."
              : `Showing ${files.length} of ${pagination.total} records`}
          </p>

          <button
            type="button"
            onClick={fetchFiles}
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

      {/* Files Table */}
      <section className="overflow-x-auto rounded-2xl border border-ivory-200/90 bg-white shadow-2xs">
        <table className="min-w-full divide-y divide-ivory-200/80 text-left text-sm">
          <thead className="bg-ivory-50/60 text-xs font-semibold text-heritage-950">
            <tr>
              <th className="px-5 py-3.5">File</th>
              <th className="px-5 py-3.5">Copyright</th>
              <th className="px-5 py-3.5">Status</th>
              <th className="px-5 py-3.5 text-right">Actions</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-ivory-200/80">
            {loading ? (
              <tr>
                <td colSpan={4} className="px-5 py-12 text-center text-ink-muted">
                  Loading media records...
                </td>
              </tr>
            ) : files.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-5 py-12 text-center text-ink-muted">
                  No files found.
                </td>
              </tr>
            ) : (
              files.map((file) => {
                const type = getFileType(file);
                const FileIcon = type === "document" ? FileText : ImageIcon;
                const busy = actionLoading.id === file._id;

                return (
                  <tr key={file._id} className="hover:bg-[#fffdfb]">
                    <td className="px-5 py-4 align-middle">
                      <div className="flex min-w-0 items-start gap-3">
                        <FileIcon
                          size={20}
                          className="mt-0.5 shrink-0 text-heritage-800"
                        />

                        <div className="min-w-0 space-y-0.5">
                          <p className="font-semibold text-heritage-950">
                            {file.title}
                          </p>

                          <p className="text-xs text-ink-muted">
                            Uploaded by {getUploaderName(file.uploadedBy)} on{" "}
                            {formatDate(file.createdAt)}
                          </p>

                          <p className="text-xs text-ink-muted">
                            {file.images?.length || 0} image(s)
                            {file.document?.url ? " · Document attached" : ""}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-5 py-4 align-middle text-heritage-950">
                      {file.copyright || "Not provided"}
                    </td>

                    <td className="px-5 py-4 align-middle">
                      <StatusBadge status={file.status} />
                    </td>

                    <td className="px-5 py-4 align-middle">
                      <div className="flex flex-wrap items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => openMedia(file._id)}
                          disabled={modalLoading || !!actionLoading.id}
                          title="View and edit"
                          className="rounded-lg border border-ivory-200 p-2 text-heritage-800 hover:bg-ivory-50 disabled:opacity-50"
                        >
                          <Eye size={15} />
                        </button>

                        {canManageMedia && (
                          <>
                            {file.status === "pending" && (
                              <>
                                <button
                                  type="button"
                                  onClick={() => handleApprove(file)}
                                  disabled={!!actionLoading.id}
                                  title="Approve"
                                  className="rounded-lg border border-emerald-200 bg-emerald-50 p-2 text-emerald-800 hover:bg-emerald-100 disabled:opacity-50"
                                >
                                  {busy && actionLoading.action === "approve" ? (
                                    <LoaderCircle size={15} className="animate-spin" />
                                  ) : (
                                    <CheckCircle2 size={15} />
                                  )}
                                </button>

                                <button
                                  type="button"
                                  onClick={() => handleReject(file)}
                                  disabled={!!actionLoading.id}
                                  title="Reject"
                                  className="rounded-lg border border-amber-200 bg-amber-50 p-2 text-amber-800 hover:bg-amber-100 disabled:opacity-50"
                                >
                                  {busy && actionLoading.action === "reject" ? (
                                    <LoaderCircle size={15} className="animate-spin" />
                                  ) : (
                                    <Ban size={15} />
                                  )}
                                </button>

                                <button
                                  type="button"
                                  onClick={() => handleDelete(file)}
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
                              </>
                            )}
                          </>
                        )
                        }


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
      {(selectedMedia || modalLoading) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-ivory-200 px-6 py-4">
              <div>
                <h2 className="font-heading text-xl font-semibold text-heritage-950">
                  {selectedMedia ? "View / Edit media" : "Loading media"}
                </h2>
                <p className="mt-1 text-xs text-ink-muted">
                  Review the record and update its information.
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

            {modalLoading || !selectedMedia ? (
              <div className="flex items-center justify-center gap-2 p-12 text-sm text-ink-muted">
                <LoaderCircle size={18} className="animate-spin" />
                Loading record...
              </div>
            ) : (
              <form
                onSubmit={handleSaveEdit}
                className="space-y-5 overflow-y-auto p-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <StatusBadge status={selectedMedia.status} />

                  <p className="text-xs text-ink-muted">
                    Uploaded {formatDate(selectedMedia.createdAt)}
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

                {/* Record Details */}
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

                  <div className="space-y-1.5">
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
                      {CATEGORY_OPTIONS.map((category) => (
                        <option key={category} value={category}>
                          {category}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-sm font-medium text-heritage-950">
                      Date label
                    </label>
                    <input
                      maxLength={100}
                      name="dateLabel"
                      value={editForm.dateLabel}
                      onChange={handleEditChange}
                      className="w-full rounded-xl border border-ivory-200 px-4 py-2.5 text-sm outline-none focus:border-heritage-800"
                    />
                  </div>

                  <div className="space-y-1.5 sm:col-span-2">
                    <label className="text-sm font-medium text-heritage-950">
                      Source
                    </label>
                    <input
                      maxLength={500}
                      name="source"
                      value={editForm.source}
                      onChange={handleEditChange}
                      className="w-full rounded-xl border border-ivory-200 px-4 py-2.5 text-sm outline-none focus:border-heritage-800"
                    />
                  </div>

                  <div className="space-y-1.5 sm:col-span-2">
                    <label className="text-sm font-medium text-heritage-950">
                      Copyright information
                    </label>
                    <input
                      maxLength={500}
                      name="copyright"
                      value={editForm.copyright}
                      onChange={handleEditChange}
                      className="w-full rounded-xl border border-ivory-200 px-4 py-2.5 text-sm outline-none focus:border-heritage-800"
                    />
                  </div>

                  <div className="space-y-1.5 sm:col-span-2">
                    <label className="text-sm font-medium text-heritage-950">
                      Badge label
                    </label>
                    <input
                      maxLength={100}
                      name="badgeLabel"
                      value={editForm.badgeLabel}
                      onChange={handleEditChange}
                      className="w-full rounded-xl border border-ivory-200 px-4 py-2.5 text-sm outline-none focus:border-heritage-800"
                    />
                  </div>
                </div>

                {/* Existing Images */}
                <div className="space-y-3">
                  <h3 className="text-sm font-semibold text-heritage-950">
                    Existing images
                  </h3>

                  {selectedMedia.images?.length ? (
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                      {selectedMedia.images.map((image) => {
                        const isRemoved = removedImageIds.includes(image._id);

                        return (
                          <div
                            key={image._id}
                            className={`relative overflow-hidden rounded-xl border ${isRemoved
                              ? "border-red-300 opacity-50"
                              : "border-ivory-200"
                              }`}
                          >
                            <img
                              src={image.url}
                              alt="Media attachment"
                              className="h-32 w-full object-cover"
                            />


                            {canManageMedia && (
                              <button
                                type="button"
                                onClick={() => toggleImageRemoval(image._id)}
                                className={`absolute right-2 top-2 rounded-lg p-2 text-white ${isRemoved ? "bg-emerald-700" : "bg-red-600"
                                  }`}
                                title={isRemoved ? "Keep image" : "Remove image"}
                              >
                                {isRemoved ? (
                                  <CheckCircle2 size={15} />
                                ) : (
                                  <Trash2 size={15} />
                                )}
                              </button>
                            )}




                            {isRemoved && (
                              <span className="absolute bottom-2 left-2 rounded bg-red-700 px-2 py-1 text-xs text-white">
                                Marked for removal
                              </span>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="text-sm text-ink-muted">
                      No existing images.
                    </p>
                  )}
                </div>

                {/* Add Images */}
                {canManageMedia && (
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-heritage-950">
                      Add images
                    </label>

                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/gif,image/heic,image/heif"
                      multiple
                      onChange={(e) =>
                        setNewImages(Array.from(e.target.files || []))
                      }
                      className="block w-full text-sm text-ink-muted file:mr-3 file:rounded-lg file:border-0 file:bg-ivory-100 file:px-4 file:py-2 file:text-xs file:font-semibold file:text-heritage-900"
                    />

                    {newImages.length > 0 && (
                      <p className="text-xs text-emerald-700">
                        {newImages.length} new image(s) selected.
                      </p>
                    )}
                  </div>
                )}



                {/* Existing Document */}
                <div className="space-y-3">
                  <h3 className="text-sm font-semibold text-heritage-950">
                    Document attachment
                  </h3>

                  {selectedMedia.document?.url ? (

                    <div className="flex items-center justify-between gap-3 rounded-xl border border-ivory-200 p-3">
                      <a
                        href={selectedMedia.document.url}
                        target="_blank"
                        rel="noreferrer"
                        className="flex min-w-0 items-center gap-2 text-sm font-medium text-heritage-800 hover:underline"
                      >
                        <FileText size={18} />
                        <span className="truncate">
                          {selectedMedia.document.originalName || "View document"}
                        </span>
                      </a>



                      {canManageMedia && (
                        <button
                          type="button"
                          onClick={() =>
                            setRemoveDocument((current) => !current)
                          }
                          className={`shrink-0 rounded-lg px-3 py-2 text-xs font-semibold ${removeDocument
                            ? "bg-emerald-50 text-emerald-800"
                            : "bg-red-50 text-red-700"
                            }`}
                        >
                          {removeDocument ? "Keep document" : "Remove"}
                        </button>

                      )}



                    </div>
                  ) : (
                    <p className="text-sm text-ink-muted">
                      No existing document.
                    </p>
                  )}

                  {canManageMedia && (
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-heritage-950">
                        Upload or replace document
                      </label>

                      <input
                        type="file"
                        accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx"
                        onChange={(e) =>
                          setNewDocument(e.target.files?.[0] || null)
                        }
                        className="block w-full text-sm text-ink-muted file:mr-3 file:rounded-lg file:border-0 file:bg-ivory-100 file:px-4 file:py-2 file:text-xs file:font-semibold file:text-heritage-900"
                      />

                      {newDocument && (
                        <p className="text-xs text-emerald-700">
                          Selected: {newDocument.name}
                        </p>
                      )}
                    </div>
                  )}


                </div>

                {/* Modal Footer */}
                {canManageMedia && (
                  <div className="flex flex-col-reverse gap-3 border-t border-ivory-200 pt-5 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex flex-wrap gap-2">
                      {selectedMedia.status === "pending" && (
                        <>
                          <button
                            type="button"
                            onClick={() => handleApprove(selectedMedia)}
                            disabled={saving || !!actionLoading.id}
                            className="inline-flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm font-semibold text-emerald-800 hover:bg-emerald-100 disabled:opacity-50"
                          >
                            <CheckCircle2 size={15} />
                            Approve
                          </button>

                          <button
                            type="button"
                            onClick={() => handleReject(selectedMedia)}
                            disabled={saving || !!actionLoading.id}
                            className="inline-flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-sm font-semibold text-amber-800 hover:bg-amber-100 disabled:opacity-50"
                          >
                            <Ban size={15} />
                            Reject
                          </button>
                        </>
                      )}

                      <button
                        type="button"
                        onClick={() => handleDelete(selectedMedia)}
                        disabled={saving || !!actionLoading.id}
                        className="inline-flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-700 hover:bg-red-100 disabled:opacity-50"
                      >
                        <Trash2 size={15} />
                        Delete
                      </button>
                    </div>

                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={closeModal}
                        disabled={saving}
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
                  </div>


                )}





              </form>
            )}
          </div>
        </div>
      )}


      {showUploadModal && (
        <MediaUploadModal
          onClose={() => setShowUploadModal(false)}
          onSuccess={fetchFiles}
        />
      )}
    </div>
  );
}

export default ImagesAndDocuments;
