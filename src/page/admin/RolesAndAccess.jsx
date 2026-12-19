
import React, { useEffect, useMemo, useState } from "react";
import {
  Search,
  ChevronDown,
  Plus,
  X,
  Trash2,
  LoaderCircle,
} from "lucide-react";

import ResponsibilityMatrixSection from "../../sections/admin/ResponsibilityMatrixSection";

import {
  searchRoleMembers,
  assignMemberRole,
  revokeMemberRole,
} from "../../services/admin/adminRoleService.js";

const RESPONSIBILITY_OPTIONS = [
  { value: "all", label: "All" },
  { value: "admin", label: "Platform administrator" },
  { value: "executive", label: "Executive officer" },
  { value: "pro", label: "PRO" },
];

const ASSIGNABLE_ROLES = RESPONSIBILITY_OPTIONS.filter(
  (option) => option.value !== "all"
);

const ROLE_LABELS = {
  admin: "Platform administrator",
  executive: "Executive officer",
  pro: "PRO",
};

function RolesAndAccess({ viewerName = "Administrator" }) {
  const [members, setMembers] = useState([]);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: 20,
    totalPages: 0,
  });

  const [searchQuery, setSearchQuery] = useState("");
  const [responsibilityFilter, setResponsibilityFilter] = useState("all");

  const [modalOpen, setModalOpen] = useState(false);
  const [memberSearch, setMemberSearch] = useState("");
  const [memberResults, setMemberResults] = useState([]);
  const [selectedMember, setSelectedMember] = useState(null);
  const [newResponsibility, setNewResponsibility] = useState("executive");

  const [loading, setLoading] = useState(false);
  const [searchingMembers, setSearchingMembers] = useState(false);
  const [saving, setSaving] = useState(false);
  const [revokingRole, setRevokingRole] = useState(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Fetch current role assignments
  const fetchMembers = async (page = 1) => {
    try {
      setLoading(true);
      setError("");

      const result = await searchRoleMembers({
        search: searchQuery,
        page,
        limit: pagination.limit,
      });

      setMembers(result.members || []);
      setPagination(result.pagination);
    } catch (err) {
      setError(err.message || "Unable to load role assignments.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMembers(1);
  }, [searchQuery]);

  // Search members inside assignment modal
  useEffect(() => {
    if (!modalOpen) return;

    const searchMembers = async () => {
      try {
        setSearchingMembers(true);

        const result = await searchRoleMembers({
          search: memberSearch,
          page: 1,
          limit: 10,
        });

        setMemberResults(result.members || []);
      } catch (err) {
        setError(err.message || "Unable to search members.");
      } finally {
        setSearchingMembers(false);
      }
    };

    const timeout = setTimeout(searchMembers, 300);

    return () => clearTimeout(timeout);
  }, [memberSearch, modalOpen]);

  // Convert members into individual role assignment rows
  const assignments = useMemo(() => {
    return members.flatMap((member) =>
      (member.roles || [])
        .filter((role) => ASSIGNABLE_ROLES.some((item) => item.value === role))
        .map((role) => ({
          id: `${member._id}-${role}`,
          userId: member._id,
          member: `${member.firstName || ""} ${member.lastName || ""}`.trim(),
          email: member.email,
          responsibility: ROLE_LABELS[role] || role,
          responsibilityKey: role,
          roles: member.roles,
        }))
    );
  }, [members]);

  const filteredAssignments = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return assignments.filter((row) => {
      const matchesSearch =
        !query ||
        row.member.toLowerCase().includes(query) ||
        row.email.toLowerCase().includes(query) ||
        row.responsibility.toLowerCase().includes(query);

      const matchesRole =
        responsibilityFilter === "all" ||
        row.responsibilityKey === responsibilityFilter;

      return matchesSearch && matchesRole;
    });
  }, [assignments, searchQuery, responsibilityFilter]);

  const handleAssignSubmit = async (e) => {
    e.preventDefault();

    if (!selectedMember) {
      setError("Please select a member.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      await assignMemberRole(selectedMember._id, newResponsibility);

      setSuccess(
        `${ROLE_LABELS[newResponsibility]} assigned to ${selectedMember.firstName} ${selectedMember.lastName}.`
      );

      setModalOpen(false);
      setSelectedMember(null);
      setMemberSearch("");
      setNewResponsibility("executive");

      await fetchMembers(1);
    } catch (err) {
      setError(err.message || "Unable to assign role.");
    } finally {
      setSaving(false);
    }
  };

  const handleRevoke = async (userId, role, memberName) => {
    const confirmed = window.confirm(
      `Are you sure you want to revoke ${ROLE_LABELS[role]} from ${memberName}?`
    );

    if (!confirmed) return;

    try {
      setRevokingRole(`${userId}-${role}`);
      setError("");
      setSuccess("");

      await revokeMemberRole(userId, role);

      setSuccess(`${ROLE_LABELS[role]} revoked from ${memberName}.`);

      await fetchMembers(pagination.page);
    } catch (err) {
      setError(err.message || "Unable to revoke role.");
    } finally {
      setRevokingRole(null);
    }
  };

  const openModal = () => {
    setError("");
    setSuccess("");
    setSelectedMember(null);
    setMemberSearch("");
    setModalOpen(true);
  };

  const closeModal = () => {
    if (saving) return;

    setModalOpen(false);
    setSelectedMember(null);
    setMemberSearch("");
  };

  return (
    <div className="space-y-10">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-ivory-200 pb-4">
        <span className="font-heading text-xl font-semibold text-heritage-950">
          Administration
        </span>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 rounded-full border border-ivory-200 bg-white pl-1.5 pr-3 py-1 text-xs font-medium text-heritage-950 shadow-2xs">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-rose-100 text-[11px] font-semibold text-rose-900">
              {viewerName
                .split(" ")
                .map((name) => name[0])
                .join("")
                .slice(0, 2)
                .toUpperCase()}
            </span>
            <span className="max-w-40 truncate">{viewerName}</span>
            <ChevronDown size={14} className="text-ink-muted" />
          </div>
        </div>
      </div>

      {/* Page Header */}
      <header className="space-y-2 pb-6 border-b border-ivory-200">
        <p className="text-xs font-semibold tracking-[0.14em] uppercase text-heritage-800">
          Governance
        </p>

        <h1 className="font-heading text-3xl sm:text-4xl font-semibold tracking-tight text-heritage-950">
          Roles and access
        </h1>

        <p className="text-sm sm:text-base text-ink-muted">
          Assign platform roles to members. Members can hold multiple roles.
        </p>
      </header>

      {/* Feedback */}
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {success && (
        <div className="rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
          {success}
        </div>
      )}

      {/* Controls Row */}
      <section className="space-y-3">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
          <div className="flex flex-col sm:flex-row sm:items-end gap-3 flex-1">
            {/* Search */}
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
                placeholder="Search members or email"
                aria-label="Search members"
                className="w-full rounded-xl border border-ivory-200 bg-white py-2.5 pl-10 pr-4 text-sm text-heritage-950 placeholder:text-ink-muted/80 shadow-2xs focus:border-heritage-800/50 focus:outline-none focus:ring-2 focus:ring-heritage-800/10"
              />
            </div>

            {/* Responsibility Filter */}
            <div className="space-y-1.5 w-full sm:w-52">
              <label
                htmlFor="responsibility-filter"
                className="block text-xs font-medium text-ink-muted"
              >
                Responsibility
              </label>

              <div className="relative">
                <select
                  id="responsibility-filter"
                  value={responsibilityFilter}
                  onChange={(e) => setResponsibilityFilter(e.target.value)}
                  className="w-full appearance-none rounded-xl border border-ivory-200 bg-white py-2.5 pl-3.5 pr-9 text-sm text-heritage-950 shadow-2xs focus:border-heritage-800/50 focus:outline-none focus:ring-2 focus:ring-heritage-800/10"
                >
                  {RESPONSIBILITY_OPTIONS.map((opt) => (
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

          {/* Primary CTA */}
          <button
            type="button"
            onClick={openModal}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-heritage-900 px-4 py-2.5 text-sm font-semibold text-white shadow-2xs transition-colors hover:bg-heritage-800"
          >
            <Plus size={16} strokeWidth={2.2} />
            Assign role
          </button>
        </div>

        <p className="text-xs text-ink-muted">
          Showing {filteredAssignments.length} role assignments from{" "}
          {pagination.total} matching members
        </p>
      </section>

      {/* Assignments Table */}
      <section className="overflow-x-auto rounded-2xl border border-ivory-200/90 bg-white shadow-2xs">
        <table className="min-w-full divide-y divide-ivory-200/80 text-left text-sm">
          <thead className="bg-ivory-50/60 text-xs font-semibold text-heritage-950">
            <tr>
              <th scope="col" className="px-5 py-3.5">Member</th>
              <th scope="col" className="px-5 py-3.5">Email</th>
              <th scope="col" className="px-5 py-3.5">Responsibility</th>
              <th scope="col" className="px-5 py-3.5">Other roles</th>
              <th scope="col" className="px-5 py-3.5 text-right">Actions</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-ivory-200/80">
            {loading ? (
              <tr>
                <td colSpan={5} className="px-5 py-10 text-center text-ink-muted">
                  <LoaderCircle className="inline animate-spin mr-2" size={18} />
                  Loading role assignments...
                </td>
              </tr>
            ) : filteredAssignments.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-5 py-10 text-center text-sm text-ink-muted">
                  No matching role assignments found.
                </td>
              </tr>
            ) : (
              filteredAssignments.map((row) => (
                <tr key={row.id} className="hover:bg-[#fffdfb]">
                  <td className="px-5 py-4 font-semibold text-heritage-950 whitespace-nowrap">
                    {row.member}
                  </td>

                  <td className="px-5 py-4 text-ink-muted whitespace-nowrap">
                    {row.email}
                  </td>

                  <td className="px-5 py-4 text-heritage-950 whitespace-nowrap">
                    {row.responsibility}
                  </td>

                  <td className="px-5 py-4 text-ink-muted">
                    {row.roles
                      .filter((role) => role !== row.responsibilityKey)
                      .map((role) => ROLE_LABELS[role] || role)
                      .join(", ") || "Member"}
                  </td>

                  <td className="px-5 py-4 text-right whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() =>
                        handleRevoke(row.userId, row.responsibilityKey, row.member)
                      }
                      disabled={revokingRole === `${row.userId}-${row.responsibilityKey}`}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-ivory-200 px-2.5 py-1.5 text-xs font-medium text-ink-muted transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-700 disabled:opacity-50"
                    >
                      {revokingRole === `${row.userId}-${row.responsibilityKey}` ? (
                        <LoaderCircle size={14} className="animate-spin" />
                      ) : (
                        <Trash2 size={14} />
                      )}
                      Revoke
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </section>

      {/* Pagination */}
      {pagination.totalPages > 1 && (
        <div className="flex items-center justify-between gap-3">
          <p className="text-xs text-ink-muted">
            Page {pagination.page} of {pagination.totalPages}
          </p>

          <div className="flex gap-2">
            <button
              type="button"
              disabled={pagination.page <= 1 || loading}
              onClick={() => fetchMembers(pagination.page - 1)}
              className="rounded-lg border border-ivory-200 px-3 py-2 text-xs font-medium text-heritage-950 disabled:opacity-40"
            >
              Previous
            </button>

            <button
              type="button"
              disabled={pagination.page >= pagination.totalPages || loading}
              onClick={() => fetchMembers(pagination.page + 1)}
              className="rounded-lg border border-ivory-200 px-3 py-2 text-xs font-medium text-heritage-950 disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      )}

      {/* Assign Role Modal */}
      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="assign-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
        >
          <div className="w-full max-w-md rounded-2xl border border-ivory-200 bg-white p-6 shadow-lg space-y-5">
            <div className="flex items-center justify-between">
              <h2
                id="assign-modal-title"
                className="font-heading text-xl font-semibold text-heritage-950"
              >
                Assign role
              </h2>

              <button
                type="button"
                onClick={closeModal}
                aria-label="Close modal"
                className="rounded-lg p-1 text-ink-muted hover:bg-ivory-100 hover:text-heritage-950"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleAssignSubmit} className="space-y-4">
              {/* Member Search */}
              <div className="space-y-1.5">
                <label
                  htmlFor="member-search"
                  className="block text-xs font-medium text-ink-muted"
                >
                  Search member by name or email
                </label>

                <input
                  id="member-search"
                  type="search"
                  value={memberSearch}
                  onChange={(e) => {
                    setMemberSearch(e.target.value);
                    setSelectedMember(null);
                  }}
                  placeholder="Enter member name or email"
                  className="w-full rounded-xl border border-ivory-200 px-3.5 py-2.5 text-sm text-heritage-950 focus:border-heritage-800/50 focus:outline-none"
                />

                {!selectedMember && memberSearch.trim() && (
                  <div className="max-h-48 overflow-y-auto rounded-xl border border-ivory-200">
                    {searchingMembers ? (
                      <p className="p-3 text-xs text-ink-muted">
                        Searching members...
                      </p>
                    ) : memberResults.length === 0 ? (
                      <p className="p-3 text-xs text-ink-muted">
                        No active members found.
                      </p>
                    ) : (
                      memberResults.map((member) => (
                        <button
                          type="button"
                          key={member._id}
                          onClick={() => {
                            setSelectedMember(member);
                            setMemberSearch(
                              `${member.firstName} ${member.lastName}`
                            );
                          }}
                          className="block w-full border-b border-ivory-100 px-3.5 py-3 text-left last:border-0 hover:bg-ivory-50"
                        >
                          <span className="block text-sm font-medium text-heritage-950">
                            {member.firstName} {member.lastName}
                          </span>
                          <span className="block text-xs text-ink-muted">
                            {member.email}
                          </span>
                        </button>
                      ))
                    )}
                  </div>
                )}

                {selectedMember && (
                  <div className="rounded-xl border border-heritage-200 bg-ivory-50 p-3">
                    <p className="text-sm font-semibold text-heritage-950">
                      {selectedMember.firstName} {selectedMember.lastName}
                    </p>
                    <p className="text-xs text-ink-muted">
                      {selectedMember.email}
                    </p>
                    <p className="mt-2 text-xs text-ink-muted">
                      Current roles: {selectedMember.roles?.join(", ") || "member"}
                    </p>
                  </div>
                )}
              </div>

              {/* Role */}
              <div className="space-y-1.5">
                <label
                  htmlFor="responsibility-select"
                  className="block text-xs font-medium text-ink-muted"
                >
                  Responsibility
                </label>

                <select
                  id="responsibility-select"
                  value={newResponsibility}
                  onChange={(e) => setNewResponsibility(e.target.value)}
                  className="w-full rounded-xl border border-ivory-200 bg-white px-3.5 py-2.5 text-sm text-heritage-950 focus:border-heritage-800/50 focus:outline-none"
                >
                  {ASSIGNABLE_ROLES.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>

                {selectedMember?.roles?.includes(newResponsibility) && (
                  <p className="text-xs text-amber-700">
                    This member already has this role.
                  </p>
                )}
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={saving}
                  className="rounded-xl border border-ivory-200 px-4 py-2 text-sm font-medium text-ink-muted hover:text-heritage-950"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={
                    saving ||
                    !selectedMember ||
                    selectedMember.roles?.includes(newResponsibility)
                  }
                  className="inline-flex items-center gap-2 rounded-xl bg-heritage-900 px-4 py-2 text-sm font-semibold text-white hover:bg-heritage-800 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {saving && <LoaderCircle size={15} className="animate-spin" />}
                  {saving ? "Assigning..." : "Save assignment"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ResponsibilityMatrixSection />
    </div>
  );
}

export default RolesAndAccess;
