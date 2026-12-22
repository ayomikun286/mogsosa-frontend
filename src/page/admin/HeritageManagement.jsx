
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
  X,
  Save,
  Trash2,
  Eye,
  Ban,
  LoaderCircle,
} from "lucide-react";

import {
  getManageableHeritage,
  getHeritageById,
  updateHeritage,
  approveHeritage,
  rejectHeritage,
  deleteHeritage,
} from "../../services/admin/heritageService.js";

import { useAuth } from "../../context/AuthContext";
import HeritageUploadModal from "../../components/admin/HeritageUploadModal.jsx";

const STATUS_OPTIONS = [
  { value: "all", label: "All" },
  { value: "approved", label: "Approved" },
  { value: "pending", label: "Pending review" },
  { value: "rejected", label: "Rejected" },
];

const COLLECTION_OPTIONS = [
  { value: "class-photographs", label: "Class photographs" },
  { value: "school-life", label: "School life" },
  { value: "sports-and-competitions", label: "Sports and competitions" },
  { value: "documents", label: "Documents" },
  { value: "teachers-and-staff", label: "Teachers and staff" },
  { value: "memories", label: "Memories" },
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

function HeritageManagement() {
  const { user } = useAuth();

  const [records, setRecords] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [collectionFilter, setCollectionFilter] = useState("all");

  const [page, setPage] = useState(1);

  const [pagination, setPagination] = useState({
    total: 0,
    totalPages: 1,
    limit: 20,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [selectedHeritage, setSelectedHeritage] = useState(null);
  const [modalLoading, setModalLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const [actionLoading, setActionLoading] = useState({
    id: null,
    action: null,
  });

  const [editForm, setEditForm] = useState({
    title: "",
    description: "",
    collectionType: "class-photographs",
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

  const canManageHeritage = user?.roles?.some((role) =>
    ["pro", "executive"].includes(role)
  );

  const fetchHeritage = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getManageableHeritage({
        search: searchQuery.trim(),
        status: statusFilter,
        collectionType: collectionFilter,
        page,
        limit: 20,
      });

      setRecords(response.heritage || []);

      setPagination({
        total: response.total || 0,
        totalPages: response.totalPages || 1,
        limit: response.limit || 20,
      });
    } catch (err) {
      setError(err.message || "Unable to load heritage records.");
    } finally {
      setLoading(false);
    }
  }, [page, searchQuery, statusFilter, collectionFilter]);

  useEffect(() => {
    fetchHeritage();
  }, [fetchHeritage]);

  useEffect(() => {
    setPage(1);
  }, [searchQuery, statusFilter, collectionFilter]);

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


  const getCollectionLabel = (collectionType) => {
    return (
      COLLECTION_OPTIONS.find(
        (option) => option.value === collectionType
      )?.label ||
      collectionType ||
      "Uncategorized"
    );
  };

  // Open a heritage record
  const openHeritage = async (heritageId) => {
    try {
      setModalLoading(true);
      setError("");
      setNotice("");

      const response = await getHeritageById(heritageId);
      const heritage = response.heritage;

      if (!heritage) {
        throw new Error("Heritage record not found.");
      }

      setSelectedHeritage(heritage);
      setEditForm({
        title: heritage.title || "",
        description: heritage.description || "",
        collectionType: heritage.collectionType || "class-photographs",
        dateLabel: heritage.dateLabel || "",
        source: heritage.source || "",
        copyright: heritage.copyright || "",
        badgeLabel: heritage.badgeLabel || "",
      });

      setNewImages([]);
      setNewDocument(null);
      setRemovedImageIds([]);
      setRemoveDocument(false);
    } catch (err) {
      setError(err.message || "Unable to load heritage record.");
    } finally {
      setModalLoading(false);
    }
  };

  const closeModal = () => {
    if (saving) return;

    setSelectedHeritage(null);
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

  // Save heritage changes
  const handleSaveEdit = async (e) => {
    e.preventDefault();

    if (!selectedHeritage || !canManageHeritage) return;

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

      const response = await updateHeritage(
        selectedHeritage._id,
        formData
      );

      setSelectedHeritage(response.heritage || null);

      setNotice("Heritage record updated successfully.");

      setNewImages([]);
      setNewDocument(null);
      setRemovedImageIds([]);
      setRemoveDocument(false);

      await fetchHeritage();
    } catch (err) {
      setError(err.message || "Unable to update heritage record.");
    } finally {
      setSaving(false);
    }
  };

  // Approve heritage
  const handleApprove = async (heritage) => {
    const confirmed = window.confirm(
      `Approve "${heritage.title}"?`
    );

    if (!confirmed) return;

    try {
      setActionLoading({ id: heritage._id, action: "approve" });
      setError("");
      setNotice("");

      await approveHeritage(heritage._id);

      setNotice("Heritage record approved successfully.");

      await fetchHeritage();

      if (selectedHeritage?._id === heritage._id) {
        setSelectedHeritage(null);
      }
    } catch (err) {
      setError(err.message || "Unable to approve heritage record.");
    } finally {
      setActionLoading({ id: null, action: null });
    }
  };

  // Reject heritage
  const handleReject = async (heritage) => {
    const reason = window.prompt(
      `Enter a reason for rejecting "${heritage.title}":`
    );

    if (reason === null) return;

    if (!reason.trim()) {
      setError("A rejection reason is required.");
      return;
    }

    try {
      setActionLoading({ id: heritage._id, action: "reject" });
      setError("");
      setNotice("");

      await rejectHeritage(heritage._id, reason.trim());

      setNotice("Heritage record rejected successfully.");

      await fetchHeritage();

      if (selectedHeritage?._id === heritage._id) {
        setSelectedHeritage(null);
      }
    } catch (err) {
      setError(err.message || "Unable to reject heritage record.");
    } finally {
      setActionLoading({ id: null, action: null });
    }
  };

  // Delete heritage
  const handleDelete = async (heritage) => {
    const confirmed = window.confirm(
      `Permanently delete "${heritage.title}"?\n\nThis action cannot be undone.`
    );

    if (!confirmed) return;

    try {
      setActionLoading({ id: heritage._id, action: "delete" });
      setError("");
      setNotice("");

      await deleteHeritage(heritage._id);

      setNotice("Heritage record deleted successfully.");

      if (selectedHeritage?._id === heritage._id) {
        setSelectedHeritage(null);
      }

      await fetchHeritage();
    } catch (err) {
      setError(err.message || "Unable to delete heritage record.");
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
          Heritage archive
        </h1>

        <p className="text-sm text-ink-muted sm:text-base">
          Preserve school photographs, documents, milestones and memories.
        </p>
      </header>

      {/* Heritage Notice */}
      <section className="flex items-start gap-3 rounded-2xl border border-sky-200/80 bg-sky-50/70 px-5 py-4 shadow-2xs">
        <FlaskConical
          size={18}
          className="mt-0.5 shrink-0 text-sky-800"
        />

        <div className="space-y-1 text-sm">
          <h2 className="font-semibold text-sky-950">
            Verified information only
          </h2>

          <p className="leading-relaxed text-sky-900/85">
            Heritage submissions are reviewed before they become publicly
            available. Ensure that the source and copyright information
            provided are accurate.
          </p>
        </div>
      </section>

      {/* Search and Filters */}
      <section aria-label="Filter heritage records" className="space-y-3">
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
                placeholder="Search heritage records"
                aria-label="Search heritage records"
                className="w-full rounded-xl border border-ivory-200 bg-white py-2.5 pl-10 pr-4 text-sm text-heritage-950 shadow-2xs outline-none placeholder:text-ink-muted/80 focus:border-heritage-800/50 focus:ring-2 focus:ring-heritage-800/10"
              />
            </div>

            <div className="w-full space-y-1.5 sm:w-48">
              <label
                htmlFor="heritage-status-filter"
                className="block text-xs font-medium text-ink-muted"
              >
                Status
              </label>

              <div className="relative">
                <select
                  id="heritage-status-filter"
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

            <div className="w-full space-y-1.5 sm:w-52">
              <label
                htmlFor="heritage-collection-filter"
                className="block text-xs font-medium text-ink-muted"
              >
                Collection
              </label>

              <div className="relative">
                <select
                  id="heritage-collection-filter"
                  value={collectionFilter}
                  onChange={(e) => setCollectionFilter(e.target.value)}
                  className="w-full appearance-none rounded-xl border border-ivory-200 bg-white py-2.5 pl-3.5 pr-9 text-sm text-heritage-950 shadow-2xs outline-none focus:border-heritage-800/50 focus:ring-2 focus:ring-heritage-800/10"
                >
                  <option value="all">All collections</option>

                  {COLLECTION_OPTIONS.map((option) => (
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
            Add heritage record
          </button>
        </div>

        <div className="flex items-center justify-between gap-3">
          <p className="text-xs text-ink-muted">
            {loading
              ? "Loading records..."
              : `Showing ${records.length} of ${pagination.total} records`}
          </p>

          <button
            type="button"
            onClick={fetchHeritage}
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

      {/* Heritage Table */}
      <section className="overflow-x-auto rounded-2xl border border-ivory-200/90 bg-white shadow-2xs">
        <table className="min-w-full divide-y divide-ivory-200/80 text-left text-sm">
          <thead className="bg-ivory-50/60 text-xs font-semibold text-heritage-950">
            <tr>
              <th className="px-5 py-3.5">Heritage record</th>
              <th className="px-5 py-3.5">Source / Copyright</th>
              <th className="px-5 py-3.5">Status</th>
              <th className="px-5 py-3.5 text-right">Actions</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-ivory-200/80">
            {loading ? (
              <tr>
                <td colSpan={4} className="px-5 py-12 text-center text-ink-muted">
                  Loading heritage records...
                </td>
              </tr>
            ) : records.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-5 py-12 text-center text-ink-muted">
                  No heritage records found.
                </td>
              </tr>
            ) : (
              records.map((record) => {
                const busy = actionLoading.id === record._id;

                return (
                  <tr key={record._id} className="hover:bg-[#fffdfb]">
                    <td className="px-5 py-4 align-middle">
                      <div className="flex min-w-0 items-start gap-3">
                        {record.images?.length ? (
                          <img
                            src={record.images[0].url}
                            alt=""
                            className="h-12 w-12 shrink-0 rounded-lg object-cover"
                          />
                        ) : (
                          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-ivory-100 text-heritage-800">
                            {record.document?.url ? (
                              <FileText size={20} />
                            ) : (
                              <ImageIcon size={20} />
                            )}
                          </div>
                        )}

                        <div className="min-w-0 space-y-0.5">
                          <p className="font-semibold text-heritage-950">
                            {record.title}
                          </p>

                          <p className="text-xs text-ink-muted">
                            {getCollectionLabel(record.collectionType)}
                            {record.dateLabel ? ` · ${record.dateLabel}` : ""}
                          </p>

                          <p className="text-xs text-ink-muted">
                            Uploaded by {getUploaderName(record.uploadedBy)} on{" "}
                            {formatDate(record.createdAt)}
                          </p>

                          <p className="text-xs text-ink-muted">
                            {record.images?.length || 0} image(s)
                            {record.document?.url ? " · Document attached" : ""}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-5 py-4 align-middle text-heritage-950">
                      <p className="text-xs">
                        <span className="font-semibold">Source:</span>{" "}
                        {record.source || "Not provided"}
                      </p>

                      <p className="mt-1 text-xs">
                        <span className="font-semibold">Copyright:</span>{" "}
                        {record.copyright || "Not provided"}
                      </p>
                    </td>

                    <td className="px-5 py-4 align-middle">
                      <StatusBadge status={record.status} />
                    </td>

                    <td className="px-5 py-4 align-middle">
                      <div className="flex flex-wrap items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => openHeritage(record._id)}
                          disabled={modalLoading || !!actionLoading.id}
                          title="View heritage record"
                          className="rounded-lg border border-ivory-200 p-2 text-heritage-800 hover:bg-ivory-50 disabled:opacity-50"
                        >
                          <Eye size={15} />
                        </button>

                        {canManageHeritage && record.status === "pending" && (
                          <>
                            <button
                              type="button"
                              onClick={() => handleApprove(record)}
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
                              onClick={() => handleReject(record)}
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
                              onClick={() => handleDelete(record)}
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
      {(selectedHeritage || modalLoading) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-ivory-200 px-6 py-4">
              <div>
                <h2 className="font-heading text-xl font-semibold text-heritage-950">
                  {selectedHeritage
                    ? canManageHeritage
                      ? "View / Edit heritage"
                      : "View heritage record"
                    : "Loading heritage"}
                </h2>

                <p className="mt-1 text-xs text-ink-muted">
                  Review the heritage record and its attachments.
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

            {modalLoading || !selectedHeritage ? (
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
                  <StatusBadge status={selectedHeritage.status} />

                  <p className="text-xs text-ink-muted">
                    Uploaded {formatDate(selectedHeritage.createdAt)}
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
                      disabled={!canManageHeritage}
                      className="w-full rounded-xl border border-ivory-200 px-4 py-2.5 text-sm outline-none focus:border-heritage-800 disabled:bg-ivory-50"
                    />
                  </div>

                  <div className="space-y-1.5 sm:col-span-2">
                    <label className="text-sm font-medium text-heritage-950">
                      Description
                    </label>

                    <textarea
                      rows={4}
                      maxLength={3000}
                      name="description"
                      value={editForm.description}
                      onChange={handleEditChange}
                      disabled={!canManageHeritage}
                      className="w-full rounded-xl border border-ivory-200 px-4 py-2.5 text-sm outline-none focus:border-heritage-800 disabled:bg-ivory-50"
                    />
                  </div>



                  <div className="space-y-1.5">
                    <label className="text-sm font-medium text-heritage-950">
                      Collection
                    </label>

                    <select
                      required
                      name="collectionType"
                      value={editForm.collectionType}
                      onChange={handleEditChange}
                      disabled={!canManageHeritage}
                      className="w-full rounded-xl border border-ivory-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-heritage-800 disabled:bg-ivory-50"
                    >
                      {COLLECTION_OPTIONS.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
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
                      disabled={!canManageHeritage}
                      className="w-full rounded-xl border border-ivory-200 px-4 py-2.5 text-sm outline-none focus:border-heritage-800 disabled:bg-ivory-50"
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
                      disabled={!canManageHeritage}
                      className="w-full rounded-xl border border-ivory-200 px-4 py-2.5 text-sm outline-none focus:border-heritage-800 disabled:bg-ivory-50"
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
                      disabled={!canManageHeritage}
                      className="w-full rounded-xl border border-ivory-200 px-4 py-2.5 text-sm outline-none focus:border-heritage-800 disabled:bg-ivory-50"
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
                      disabled={!canManageHeritage}
                      className="w-full rounded-xl border border-ivory-200 px-4 py-2.5 text-sm outline-none focus:border-heritage-800 disabled:bg-ivory-50"
                    />
                  </div>
                </div>

                {/* Existing Images */}
                <div className="space-y-3">
                  <h3 className="text-sm font-semibold text-heritage-950">
                    Existing images
                  </h3>

                  {selectedHeritage.images?.length ? (
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                      {selectedHeritage.images.map((image) => {
                        const isRemoved = removedImageIds.includes(image._id);

                        return (
                          <div
                            key={image._id || image.publicId}
                            className={`relative overflow-hidden rounded-xl border ${isRemoved
                              ? "border-red-300 opacity-50"
                              : "border-ivory-200"
                              }`}
                          >
                            <img
                              src={image.url}
                              alt="Heritage attachment"
                              className="h-32 w-full object-cover"
                            />

                            {canManageHeritage && (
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
                {canManageHeritage && (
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

                  {selectedHeritage.document?.url ? (
                    <div className="flex items-center justify-between gap-3 rounded-xl border border-ivory-200 p-3">
                      <a
                        href={selectedHeritage.document.url}
                        target="_blank"
                        rel="noreferrer"
                        className="flex min-w-0 items-center gap-2 text-sm font-medium text-heritage-800 hover:underline"
                      >
                        <FileText size={18} />

                        <span className="truncate">
                          {selectedHeritage.document.originalName ||
                            "View document"}
                        </span>
                      </a>

                      {canManageHeritage && (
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

                  {canManageHeritage && (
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

                {/* Rejection Reason */}
                {selectedHeritage.status === "rejected" &&
                  selectedHeritage.rejectionReason && (
                    <div className="rounded-xl border border-red-200 bg-red-50 p-4">
                      <p className="text-sm font-semibold text-red-800">
                        Rejection reason
                      </p>

                      <p className="mt-1 text-sm text-red-700">
                        {selectedHeritage.rejectionReason}
                      </p>
                    </div>
                  )}

                {/* Modal Footer */}
                <div className="flex flex-col-reverse gap-3 border-t border-ivory-200 pt-5 sm:flex-row sm:items-center sm:justify-between">
                  {canManageHeritage ? (
                    <>
                      <div className="flex flex-wrap gap-2">
                        {selectedHeritage.status === "pending" && (
                          <>
                            <button
                              type="button"
                              onClick={() => handleApprove(selectedHeritage)}
                              disabled={saving || !!actionLoading.id}
                              className="inline-flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm font-semibold text-emerald-800 hover:bg-emerald-100 disabled:opacity-50"
                            >
                              <CheckCircle2 size={15} />
                              Approve
                            </button>

                            <button
                              type="button"
                              onClick={() => handleReject(selectedHeritage)}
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
                          onClick={() => handleDelete(selectedHeritage)}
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
                    </>
                  ) : (
                    <div className="flex w-full justify-end">
                      <button
                        type="button"
                        onClick={closeModal}
                        className="rounded-xl border border-ivory-200 px-4 py-2.5 text-sm font-semibold text-heritage-900 hover:bg-ivory-50"
                      >
                        Close
                      </button>
                    </div>
                  )}
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Upload Modal */}
      {showUploadModal && (
        <HeritageUploadModal
          onClose={() => setShowUploadModal(false)}
          onSuccess={() => {
            setShowUploadModal(false);
            fetchHeritage();
          }}
        />
      )}
    </div>
  );
}

export default HeritageManagement;
