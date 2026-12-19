
import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Search,
  Download,
  CheckCircle2,
  PauseCircle,
  Pencil,
  UserX,
  UserCheck,
  X,
  ChevronLeft,
  ChevronRight,
  Eye,
  LoaderCircle,
} from "lucide-react";

import { useActionFeedback } from "../../components/shared/useActionFeedback.js";

import {
  getAllMembers,
  getMemberDetails,
  suspendMember,
  reactivateMember,
  updateMember,
  exportAllMembers
} from "../../services/admin/adminMemberService.js";

const formatClassSet = (year) => `Class of ${year}`;

const getMemberName = (member) =>
  [member.firstName, member.lastName, member.otherNames]
    .filter(Boolean)
    .join(" ");

const formatDate = (date) => {
  if (!date) return "—";

  return new Date(date).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

function MemberStatusBadge({ status }) {
  const isSuspended = status === "suspended";

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${isSuspended
          ? "bg-amber-50 text-amber-800"
          : "bg-emerald-50 text-emerald-800"
        }`}
    >
      {isSuspended ? (
        <PauseCircle size={13} />
      ) : (
        <CheckCircle2 size={13} />
      )}
      {isSuspended ? "Suspended" : "Active"}
    </span>
  );
}

function exportMembersCsv(rows) {
  const headers = [
    "Name",
    "Email",
    "Class Set",
    "Membership No.",
    "Country",
    "Status",
    "Joined",
  ];

  const escape = (value) =>
    `"${String(value ?? "").replace(/"/g, '""')}"`;

  const lines = [
    headers.map(escape).join(","),
    ...rows.map((member) =>
      [
        getMemberName(member),
        member.email,
        formatClassSet(member.yearSetId?.graduationYear),
        member.alumniId,
        member.country,
        member.status === "suspended" ? "Suspended" : "Active",
        formatDate(member.createdAt),
      ]
        .map(escape)
        .join(",")
    ),
  ];

  const blob = new Blob(["\uFEFF" + lines.join("\n")], {
    type: "text/csv;charset=utf-8;",
  });

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = "members-directory.csv";
  link.click();

  URL.revokeObjectURL(url);
}

function getPageNumbers(currentPage, totalPages) {
  const pages = [];

  const start = Math.max(1, currentPage - 2);
  const end = Math.min(totalPages, currentPage + 2);

  for (let page = start; page <= end; page += 1) {
    pages.push(page);
  }

  return pages;
}

function Modal({ children, onClose, maxWidth = "max-w-md" }) {
  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className={`max-h-[90vh] w-full ${maxWidth} overflow-y-auto rounded-2xl bg-white p-5 shadow-xl sm:p-6`}
      >
        {children}
      </div>
    </div>
  );
}

export default function MembersPage() {
  const { showSuccess, showError } = useActionFeedback();

  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [detailsLoading, setDetailsLoading] = useState(false);

  const [pagination, setPagination] = useState({
    currentPage: 1,
    pageSize: 8,
    totalMembers: 0,
    totalPages: 0,
    hasNextPage: false,
    hasPreviousPage: false,
  });

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [setFilter, setSetFilter] = useState("all");

  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(8);

  const [viewingMember, setViewingMember] = useState(null);
  const [editingMember, setEditingMember] = useState(null);

  const [editForm, setEditForm] = useState({
    firstName: "",
    lastName: "",
    otherNames: "",
    email: "",
    graduationYear: "",
    startYear: "",
    country: "",
    phone: "",
  });

  const [suspendingMember, setSuspendingMember] = useState(null);
  const [suspendReason, setSuspendReason] = useState("");

  const loadMembers = useCallback(async () => {
    try {
      setLoading(true);

      const data = await getAllMembers({
        search: searchQuery.trim(),
        status: statusFilter,
        yearSet: setFilter,
        page,
        limit: pageSize,
      });

      setMembers(data.members || []);
      setPagination(data.pagination || {});
    } catch (error) {
      showError(
        "Unable to load members",
        error?.message || "Something went wrong while loading members."
      );
    } finally {
      setLoading(false);
    }
  }, [searchQuery, statusFilter, setFilter, page, pageSize, showError]);

  useEffect(() => {
    loadMembers();
  }, [loadMembers]);

  const setOptions = useMemo(() => {
    return [
      ...new Map(
        members
          .filter((member) => member.yearSetId?._id)
          .map((member) => [
            member.yearSetId._id,
            {
              id: member.yearSetId._id,
              year: member.yearSetId.graduationYear,
            },
          ])
      ).values(),
    ].sort((a, b) => Number(a.year) - Number(b.year));
  }, [members]);

  const totalPages = Math.max(1, pagination.totalPages || 1);
  const safePage = pagination.currentPage || page;
  const totalMembers = pagination.totalMembers || 0;

  const showingStart =
    totalMembers === 0 ? 0 : (safePage - 1) * pageSize + 1;

  const showingEnd = Math.min(
    safePage * pageSize,
    totalMembers
  );

  const pageNumbers = getPageNumbers(safePage, totalPages);

  const openViewModal = async (member) => {
    try {
      setViewingMember(null);
      setDetailsLoading(true);

      const data = await getMemberDetails(member._id);

      setViewingMember(data.member);
    } catch (error) {
      showError(
        "Unable to load member details",
        error?.message || "Could not retrieve this member's details."
      );
    } finally {
      setDetailsLoading(false);
    }
  };

 const handleExportMembers = async () => {
  try {
    const data = await exportAllMembers({
      search: searchQuery.trim(),
      status: statusFilter,
      yearSet: setFilter,
    });

    exportMembersCsv(data.members || []);

    showSuccess(
      "Export successful",
      `${data.members?.length || 0} member records exported.`
    );
  } catch (error) {
    console.error("Export members error:", error);

    showError(
      "Export failed",
      error?.message || "Unable to export members."
    );
  }
};

  const openEditModal = async (member) => {
    try {
      setDetailsLoading(true);

      const data = await getMemberDetails(member._id);
      const fullMember = data.member;

      setEditingMember(fullMember);

      setEditForm({
        firstName: fullMember.firstName || "",
        lastName: fullMember.lastName || "",
        otherNames: fullMember.otherNames || "",
        email: fullMember.email || "",
        graduationYear: fullMember.yearSetId?.graduationYear || "",
        startYear: fullMember.startYear ?? "",
        country: fullMember.country || "",
        phone: fullMember.phone || "",
      });
    } catch (error) {
      showError(
        "Unable to load member",
        error?.message || "Could not retrieve this member's details."
      );
    } finally {
      setDetailsLoading(false);
    }
  };
  // Edit API endpoint has not been implemented yet.
  const handleSaveEdit = async (e) => {
    e.preventDefault();

    if (!editingMember || actionLoading) return;

    try {
      setActionLoading(true);

      const memberData = {
        firstName: editForm.firstName.trim(),
        lastName: editForm.lastName.trim(),
        otherNames: editForm.otherNames.trim(),
        email: editForm.email.trim(),
        graduationYear: Number(editForm.graduationYear),
        startYear:
          editForm.startYear === ""
            ? null
            : Number(editForm.startYear),
        country: editForm.country.trim(),
        phone: editForm.phone.trim(),
      };

      const emailChanged =
        memberData.email.toLowerCase() !==
        editingMember.email.toLowerCase();

      const data = await updateMember(
        editingMember._id,
        memberData
      );

      setEditingMember(null);

      showSuccess(
        "Member updated",
        emailChanged
          ? "Member details updated. The new email address must be verified by the member."
          : data.message || "Member details updated successfully."
      );

      await loadMembers();
    } catch (error) {
      showError(
        "Update failed",
        error?.message || "Unable to update member details."
      );
    } finally {
      setActionLoading(false);
    }
  };

  const handleConfirmSuspend = async (e) => {
    e.preventDefault();

    if (!suspendingMember || actionLoading) return;

    if (!suspendReason.trim()) {
      showError(
        "Reason required",
        "Enter a reason before suspending a member."
      );
      return;
    }

    try {
      setActionLoading(true);

      const data = await suspendMember(
        suspendingMember._id,
        suspendReason.trim()
      );

      showSuccess(
        "Member suspended",
        data.message || `${getMemberName(suspendingMember)} has been suspended.`
      );

      setSuspendingMember(null);
      setSuspendReason("");

      await loadMembers();
    } catch (error) {
      showError(
        "Suspension failed",
        error?.message || "Unable to suspend this member."
      );
    } finally {
      setActionLoading(false);
    }
  };

  const handleReactivate = async (member) => {
    if (actionLoading) return;

    try {
      setActionLoading(true);

      const data = await reactivateMember(member._id);

      showSuccess(
        "Member reactivated",
        data.message || `${getMemberName(member)} is active again.`
      );

      await loadMembers();
    } catch (error) {
      showError(
        "Reactivation failed",
        error?.message || "Unable to reactivate this member."
      );
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <header className="space-y-2 border-b border-ivory-200 pb-6">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-heritage-800">
          Members
        </p>

        <h1 className="font-heading text-3xl font-semibold tracking-tight text-heritage-950 sm:text-4xl">
          Members
        </h1>

        <p className="text-sm text-ink-muted sm:text-base">
          Verified member records you are permitted to view.
        </p>
      </header>

      {/* Search and filters */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-end">
        <div className="relative min-w-0 flex-1">
          <Search
            size={17}
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-muted"
          />

          <input
            type="search"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setPage(1);
            }}
            placeholder="Search by name, email or number"
            className="w-full rounded-xl border border-ivory-300 bg-white py-3 pl-10 pr-4 text-sm text-heritage-950 outline-none transition focus:border-heritage-800 focus:ring-2 focus:ring-heritage-800/10"
          />
        </div>

        <div className="grid grid-cols-2 gap-3 sm:flex sm:flex-wrap sm:items-end">
          <label className="flex min-w-0 flex-col gap-1">
            <span className="text-xs font-medium text-ink-muted">
              Status
            </span>

            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
              className="w-full rounded-xl border border-ivory-300 bg-white px-3.5 py-3 text-sm text-heritage-950 outline-none focus:border-heritage-800 sm:min-w-[150px]"
            >
              <option value="all">All statuses</option>
              <option value="active">Active</option>
              <option value="suspended">Suspended</option>
            </select>
          </label>

          <label className="flex min-w-0 flex-col gap-1">
            <span className="text-xs font-medium text-ink-muted">
              Graduating set
            </span>

            <select
              value={setFilter}
              onChange={(e) => {
                setSetFilter(e.target.value);
                setPage(1);
              }}
              className="w-full rounded-xl border border-ivory-300 bg-white px-3.5 py-3 text-sm text-heritage-950 outline-none focus:border-heritage-800 sm:min-w-[170px]"
            >
              <option value="all">All sets</option>

              {setOptions.map((yearSet) => (
                <option key={yearSet.id} value={yearSet.id}>
                  {formatClassSet(yearSet.year)}
                </option>
              ))}
            </select>
          </label>

          <button
            type="button"
            onClick={handleExportMembers}
            disabled={members.length === 0}
            className="col-span-2 inline-flex items-center justify-center gap-2 rounded-xl border border-heritage-800/30 bg-white px-4 py-3 text-sm font-semibold text-heritage-950 transition hover:bg-ivory-100 disabled:cursor-not-allowed disabled:opacity-40 sm:col-span-1"
          >
            <Download size={16} />
            Export
          </button>
        </div>
      </div>

      {/* Results count */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-ink-muted">
          {loading
            ? "Loading members..."
            : `Showing ${showingStart}–${showingEnd} of ${totalMembers} members`}
        </p>

        {!loading && (
          <p className="text-xs text-ink-muted">
            {totalMembers} matching records
          </p>
        )}
      </div>

      {/* Members table */}
      <div className="overflow-x-auto rounded-2xl border border-ivory-200 bg-white shadow-sm">
        <table className="w-full min-w-[850px] border-collapse text-left">
          <thead>
            <tr className="border-b border-ivory-200 bg-[#faf7f2] text-xs font-semibold uppercase tracking-wide text-heritage-950">
              <th className="px-4 py-4">Member</th>
              <th className="px-4 py-4">Set</th>
              <th className="px-4 py-4">Membership no.</th>
              <th className="px-4 py-4">Country</th>
              <th className="px-4 py-4">Status</th>
              <th className="px-4 py-4">Joined</th>
              <th className="px-4 py-4 text-right">Actions</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-ivory-200 text-sm">
            {loading ? (
              <tr>
                <td colSpan={7} className="px-4 py-12 text-center text-ink-muted">
                  <LoaderCircle className="mx-auto mb-2 animate-spin" size={20} />
                  Loading member records...
                </td>
              </tr>
            ) : members.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-12 text-center">
                  <p className="font-medium text-heritage-950">
                    No members found
                  </p>
                  <p className="mt-1 text-sm text-ink-muted">
                    Try changing your search or filters.
                  </p>
                </td>
              </tr>
            ) : (
              members.map((member) => (
                <tr
                  key={member._id}
                  className="transition-colors hover:bg-ivory-50/70"
                >
                  <td className="px-4 py-4">
                    <p className="font-semibold text-heritage-950">
                      {getMemberName(member)}
                    </p>
                    <p className="mt-0.5 text-xs text-ink-muted">
                      {member.email}
                    </p>
                  </td>

                  <td className="whitespace-nowrap px-4 py-4 text-heritage-950">
                    {formatClassSet(member.yearSetId?.graduationYear)}
                  </td>

                  <td className="whitespace-nowrap px-4 py-4 font-mono text-xs text-heritage-950">
                    {member.alumniId || "—"}
                  </td>

                  <td className="whitespace-nowrap px-4 py-4 text-heritage-950">
                    {member.country || "—"}
                  </td>

                  <td className="px-4 py-4">
                    <MemberStatusBadge status={member.status} />
                  </td>

                  <td className="whitespace-nowrap px-4 py-4 text-heritage-950">
                    {formatDate(member.createdAt)}
                  </td>

                  <td className="px-4 py-4">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => openViewModal(member)}
                        title="View details"
                        aria-label={`View ${getMemberName(member)}`}
                        className="rounded-lg p-2 text-heritage-950 transition hover:bg-ivory-100"
                      >
                        <Eye size={16} />
                      </button>

                      <button
                        type="button"
                        onClick={() => openEditModal(member)}
                        title="Edit member"
                        aria-label={`Edit ${getMemberName(member)}`}
                        className="rounded-lg p-2 text-heritage-950 transition hover:bg-ivory-100"
                      >
                        <Pencil size={16} />
                      </button>

                      {member.status === "active" ? (
                        <button
                          type="button"
                          disabled={actionLoading}
                          onClick={() => {
                            setSuspendingMember(member);
                            setSuspendReason("");
                          }}
                          title="Suspend member"
                          aria-label={`Suspend ${getMemberName(member)}`}
                          className="rounded-lg p-2 text-amber-800 transition hover:bg-amber-50 disabled:opacity-40"
                        >
                          <UserX size={16} />
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled={actionLoading}
                          onClick={() => handleReactivate(member)}
                          title="Reactivate member"
                          aria-label={`Reactivate ${getMemberName(member)}`}
                          className="rounded-lg p-2 text-emerald-800 transition hover:bg-emerald-50 disabled:opacity-40"
                        >
                          <UserCheck size={16} />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {!loading && totalMembers > 0 && (
        <div className="flex flex-col gap-4 border-t border-ivory-200 pt-4 sm:flex-row sm:items-center sm:justify-between">
          <label className="flex items-center gap-2 text-sm text-ink-muted">
            <span>Rows per page</span>

            <select
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setPage(1);
              }}
              className="rounded-lg border border-ivory-300 bg-white px-2.5 py-1.5 text-sm text-heritage-950 outline-none focus:border-heritage-800"
            >
              <option value={8}>8</option>
              <option value={16}>16</option>
              <option value={32}>32</option>
            </select>
          </label>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              disabled={!pagination.hasPreviousPage}
              onClick={() => setPage((current) => Math.max(1, current - 1))}
              className="inline-flex items-center gap-1 rounded-lg border border-ivory-300 bg-white px-3 py-2 text-sm text-heritage-950 transition hover:bg-ivory-100 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft size={15} />
              Prev
            </button>

            {pageNumbers[0] > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => setPage(1)}
                  className="rounded-lg border border-ivory-300 bg-white px-3 py-2 text-sm text-heritage-950 hover:bg-ivory-100"
                >
                  1
                </button>
                {pageNumbers[0] > 2 && (
                  <span className="px-1 text-ink-muted">...</span>
                )}
              </>
            )}

            {pageNumbers.map((pageNumber) => (
              <button
                key={pageNumber}
                type="button"
                onClick={() => setPage(pageNumber)}
                aria-current={safePage === pageNumber ? "page" : undefined}
                className={`min-w-9 rounded-lg px-3 py-2 text-sm font-medium transition ${safePage === pageNumber
                    ? "bg-heritage-950 text-white"
                    : "border border-ivory-300 bg-white text-heritage-950 hover:bg-ivory-100"
                  }`}
              >
                {pageNumber}
              </button>
            ))}

            {pageNumbers[pageNumbers.length - 1] < totalPages && (
              <>
                {pageNumbers[pageNumbers.length - 1] < totalPages - 1 && (
                  <span className="px-1 text-ink-muted">...</span>
                )}
                <button
                  type="button"
                  onClick={() => setPage(totalPages)}
                  className="rounded-lg border border-ivory-300 bg-white px-3 py-2 text-sm text-heritage-950 hover:bg-ivory-100"
                >
                  {totalPages}
                </button>
              </>
            )}

            <button
              type="button"
              disabled={!pagination.hasNextPage}
              onClick={() => setPage((current) => current + 1)}
              className="inline-flex items-center gap-1 rounded-lg border border-ivory-300 bg-white px-3 py-2 text-sm text-heritage-950 transition hover:bg-ivory-100 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next
              <ChevronRight size={15} />
            </button>
          </div>
        </div>
      )}

      {/* View member details */}
      {viewingMember && (
        <Modal onClose={() => setViewingMember(null)}>
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold text-heritage-950">
                Member details
              </h2>
              <p className="mt-1 text-xs text-ink-muted">
                Membership information
              </p>
            </div>

            <button
              type="button"
              onClick={() => setViewingMember(null)}
              className="rounded-lg p-2 text-ink-muted transition hover:bg-ivory-100"
              aria-label="Close details"
            >
              <X size={18} />
            </button>
          </div>

          <dl className="space-y-4 text-sm">
            {[
              ["Name", getMemberName(viewingMember)],
              ["Email", viewingMember.email],
              ["Class set", formatClassSet(viewingMember.yearSetId?.graduationYear)],
              ["Membership no.", viewingMember.alumniId],
              ["Country", viewingMember.country || "—"],
              ["State / Region", viewingMember.stateOrRegion || "—"],
              ["Phone", viewingMember.phone || "—"],
              ["Profession", viewingMember.profession || "—"],
              ["Joined", formatDate(viewingMember.createdAt)],
            ].map(([label, value]) => (
              <div
                key={label}
                className="flex flex-col gap-1 border-b border-ivory-100 pb-3 sm:flex-row sm:items-center sm:justify-between"
              >
                <dt className="text-ink-muted">{label}</dt>
                <dd className="break-all font-medium text-heritage-950 sm:text-right">
                  {value || "—"}
                </dd>
              </div>
            ))}

            <div className="flex items-center justify-between">
              <dt className="text-ink-muted">Status</dt>
              <dd>
                <MemberStatusBadge status={viewingMember.status} />
              </dd>
            </div>

            {viewingMember.status === "suspended" &&
              viewingMember.suspension?.reason && (
                <div className="rounded-xl bg-amber-50 p-3 text-sm text-amber-950">
                  <p className="font-semibold">Suspension reason</p>
                  <p className="mt-1">
                    {viewingMember.suspension.reason}
                  </p>
                </div>
              )}
          </dl>
        </Modal>
      )}

      {/* Edit member */}

      {/* Edit member */}
      {editingMember && (
        <Modal onClose={() => !actionLoading && setEditingMember(null)}>
          <form onSubmit={handleSaveEdit} className="space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold text-heritage-950">
                  Edit member
                </h2>
                <p className="mt-1 text-xs text-ink-muted">
                  Update the member's profile information.
                </p>
              </div>

              <button
                type="button"
                disabled={actionLoading}
                onClick={() => setEditingMember(null)}
                className="rounded-lg p-2 text-ink-muted transition hover:bg-ivory-100 disabled:opacity-40"
                aria-label="Close edit form"
              >
                <X size={18} />
              </button>
            </div>

            <div className="space-y-4 text-sm">
              {/* First and last name */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <label className="block space-y-1.5">
                  <span className="font-medium text-heritage-950">
                    First name
                  </span>
                  <input
                    required
                    value={editForm.firstName}
                    onChange={(e) =>
                      setEditForm((form) => ({
                        ...form,
                        firstName: e.target.value,
                      }))
                    }
                    className="w-full rounded-xl border border-ivory-300 px-3.5 py-2.5 outline-none focus:border-heritage-800"
                  />
                </label>

                <label className="block space-y-1.5">
                  <span className="font-medium text-heritage-950">
                    Last name
                  </span>
                  <input
                    required
                    value={editForm.lastName}
                    onChange={(e) =>
                      setEditForm((form) => ({
                        ...form,
                        lastName: e.target.value,
                      }))
                    }
                    className="w-full rounded-xl border border-ivory-300 px-3.5 py-2.5 outline-none focus:border-heritage-800"
                  />
                </label>
              </div>

              {/* Other names */}
              <label className="block space-y-1.5">
                <span className="font-medium text-heritage-950">
                  Other names
                </span>
                <input
                  value={editForm.otherNames}
                  onChange={(e) =>
                    setEditForm((form) => ({
                      ...form,
                      otherNames: e.target.value,
                    }))
                  }
                  className="w-full rounded-xl border border-ivory-300 px-3.5 py-2.5 outline-none focus:border-heritage-800"
                />
              </label>

              {/* Email */}
              <label className="block space-y-1.5">
                <span className="font-medium text-heritage-950">
                  Email address
                </span>
                <input
                  type="email"
                  required
                  value={editForm.email}
                  onChange={(e) =>
                    setEditForm((form) => ({
                      ...form,
                      email: e.target.value,
                    }))
                  }
                  className="w-full rounded-xl border border-ivory-300 px-3.5 py-2.5 outline-none focus:border-heritage-800"
                />
              </label>

              {/* Class set and starting year */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <label className="block space-y-1.5">
                  <span className="font-medium text-heritage-950">
                    Graduating year
                  </span>
                  <input
                    type="number"
                    required
                    min="1900"
                    value={editForm.graduationYear}
                    onChange={(e) =>
                      setEditForm((form) => ({
                        ...form,
                        graduationYear: e.target.value,
                      }))
                    }
                    className="w-full rounded-xl border border-ivory-300 px-3.5 py-2.5 outline-none focus:border-heritage-800"
                  />
                </label>

                <label className="block space-y-1.5">
                  <span className="font-medium text-heritage-950">
                    Starting year
                  </span>
                  <input
                    type="number"
                    min="1900"
                    value={editForm.startYear}
                    onChange={(e) =>
                      setEditForm((form) => ({
                        ...form,
                        startYear: e.target.value,
                      }))
                    }
                    placeholder="Optional"
                    className="w-full rounded-xl border border-ivory-300 px-3.5 py-2.5 outline-none focus:border-heritage-800"
                  />
                </label>
              </div>

              {/* Country */}
              <label className="block space-y-1.5">
                <span className="font-medium text-heritage-950">
                  Country
                </span>
                <input
                  required
                  value={editForm.country}
                  onChange={(e) =>
                    setEditForm((form) => ({
                      ...form,
                      country: e.target.value,
                    }))
                  }
                  className="w-full rounded-xl border border-ivory-300 px-3.5 py-2.5 outline-none focus:border-heritage-800"
                />
              </label>

              {/* Phone */}
              <label className="block space-y-1.5">
                <span className="font-medium text-heritage-950">
                  Phone number
                </span>
                <input
                  type="tel"
                  required
                  value={editForm.phone}
                  onChange={(e) =>
                    setEditForm((form) => ({
                      ...form,
                      phone: e.target.value,
                    }))
                  }
                  className="w-full rounded-xl border border-ivory-300 px-3.5 py-2.5 outline-none focus:border-heritage-800"
                />
              </label>
            </div>

            <div className="flex justify-end gap-2 border-t border-ivory-100 pt-4">
              <button
                type="button"
                disabled={actionLoading}
                onClick={() => setEditingMember(null)}
                className="rounded-xl border border-ivory-300 px-4 py-2.5 text-sm font-medium text-heritage-950 transition hover:bg-ivory-100 disabled:opacity-40"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={actionLoading}
                className="inline-flex items-center gap-2 rounded-xl bg-heritage-950 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-heritage-800 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {actionLoading && (
                  <LoaderCircle size={16} className="animate-spin" />
                )}
                {actionLoading ? "Saving..." : "Save changes"}
              </button>
            </div>
          </form>
        </Modal>
      )}


      {/* Suspend member */}
      {suspendingMember && (
        <Modal onClose={() => !actionLoading && setSuspendingMember(null)}>
          <form onSubmit={handleConfirmSuspend} className="space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold text-heritage-950">
                  Suspend member
                </h2>
                <p className="mt-1 text-sm text-ink-muted">
                  {getMemberName(suspendingMember)}
                </p>
              </div>

              <button
                type="button"
                disabled={actionLoading}
                onClick={() => setSuspendingMember(null)}
                className="rounded-lg p-2 text-ink-muted transition hover:bg-ivory-100 disabled:opacity-40"
                aria-label="Close suspension form"
              >
                <X size={18} />
              </button>
            </div>

            <p className="text-sm leading-relaxed text-ink-muted">
              Provide a reason for suspending this member account. You can
              reactivate the account later.
            </p>

            <label className="block space-y-1.5">
              <span className="text-sm font-medium text-heritage-950">
                Reason for suspension
              </span>
              <textarea
                rows={4}
                required
                value={suspendReason}
                onChange={(e) => setSuspendReason(e.target.value)}
                placeholder="Enter the reason for this suspension..."
                className="w-full resize-y rounded-xl border border-ivory-300 p-3 text-sm outline-none focus:border-heritage-800"
              />
            </label>

            <div className="flex justify-end gap-2 border-t border-ivory-100 pt-4">
              <button
                type="button"
                disabled={actionLoading}
                onClick={() => setSuspendingMember(null)}
                className="rounded-xl border border-ivory-300 px-4 py-2.5 text-sm font-medium text-heritage-950 transition hover:bg-ivory-100 disabled:opacity-40"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={actionLoading}
                className="inline-flex items-center gap-2 rounded-xl bg-amber-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-amber-800 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {actionLoading && (
                  <LoaderCircle size={16} className="animate-spin" />
                )}
                {actionLoading ? "Suspending..." : "Confirm suspension"}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
