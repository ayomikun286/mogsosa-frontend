import React, { useMemo, useState } from "react";
import { AlertCircle, Search, SearchX, ChevronDown } from "lucide-react";

const STATUS_OPTIONS = [
  { value: "all", label: "All" },
  { value: "pending", label: "Pending approval" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Returned / Rejected" },
];

const CATEGORY_OPTIONS = [
  { value: "all", label: "All" },
  { value: "national-executive", label: "National Executive Announcement" },
  { value: "executive-only", label: "Executive-only item" },
  { value: "sensitive", label: "Sensitive notice" },
];

function AwaitingExecutiveApproval({ items = [], loading = false, error = "" }) {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");

  const hasActiveFilters =
    searchQuery.trim() !== "" ||
    statusFilter !== "all" ||
    categoryFilter !== "all";

  const filteredItems = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return items.filter((item) => {
      const matchesSearch =
        !query ||
        item.title?.toLowerCase().includes(query) ||
        item.author?.toLowerCase().includes(query) ||
        item.summary?.toLowerCase().includes(query);

      const matchesStatus =
        statusFilter === "all" || item.status === statusFilter;

      const matchesCategory =
        categoryFilter === "all" || item.category === categoryFilter;

      return matchesSearch && matchesStatus && matchesCategory;
    });
  }, [items, searchQuery, statusFilter, categoryFilter]);

  const clearFilters = () => {
    setSearchQuery("");
    setStatusFilter("all");
    setCategoryFilter("all");
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <header className="space-y-2 pb-6 border-b border-ivory-200">
        <p className="text-xs font-semibold tracking-[0.14em] uppercase text-heritage-800">
          Content
        </p>

        <h1 className="font-heading text-3xl sm:text-4xl font-semibold tracking-tight text-heritage-950">
          Awaiting executive approval
        </h1>

        <p className="text-sm sm:text-base text-ink-muted">
          Sensitive notices that need an executive officer's approval before
          publication.
        </p>
      </header>

      {/* Sensitive Notices Callout */}
      <section
        aria-labelledby="sensitive-notices-heading"
        className="flex items-start gap-3 rounded-2xl border border-ivory-200/90 bg-white px-5 py-4 shadow-2xs"
      >
        <AlertCircle
          size={18}
          strokeWidth={1.8}
          className="mt-0.5 shrink-0 text-heritage-800"
        />
        <div className="space-y-1 text-sm">
          <h2
            id="sensitive-notices-heading"
            className="font-semibold text-heritage-950"
          >
            Sensitive notices
          </h2>
          <p className="text-ink-muted leading-relaxed">
            National Executive Announcements, executive-only items and anything
            marked sensitive must be approved by an executive officer before the
            PRO can publish them. You cannot approve a notice you wrote
            yourself. Your name and the time are recorded.
          </p>
        </div>
      </section>

      {/* Error Message */}
      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      {/* Search & Filter Controls */}
      <section
        aria-label="Filter notices"
        className="space-y-3"
      >
        <div className="flex flex-col sm:flex-row sm:items-end gap-3">
          {/* Search Input */}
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
              placeholder="Search items"
              aria-label="Search items"
              className="w-full rounded-xl border border-ivory-200 bg-white py-2.5 pl-10 pr-4 text-sm text-heritage-950 placeholder:text-ink-muted/80 shadow-2xs focus:border-heritage-800/50 focus:outline-none focus:ring-2 focus:ring-heritage-800/10"
            />
          </div>

          {/* Status Select */}
          <div className="space-y-1.5 w-full sm:w-48">
            <label
              htmlFor="approval-status-filter"
              className="block text-xs font-medium text-ink-muted"
            >
              Status
            </label>
            <div className="relative">
              <select
                id="approval-status-filter"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full appearance-none rounded-xl border border-ivory-200 bg-white py-2.5 pl-3.5 pr-9 text-sm text-heritage-950 shadow-2xs focus:border-heritage-800/50 focus:outline-none focus:ring-2 focus:ring-heritage-800/10"
              >
                {STATUS_OPTIONS.map((opt) => (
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

          {/* Category Select */}
          <div className="space-y-1.5 w-full sm:w-48">
            <label
              htmlFor="approval-category-filter"
              className="block text-xs font-medium text-ink-muted"
            >
              Category
            </label>
            <div className="relative">
              <select
                id="approval-category-filter"
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="w-full appearance-none rounded-xl border border-ivory-200 bg-white py-2.5 pl-3.5 pr-9 text-sm text-heritage-950 shadow-2xs focus:border-heritage-800/50 focus:outline-none focus:ring-2 focus:ring-heritage-800/10"
              >
                {CATEGORY_OPTIONS.map((opt) => (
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

        {/* Results Count */}
        <p className="text-xs text-ink-muted">
          {loading
            ? "Loading items..."
            : filteredItems.length === 0
              ? "No results"
              : `${filteredItems.length} ${
                  filteredItems.length === 1 ? "result" : "results"
                }`}
        </p>
      </section>

      {/* Content List or Empty State */}
      {loading ? (
        <div className="rounded-2xl border border-ivory-200/90 bg-white p-12 text-center text-sm text-ink-muted shadow-2xs">
          Loading notices awaiting approval...
        </div>
      ) : filteredItems.length === 0 ? (
        <section className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-ivory-200 bg-white px-6 py-16 text-center shadow-2xs">
          <SearchX
            size={28}
            strokeWidth={1.6}
            className="mb-3 text-ink-muted"
          />
          <h2 className="text-sm font-semibold text-heritage-950">
            Nothing here yet.
          </h2>
          <p className="mt-1 text-xs sm:text-sm text-ink-muted">
            Try a different search or clear the filters.
          </p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="mt-4 text-xs font-semibold text-heritage-800 hover:underline underline-offset-4"
            >
              Clear filters
            </button>
          )}
        </section>
      ) : (
        <section className="divide-y divide-ivory-200/80 rounded-2xl border border-ivory-200/90 bg-white shadow-2xs">
          {filteredItems.map((item) => (
            <article
              key={item.id}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5"
            >
              <div className="space-y-1 min-w-0">
                <h3 className="text-sm font-semibold text-heritage-950 truncate">
                  {item.title}
                </h3>
                {item.summary && (
                  <p className="text-xs text-ink-muted line-clamp-2">
                    {item.summary}
                  </p>
                )}
                <p className="text-xs text-ink-muted/85">
                  {item.author} · {item.submittedAt}
                </p>
              </div>
              <span className="shrink-0 inline-flex items-center rounded-full border border-ivory-200 px-3 py-1 text-xs font-medium text-heritage-800">
                {item.status}
              </span>
            </article>
          ))}
        </section>
      )}
    </div>
  );
}

export default AwaitingExecutiveApproval;