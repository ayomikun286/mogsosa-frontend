
import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Search,
  ExternalLink,
  CheckCircle2,
  Circle,
  X,
  ChevronLeft,
  ChevronRight,
  Plus,
  Users,
  LoaderCircle,
} from "lucide-react";

import { useActionFeedback } from "../../components/shared/useActionFeedback.js";

import {
  getAllYearSets,
  createYearSet,
  updateYearSetStatus,
  updateYearSetRegistration,
  updateYearSetLeaders,
} from "../../services/admin/adminYearsetService.js";

import { getAllMembers } from "../../services/admin/adminMemberService.js";

const PAGE_SIZE = 10;

// Status badge
function StatusBadge({ active, activeLabel, inactiveLabel }) {
  return active ? (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-[#edf8f1] px-3 py-1 text-xs font-medium text-emerald-800">
      <CheckCircle2 size={13} />
      {activeLabel}
    </span>
  ) : (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#d6c9b8] bg-[#f8f3eb] px-3 py-1 text-xs font-medium text-[#6f6152]">
      <Circle size={13} />
      {inactiveLabel}
    </span>
  );
}

function getMemberName(member) {
  return [member.firstName, member.lastName].filter(Boolean).join(" ");
}

export default function GraduatingSetsPage() {
  const { showSuccess, showError } = useActionFeedback();

  const [sets, setSets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [searchQuery, setSearchQuery] = useState("");
  const [page, setPage] = useState(1);

  const [managingSet, setManagingSet] = useState(null);
  const [availableLeaders, setAvailableLeaders] = useState([]);
  const [selectedLeaderIds, setSelectedLeaderIds] = useState([]);
  const [loadingLeaders, setLoadingLeaders] = useState(false);

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [newYear, setNewYear] = useState("");
  const [creating, setCreating] = useState(false);

  // Fetch all Year Sets
  const fetchYearSets = useCallback(async () => {
    try {
      setLoading(true);

      const data = await getAllYearSets();
      setSets(data.yearSets || []);
    } catch (error) {
      console.error("Fetch Year Sets error:", error);
      showError("Unable to load Year Sets", error.message);
    } finally {
      setLoading(false);
    }
  }, [showError]);

  useEffect(() => {
    fetchYearSets();
  }, [fetchYearSets]);

  // Search
  const filteredSets = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    if (!query) return sets;

    return sets.filter((item) => {
      return (
        String(item.graduationYear).includes(query) ||
        item.name?.toLowerCase().includes(query)
      );
    });
  }, [sets, searchQuery]);

  // Pagination
  const totalPages = Math.max(
    1,
    Math.ceil(filteredSets.length / PAGE_SIZE)
  );

  const safePage = Math.min(page, totalPages);
  const startIndex = (safePage - 1) * PAGE_SIZE;

  const paginatedSets = filteredSets.slice(
    startIndex,
    startIndex + PAGE_SIZE
  );

  const showingStart = filteredSets.length === 0 ? 0 : startIndex + 1;
  const showingEnd = Math.min(
    startIndex + PAGE_SIZE,
    filteredSets.length
  );

  // Open management modal and fetch eligible members
  const openManageModal = async (item) => {
    setManagingSet({
      ...item,
      formStatus: item.status,
      formRegistrationOpen: item.isRegistrationOpen,
    });

    setSelectedLeaderIds(
      (item.leaders || []).map((leader) =>
        typeof leader === "string" ? leader : leader._id
      )
    );

    setAvailableLeaders([]);
    setLoadingLeaders(true);

    try {
      const data = await getAllMembers({
        status: "active",
        yearSet: item._id,
        page: 1,
        limit: 100,
      });

      const members =
        data.members || data.users || data.data?.members || [];

      setAvailableLeaders(members);
    } catch (error) {
      console.error("Fetch eligible leaders error:", error);

      showError(
        "Unable to load members",
        "We could not load the active members of this Year Set."
      );
    } finally {
      setLoadingLeaders(false);
    }
  };

  // Select or deselect a leader
  const handleLeaderSelection = (memberId) => {
    setSelectedLeaderIds((prev) =>
      prev.includes(memberId)
        ? prev.filter((id) => id !== memberId)
        : [...prev, memberId]
    );
  };

  // Save Year Set settings and leaders
  const handleSaveSet = async (e) => {
    e.preventDefault();

    if (!managingSet) return;

    try {
      setSaving(true);

      const originalStatus = managingSet.status;
      const originalRegistration = managingSet.isRegistrationOpen;

      const newStatus =
        managingSet.formStatus ?? originalStatus;

      const newRegistration =
        managingSet.formRegistrationOpen ?? originalRegistration;

      // Update status only if changed
      if (originalStatus !== newStatus) {
        await updateYearSetStatus(
          managingSet._id,
          newStatus
        );
      }

      // Update registration only if changed
      if (originalRegistration !== newRegistration) {
        await updateYearSetRegistration(
          managingSet._id,
          newRegistration
        );
      }

      // Update leaders
      await updateYearSetLeaders(
        managingSet._id,
        selectedLeaderIds
      );

      showSuccess(
        "Year Set updated",
        `${managingSet.name} settings have been saved successfully.`
      );

      setManagingSet(null);
      await fetchYearSets();
    } catch (error) {
      console.error("Update Year Set error:", error);

      showError("Update failed", error.message);
    } finally {
      setSaving(false);
    }
  };

  // Create Year Set
  const handleCreateYearSet = async (e) => {
    e.preventDefault();

    const year = Number(newYear);

    if (
      !Number.isInteger(year) ||
      year < 1900 ||
      year > new Date().getFullYear()
    ) {
      showError(
        "Invalid year",
        "Please enter a valid graduation year."
      );
      return;
    }

    try {
      setCreating(true);

      await createYearSet({
        graduationYear: year,
        status: "inactive",
        isRegistrationOpen: true,
      });

      showSuccess(
        "Year Set created",
        `Class of ${year} has been created successfully.`
      );

      setIsCreateModalOpen(false);
      setNewYear("");
      setPage(1);

      await fetchYearSets();
    } catch (error) {
      console.error("Create Year Set error:", error);

      showError("Unable to create Year Set", error.message);
    } finally {
      setCreating(false);
    }
  };

  // Update management form values
  const updateManagingSet = (field, value) => {
    setManagingSet((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <header className="flex flex-col gap-4 border-b border-ivory-200 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-heritage-800">
            Members
          </p>

          <h1 className="font-heading text-3xl font-semibold tracking-tight text-heritage-950 sm:text-4xl">
            Graduating sets
          </h1>

          <p className="text-sm text-ink-muted sm:text-base">
            Manage class set activation, member registration and assigned
            Year Set Leaders.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsCreateModalOpen(true)}
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-heritage-950 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-heritage-800"
        >
          <Plus size={17} />
          Create Year Set
        </button>
      </header>

      {/* Search */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative w-full max-w-md">
          <Search
            size={16}
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-muted"
          />

          <input
            type="text"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setPage(1);
            }}
            placeholder="Search by graduating year..."
            className="w-full rounded-xl border border-ivory-300 bg-white py-2.5 pl-10 pr-4 text-sm text-heritage-950 focus:outline-none focus:ring-2 focus:ring-heritage-800/20"
          />
        </div>

        <p className="text-sm text-ink-muted">
          {sets.length} Year Set{sets.length === 1 ? "" : "s"} registered
        </p>
      </div>

      {/* Count */}
      <p className="text-sm text-ink-muted">
        Showing {showingStart}–{showingEnd} of {filteredSets.length}
      </p>

      {/* Table */}
      <div className="overflow-x-auto rounded-2xl border border-ivory-200 bg-white shadow-2xs">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-ivory-200 bg-[#faf7f2] text-xs font-semibold tracking-wider text-heritage-950">
              <th className="whitespace-nowrap px-5 py-3.5">
                Graduating set
              </th>

              <th className="whitespace-nowrap px-5 py-3.5">
                Leaders
              </th>

              <th className="whitespace-nowrap px-5 py-3.5">
                Set status
              </th>

              <th className="whitespace-nowrap px-5 py-3.5">
                Registration
              </th>

              <th className="whitespace-nowrap px-5 py-3.5 text-right">
                Actions
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-ivory-200 text-sm">
            {loading ? (
              <tr>
                <td colSpan={5} className="px-5 py-12 text-center">
                  <LoaderCircle
                    size={22}
                    className="mx-auto animate-spin text-heritage-800"
                  />

                  <p className="mt-2 text-ink-muted">
                    Loading graduating sets...
                  </p>
                </td>
              </tr>
            ) : paginatedSets.length === 0 ? (
              <tr>
                <td
                  colSpan={5}
                  className="px-5 py-12 text-center text-ink-muted"
                >
                  No graduating sets match your search.
                </td>
              </tr>
            ) : (
              paginatedSets.map((item) => (
                <tr
                  key={item._id}
                  className="transition hover:bg-ivory-50/70"
                >
                  <td className="whitespace-nowrap px-5 py-4 font-semibold text-heritage-950">
                    {item.name}
                  </td>

                  <td className="whitespace-nowrap px-5 py-4">
                    <span className="inline-flex items-center gap-1.5 text-ink-muted">
                      <Users size={15} />
                      {item.leaders?.length || 0}{" "}
                      {item.leaders?.length === 1
                        ? "Leader"
                        : "Leaders"}
                    </span>
                  </td>

                  <td className="whitespace-nowrap px-5 py-4">
                    <StatusBadge
                      active={item.status === "active"}
                      activeLabel="Active"
                      inactiveLabel="Inactive"
                    />
                  </td>

                  <td className="whitespace-nowrap px-5 py-4">
                    <StatusBadge
                      active={item.isRegistrationOpen}
                      activeLabel="Open"
                      inactiveLabel="Closed"
                    />
                  </td>

                  <td className="whitespace-nowrap px-5 py-4 text-right">
                    <div className="inline-flex items-center gap-3">
                      <a
                        href={`/class-sets/${item.graduationYear}`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 text-sm font-medium text-heritage-950 hover:underline"
                      >
                        Public page
                        <ExternalLink size={14} />
                      </a>

                      <button
                        type="button"
                        onClick={() => openManageModal(item)}
                        className="rounded-xl border border-ivory-300 bg-[#faf7f2] px-4 py-1.5 text-sm font-medium text-heritage-950 transition hover:bg-ivory-200/70"
                      >
                        Manage
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {!loading && filteredSets.length > 0 && (
        <div className="flex items-center justify-end gap-2 text-sm text-ink-muted">
          <button
            type="button"
            disabled={safePage <= 1}
            onClick={() =>
              setPage((prev) => Math.max(1, prev - 1))
            }
            className="inline-flex items-center gap-1 rounded-lg border border-ivory-300 bg-white px-3 py-1.5 text-heritage-950 disabled:opacity-40"
          >
            <ChevronLeft size={16} />
            Prev
          </button>

          <span className="px-2 font-medium text-heritage-950">
            Page {safePage} of {totalPages}
          </span>

          <button
            type="button"
            disabled={safePage >= totalPages}
            onClick={() =>
              setPage((prev) => Math.min(totalPages, prev + 1))
            }
            className="inline-flex items-center gap-1 rounded-lg border border-ivory-300 bg-white px-3 py-1.5 text-heritage-950 disabled:opacity-40"
          >
            Next
            <ChevronRight size={16} />
          </button>
        </div>
      )}

      {/* Manage Year Set Modal */}
      {managingSet && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/40 p-4">
          <form
            onSubmit={handleSaveSet}
            className="my-6 w-full max-w-lg space-y-5 rounded-2xl bg-white p-6 shadow-xl"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-lg font-semibold text-heritage-950">
                  Manage {managingSet.name}
                </h2>

                <p className="mt-1 text-sm text-ink-muted">
                  Update this set&apos;s status, registration and leaders.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setManagingSet(null)}
                disabled={saving}
                className="rounded-lg p-1 text-ink-muted transition hover:bg-ivory-100 disabled:opacity-50"
              >
                <X size={19} />
              </button>
            </div>

            {/* Set status */}
            <div className="rounded-xl border border-ivory-200 p-4">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold text-heritage-950">
                    Year Set status
                  </p>

                  <p className="mt-1 text-xs text-ink-muted">
                    Activate or deactivate this Year Set.
                  </p>
                </div>

                <select
                  value={
                    managingSet.formStatus ?? managingSet.status
                  }
                  onChange={(e) =>
                    updateManagingSet("formStatus", e.target.value)
                  }
                  disabled={saving}
                  className="rounded-lg border border-ivory-300 bg-white px-3 py-2 text-sm text-heritage-950"
                >
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>
            </div>

            {/* Registration */}
            <div className="rounded-xl border border-ivory-200 p-4">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold text-heritage-950">
                    Member registration
                  </p>

                  <p className="mt-1 text-xs text-ink-muted">
                    Control whether members can register under this set.
                  </p>
                </div>

                <select
                  value={String(
                    managingSet.formRegistrationOpen ??
                      managingSet.isRegistrationOpen
                  )}
                  onChange={(e) =>
                    updateManagingSet(
                      "formRegistrationOpen",
                      e.target.value === "true"
                    )
                  }
                  disabled={saving}
                  className="rounded-lg border border-ivory-300 bg-white px-3 py-2 text-sm text-heritage-950"
                >
                  <option value="true">Open</option>
                  <option value="false">Closed</option>
                </select>
              </div>
            </div>

            {/* Leaders */}
            <div className="space-y-3">
              <div>
                <p className="text-sm font-semibold text-heritage-950">
                  Year Set Leaders
                </p>

                <p className="mt-1 text-xs text-ink-muted">
                  Select active members belonging to this Year Set. You can
                  assign more than one leader.
                </p>
              </div>

              {loadingLeaders ? (
                <div className="flex items-center justify-center gap-2 rounded-xl border border-ivory-200 py-8 text-sm text-ink-muted">
                  <LoaderCircle size={17} className="animate-spin" />
                  Loading eligible members...
                </div>
              ) : availableLeaders.length === 0 ? (
                <div className="rounded-xl border border-ivory-200 bg-ivory-50 px-4 py-6 text-center text-sm text-ink-muted">
                  No eligible active members were found for this Year Set.
                </div>
              ) : (
                <div className="max-h-56 space-y-1 overflow-y-auto rounded-xl border border-ivory-200 p-2">
                  {availableLeaders.map((member) => {
                    const memberId = member._id;
                    const isSelected =
                      selectedLeaderIds.includes(memberId);

                    const name = getMemberName(member);

                    return (
                      <label
                        key={memberId}
                        className="flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 transition hover:bg-ivory-50"
                      >
                        <input
                          type="checkbox"
                          checked={isSelected}
                          disabled={saving}
                          onChange={() =>
                            handleLeaderSelection(memberId)
                          }
                          className="h-4 w-4 accent-[#5b1111]"
                        />

                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium text-heritage-950">
                            {name || "Unnamed member"}
                          </p>

                          <p className="truncate text-xs text-ink-muted">
                            {member.alumniId || member.email}
                          </p>
                        </div>

                        {isSelected && (
                          <CheckCircle2
                            size={16}
                            className="shrink-0 text-emerald-700"
                          />
                        )}
                      </label>
                    );
                  })}
                </div>
              )}

              <p className="text-xs text-ink-muted">
                {selectedLeaderIds.length} leader
                {selectedLeaderIds.length === 1 ? "" : "s"} selected
              </p>
            </div>

            {/* Actions */}
            <div className="flex justify-end gap-2 border-t border-ivory-200 pt-4">
              <button
                type="button"
                onClick={() => setManagingSet(null)}
                disabled={saving}
                className="rounded-xl border border-ivory-300 px-4 py-2 text-sm font-medium text-heritage-950 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={saving || loadingLeaders}
                className="inline-flex items-center gap-2 rounded-xl bg-heritage-950 px-4 py-2 text-sm font-semibold text-white transition hover:bg-heritage-800 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving && (
                  <LoaderCircle size={16} className="animate-spin" />
                )}

                {saving ? "Saving..." : "Save changes"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Create Year Set Modal */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <form
            onSubmit={handleCreateYearSet}
            className="w-full max-w-md space-y-5 rounded-2xl bg-white p-6 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-heritage-950">
                Create Year Set
              </h2>

              <button
                type="button"
                onClick={() => {
                  setIsCreateModalOpen(false);
                  setNewYear("");
                }}
                disabled={creating}
                className="rounded-lg p-1 text-ink-muted transition hover:bg-ivory-100 disabled:opacity-50"
              >
                <X size={19} />
              </button>
            </div>

            <p className="text-sm text-ink-muted">
              Create a new graduating set. It will be inactive by default,
              with registration open.
            </p>

            <label className="block space-y-1.5">
              <span className="text-sm font-medium text-heritage-950">
                Graduation year
              </span>

              <input
                type="number"
                min="1900"
                max={new Date().getFullYear()}
                value={newYear}
                onChange={(e) => setNewYear(e.target.value)}
                placeholder="e.g. 2027"
                required
                className="w-full rounded-xl border border-ivory-300 px-3.5 py-2.5 text-sm text-heritage-950 focus:outline-none focus:ring-2 focus:ring-heritage-800/20"
              />
            </label>

            <div className="flex justify-end gap-2 border-t border-ivory-200 pt-4">
              <button
                type="button"
                onClick={() => {
                  setIsCreateModalOpen(false);
                  setNewYear("");
                }}
                disabled={creating}
                className="rounded-xl border border-ivory-300 px-4 py-2 text-sm font-medium text-heritage-950 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={creating || !newYear}
                className="inline-flex items-center gap-2 rounded-xl bg-heritage-950 px-4 py-2 text-sm font-semibold text-white transition hover:bg-heritage-800 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {creating && (
                  <LoaderCircle size={16} className="animate-spin" />
                )}

                {creating ? "Creating..." : "Create Year Set"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
