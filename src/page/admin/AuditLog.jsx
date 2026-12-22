
import React, { useEffect, useState } from "react";
import {
  AlertCircle,
  Search,
  ChevronDown,
  Download,
  Circle,
  ChevronLeft,
  ChevronRight,
  LoaderCircle,
} from "lucide-react";

import { getAuditLogs } from "../../services/admin/auditLogService.js";

const AREA_OPTIONS = [
  { value: "all", label: "All" },
  { value: "verification", label: "Verification" },
  { value: "content", label: "Content" },
  { value: "roles", label: "Roles and access" },
  { value: "members", label: "Members" },
  { value: "settings", label: "Settings" },
];

const getArea = (log) => {
  const value = `${log.action} ${log.resource}`.toLowerCase();

  if (/approval|verification|applicant/.test(value)) return "Verification";
  if (/announcement|socialmedialink|content/.test(value)) return "Content";
  if (/role|permission|access/.test(value)) return "Roles and access";
  if (/setting|config/.test(value)) return "Settings";
  if (/member|user|profile|auth/.test(value)) return "Members";

  return "Other";
};

const formatAction = (action = "") =>
  action
    .replace(/\./g, " ")
    .replace(/_/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());

const formatDate = (date) =>
  new Date(date).toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

const getRecord = (log) =>
  log.details?.after?.name ||
  log.details?.before?.name ||
  log.details?.name ||
  (log.targetUser
    ? `${log.targetUser.firstName} ${log.targetUser.lastName}`
    : `${log.resource} (${log.resourceId || "N/A"})`);

function AuditLog() {
  const [entries, setEntries] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [areaFilter, setAreaFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    const fetchLogs = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await getAuditLogs({
          search: searchQuery,
          area: areaFilter,
          page,
          limit: 20,
          signal: controller.signal,
        });

        setEntries(response.logs || []);
        setTotalCount(response.total || 0);
        setTotalPages(response.totalPages || 1);
      } catch (err) {
        if (err.name !== "AbortError") {
          setError(err.message || "Unable to load audit logs.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchLogs();

    return () => controller.abort();
  }, [searchQuery, areaFilter, page]);

  const handleSearch = (value) => {
    setSearchQuery(value);
    setPage(1);
  };

  const handleAreaChange = (value) => {
    setAreaFilter(value);
    setPage(1);
  };

  const handleExport = () => {
    if (!entries.length) return;

    const headers = ["When", "Who", "Action", "Record", "Area"];

    const rows = entries.map((log) => [
      formatDate(log.createdAt),
      log.actor
        ? `${log.actor.firstName} ${log.actor.lastName}`
        : "System",
      formatAction(log.action),
      getRecord(log),
      getArea(log),
    ]);

    const csv = [headers, ...rows]
      .map((row) =>
        row.map((value) =>
          `"${String(value ?? "").replace(/"/g, '""')}"`
        ).join(",")
      )
      .join("\n");

    const blob = new Blob([csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `mogsosa-audit-log-page-${page}.csv`;
    link.click();

    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <header className="space-y-2 pb-6 border-b border-ivory-200">
        <p className="text-xs font-semibold tracking-[0.14em] uppercase text-heritage-800">
          Governance
        </p>

        <h1 className="font-heading text-3xl sm:text-4xl font-semibold tracking-tight text-heritage-950">
          Audit log
        </h1>

        <p className="text-sm sm:text-base text-ink-muted">
          A permanent record of sensitive actions taken in the administration area.
        </p>
      </header>

      <section className="flex items-start gap-3 rounded-2xl border border-ivory-200/90 bg-white px-5 py-4 shadow-2xs">
        <AlertCircle
          size={18}
          strokeWidth={1.8}
          className="mt-0.5 shrink-0 text-heritage-800"
        />

        <div className="space-y-1 text-sm">
          <h2 className="font-semibold text-heritage-950">
            A permanent record
          </h2>
          <p className="text-ink-muted leading-relaxed">
            Entries cannot be edited or deleted, even by administrators.
          </p>
        </div>
      </section>

      <section aria-label="Filter audit log" className="space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div className="flex flex-col sm:flex-row sm:items-end gap-3 flex-1">
            <div className="relative flex-1 max-w-md">
              <Search
                size={18}
                strokeWidth={1.8}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-muted"
              />

              <input
                type="search"
                value={searchQuery}
                onChange={(e) => handleSearch(e.target.value)}
                placeholder="Search the log"
                aria-label="Search the log"
                className="w-full rounded-xl border border-ivory-200 bg-white py-2.5 pl-10 pr-4 text-sm text-heritage-950 placeholder:text-ink-muted/80 shadow-2xs focus:border-heritage-800/50 focus:outline-none focus:ring-2 focus:ring-heritage-800/10"
              />
            </div>

            <div className="space-y-1.5 w-full sm:w-48">
              <label
                htmlFor="audit-area-filter"
                className="block text-xs font-medium text-ink-muted"
              >
                Area
              </label>

              <div className="relative">
                <select
                  id="audit-area-filter"
                  value={areaFilter}
                  onChange={(e) => handleAreaChange(e.target.value)}
                  className="w-full appearance-none rounded-xl border border-ivory-200 bg-white py-2.5 pl-3.5 pr-9 text-sm text-heritage-950 shadow-2xs focus:border-heritage-800/50 focus:outline-none focus:ring-2 focus:ring-heritage-800/10"
                >
                  {AREA_OPTIONS.map((opt) => (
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

          <button
            type="button"
            onClick={handleExport}
            disabled={!entries.length}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-ivory-200 bg-white px-4 py-2.5 text-sm font-medium text-heritage-950 shadow-2xs transition-colors hover:bg-ivory-50 disabled:opacity-50"
          >
            <Download size={16} strokeWidth={1.8} />
            Export
          </button>
        </div>

        <p className="text-xs text-ink-muted">
          {loading
            ? "Loading records..."
            : entries.length === 0
              ? "No results"
              : `Showing ${(page - 1) * 20 + 1}–${(page - 1) * 20 + entries.length} of ${totalCount}`}
        </p>
      </section>

      <section className="overflow-x-auto rounded-2xl border border-ivory-200/90 bg-white shadow-2xs">
        <table className="min-w-full divide-y divide-ivory-200/80 text-left text-sm">
          <thead className="bg-ivory-50/60 text-xs font-semibold text-heritage-950">
            <tr>
              <th className="px-5 py-3.5 whitespace-nowrap">When</th>
              <th className="px-5 py-3.5 whitespace-nowrap">Who</th>
              <th className="px-5 py-3.5 whitespace-nowrap">Action</th>
              <th className="px-5 py-3.5 whitespace-nowrap">Record</th>
              <th className="px-5 py-3.5 whitespace-nowrap">Area</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-ivory-200/80">
            {loading ? (
              <tr>
                <td colSpan={5} className="px-5 py-12 text-center text-ink-muted">
                  <LoaderCircle className="inline animate-spin mr-2" size={18} />
                  Loading audit records...
                </td>
              </tr>
            ) : error ? (
              <tr>
                <td colSpan={5} className="px-5 py-12 text-center text-red-600">
                  {error}
                </td>
              </tr>
            ) : entries.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-5 py-12 text-center text-ink-muted">
                  No audit log entries match your filters.
                </td>
              </tr>
            ) : (
              entries.map((entry) => (
                <tr key={entry._id} className="hover:bg-[#fffdfb]">
                  <td className="px-5 py-4 text-xs sm:text-sm text-ink-muted whitespace-nowrap">
                    {formatDate(entry.createdAt)}
                  </td>

                  <td className="px-5 py-4 text-heritage-950 whitespace-nowrap">
                    {entry.actor
                      ? `${entry.actor.firstName} ${entry.actor.lastName}`
                      : "System"}
                  </td>

                  <td className="px-5 py-4 font-semibold text-heritage-950 whitespace-nowrap">
                    {formatAction(entry.action)}
                  </td>

                  <td className="px-5 py-4 text-ink-muted whitespace-nowrap">
                    {getRecord(entry)}
                  </td>

                  <td className="px-5 py-4 whitespace-nowrap">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-ivory-200 bg-ivory-50/70 px-3 py-1 text-xs font-medium text-ink-muted">
                      <Circle size={12} strokeWidth={1.8} />
                      {getArea(entry)}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </section>

      {!loading && !error && totalPages > 1 && (
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm text-ink-muted">
            Page {page} of {totalPages}
          </p>

          <div className="flex gap-2">
            <button
              type="button"
              disabled={page === 1}
              onClick={() => setPage((prev) => prev - 1)}
              className="rounded-xl border border-ivory-200 bg-white p-2.5 text-heritage-950 disabled:opacity-40"
              aria-label="Previous page"
            >
              <ChevronLeft size={18} />
            </button>

            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((prev) => prev + 1)}
              className="rounded-xl border border-ivory-200 bg-white p-2.5 text-heritage-950 disabled:opacity-40"
              aria-label="Next page"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default AuditLog;
