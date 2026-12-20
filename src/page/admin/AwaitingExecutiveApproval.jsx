
import React, { useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  Search,
  SearchX,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  Eye,
  EyeOff,
  CheckCircle,
  RotateCcw,
  XCircle,
  LoaderCircle,
} from "lucide-react";

import {
  getExecutivePendingAnnouncements,
  approveAnnouncementByExecutive,
  requestExecutiveAnnouncementChanges,
  rejectAnnouncementByExecutive,
} from "../../services/Announcement/announcementService.js";

const CATEGORY_OPTIONS = [
  { value: "all", label: "All categories" },
  { value: "general_news", label: "General news" },
  { value: "class_set_updates", label: "Class Set updates" },
  { value: "meetings_events", label: "Meetings and events" },
  { value: "welfare_information", label: "Welfare information" },
  { value: "school_development", label: "School development" },
  { value: "heritage_history", label: "Heritage and history" },
];

const LIMIT = 8;

const formatDate = (date) => {
  if (!date) return "Date unavailable";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Date unavailable";
  }

  return parsedDate.toLocaleString("en-NG", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
};

const getAuthorName = (author) => {
  if (!author) return "Unknown author";

  if (typeof author === "string") return author;

  return [author.firstName, author.lastName]
    .filter(Boolean)
    .join(" ") || "Unknown author";
};

function AwaitingExecutiveApproval() {
  const [items, setItems] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [totalAnnouncements, setTotalAnnouncements] = useState(0);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryKey, setRetryKey] = useState(0);

  // Review interface state
  const [selectedAnnouncement, setSelectedAnnouncement] = useState(null);
  const [reviewNote, setReviewNote] = useState("");
  const [reviewAction, setReviewAction] = useState("");
  const [actionLoading, setActionLoading] = useState(false);
  const [actionError, setActionError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  // Fetch Executive pending announcements
  useEffect(() => {
    let isMounted = true;

    const fetchAnnouncements = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await getExecutivePendingAnnouncements({
          category: categoryFilter,
          page,
          limit: LIMIT,
        });

        if (!isMounted) return;

        const announcements = response.announcements || [];

        setItems(announcements);
        setTotalAnnouncements(response.totalAnnouncements || 0);
        setTotalPages(response.totalPages || 0);

        // If the current page becomes empty after an action,
        // return to the previous page.
        if (
          announcements.length === 0 &&
          page > 1 &&
          (response.totalPages || 0) < page
        ) {
          setPage((previous) => Math.max(1, previous - 1));
        }
      } catch (err) {
        if (!isMounted) return;

        setError(
          err.message || "Unable to load announcements awaiting approval."
        );

        setItems([]);
        setTotalAnnouncements(0);
        setTotalPages(0);
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchAnnouncements();

    return () => {
      isMounted = false;
    };
  }, [categoryFilter, page, retryKey]);

  // Search within the currently loaded page
  const filteredItems = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    if (!query) return items;

    return items.filter((item) => {
      const authorName = getAuthorName(item.author);

      return (
        item.title?.toLowerCase().includes(query) ||
        authorName.toLowerCase().includes(query) ||
        item.summary?.toLowerCase().includes(query) ||
        item.content?.toLowerCase().includes(query)
      );
    });
  }, [items, searchQuery]);

  const hasActiveFilters =
    searchQuery.trim() !== "" || categoryFilter !== "all";

  const clearFilters = () => {
    setSearchQuery("");
    setCategoryFilter("all");
    setPage(1);
  };

  const handleCategoryChange = (value) => {
    setCategoryFilter(value);
    setPage(1);
  };

  const handleRetry = () => {
    setRetryKey((previous) => previous + 1);
  };

  // Open or close an announcement for review
  const handleOpenReview = (item) => {
    if (selectedAnnouncement?._id === item._id) {
      setSelectedAnnouncement(null);
      setReviewNote("");
      setActionError("");
      return;
    }

    setSelectedAnnouncement(item);
    setReviewNote("");
    setReviewAction("");
    setActionError("");
    setSuccessMessage("");
  };

  // Execute Executive review action
  const handleReviewAction = async (action) => {
    if (!selectedAnnouncement?._id || actionLoading) return;

    const note = reviewNote.trim();

    if (
      (action === "request_changes" || action === "reject") &&
      !note
    ) {
      setActionError(
        action === "reject"
          ? "Please provide a reason for rejecting this announcement."
          : "Please explain the changes required."
      );
      return;
    }

    try {
      setActionLoading(true);
      setReviewAction(action);
      setActionError("");
      setSuccessMessage("");

      const announcementId = selectedAnnouncement._id;

      let response;

      if (action === "approve") {
        response = await approveAnnouncementByExecutive(
          announcementId,
          note
        );
      } else if (action === "request_changes") {
        response = await requestExecutiveAnnouncementChanges(
          announcementId,
          note
        );
      } else if (action === "reject") {
        response = await rejectAnnouncementByExecutive(
          announcementId,
          note
        );
      }

      const messages = {
        approve: "Announcement approved successfully.",
        request_changes: "Changes have been returned to the PRO.",
        reject: "Announcement rejected successfully.",
      };

      setSuccessMessage(
        response?.message || messages[action]
      );

      setSelectedAnnouncement(null);
      setReviewNote("");
      setReviewAction("");

      // Refresh the pending Executive queue
      setRetryKey((previous) => previous + 1);
    } catch (err) {
      setActionError(
        err.message || "Unable to complete this review action."
      );
    } finally {
      setActionLoading(false);
    }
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
            Announcements requiring executive review must be approved by an
            executive officer before the PRO can publish them. You cannot
            approve a notice you wrote yourself. Your name and the time are
            recorded.
          </p>
        </div>
      </section>

      {/* Success Message */}
      {successMessage && (
        <div
          role="status"
          className="flex items-center justify-between gap-3 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800"
        >
          <p>{successMessage}</p>

          <button
            type="button"
            onClick={() => setSuccessMessage("")}
            className="text-xs font-semibold hover:underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div
          role="alert"
          className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          <p>{error}</p>

          <button
            type="button"
            onClick={handleRetry}
            className="inline-flex items-center gap-2 font-semibold hover:underline"
          >
            <RefreshCw size={14} />
            Try again
          </button>
        </div>
      )}

      {/* Search & Filter Controls */}
      <section aria-label="Filter notices" className="space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-end gap-3">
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

          <div className="space-y-1.5 w-full sm:w-56">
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
                onChange={(e) => handleCategoryChange(e.target.value)}
                className="w-full appearance-none rounded-xl border border-ivory-200 bg-white py-2.5 pl-3.5 pr-9 text-sm text-heritage-950 shadow-2xs focus:border-heritage-800/50 focus:outline-none focus:ring-2 focus:ring-heritage-800/10"
              >
                {CATEGORY_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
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

        <p className="text-xs text-ink-muted">
          {loading
            ? "Loading items..."
            : error
              ? "Unable to load results"
              : searchQuery.trim()
                ? `${filteredItems.length} matching ${
                    filteredItems.length === 1 ? "result" : "results"
                  } on this page`
                : `${totalAnnouncements} ${
                    totalAnnouncements === 1 ? "announcement" : "announcements"
                  } awaiting executive approval`}
        </p>
      </section>

      {/* Content List */}
      {loading ? (
        <div className="rounded-2xl border border-ivory-200/90 bg-white p-12 text-center text-sm text-ink-muted shadow-2xs">
          Loading notices awaiting approval...
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-ivory-200/90 bg-white p-12 text-center text-sm text-ink-muted shadow-2xs">
          We couldn't retrieve the announcements. Please try again.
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
            {hasActiveFilters
              ? "Try a different search or clear the filters."
              : "There are currently no announcements awaiting executive approval."}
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
          {filteredItems.map((item) => {
            const isSelected =
              selectedAnnouncement?._id === item._id;

            return (
              <article
                key={item._id}
                className="p-5 space-y-4"
              >
                {/* Announcement Row */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1 min-w-0">
                    <h3 className="text-sm font-semibold text-heritage-950">
                      {item.title}
                    </h3>

                    {(item.summary || item.content) && (
                      <p className="text-xs text-ink-muted line-clamp-2">
                        {item.summary || item.content}
                      </p>
                    )}

                    <p className="text-xs text-ink-muted/85">
                      {getAuthorName(item.author)}
                      {" · "}
                      Submitted {formatDate(item.submittedAt || item.createdAt)}
                    </p>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <span className="inline-flex items-center rounded-full border border-ivory-200 px-3 py-1 text-xs font-medium text-heritage-800">
                      Awaiting review
                    </span>

                    <button
                      type="button"
                      onClick={() => handleOpenReview(item)}
                      disabled={actionLoading}
                      className="inline-flex items-center gap-2 rounded-xl border border-ivory-200 px-3 py-2 text-xs font-semibold text-heritage-800 hover:bg-ivory-50 disabled:opacity-50"
                    >
                      {isSelected ? (
                        <>
                          <EyeOff size={15} />
                          Close review
                        </>
                      ) : (
                        <>
                          <Eye size={15} />
                          Review
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* Expanded Review Section */}
                {isSelected && (
                  <div className="space-y-5 rounded-xl border border-ivory-200 bg-ivory-50/50 p-4 sm:p-5">
                    <div className="space-y-3">
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-heritage-800">
                          Announcement details
                        </p>

                        <h3 className="mt-2 text-lg font-semibold text-heritage-950">
                          {item.title}
                        </h3>
                      </div>

                      {item.summary && (
                        <p className="text-sm font-medium text-ink-muted">
                          {item.summary}
                        </p>
                      )}

                      <div className="whitespace-pre-wrap text-sm leading-relaxed text-heritage-950">
                        {item.content || "No announcement content provided."}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 border-t border-ivory-200 pt-4 text-xs">
                        <div>
                          <p className="text-ink-muted">Author</p>
                          <p className="mt-1 font-semibold text-heritage-950">
                            {getAuthorName(item.author)}
                          </p>
                        </div>

                        <div>
                          <p className="text-ink-muted">Submitted</p>
                          <p className="mt-1 font-semibold text-heritage-950">
                            {formatDate(item.submittedAt || item.createdAt)}
                          </p>
                        </div>

                        <div>
                          <p className="text-ink-muted">Category</p>
                          <p className="mt-1 font-semibold text-heritage-950">
                            {CATEGORY_OPTIONS.find(
                              (option) => option.value === item.category
                            )?.label || item.category || "Not specified"}
                          </p>
                        </div>

                        <div>
                          <p className="text-ink-muted">Audience</p>
                          <p className="mt-1 font-semibold text-heritage-950">
                            {item.audience || "Not specified"}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Review Note */}
                    <div className="space-y-2">
                      <label
                        htmlFor={`executive-note-${item._id}`}
                        className="block text-sm font-semibold text-heritage-950"
                      >
                        Review note
                        <span className="ml-1 text-xs font-normal text-ink-muted">
                          (Required for requesting changes or rejection)
                        </span>
                      </label>

                      <textarea
                        id={`executive-note-${item._id}`}
                        value={reviewNote}
                        onChange={(e) => {
                          setReviewNote(e.target.value);
                          setActionError("");
                        }}
                        rows={4}
                        disabled={actionLoading}
                        placeholder="Add feedback or explain your decision..."
                        className="w-full resize-y rounded-xl border border-ivory-200 bg-white px-3.5 py-3 text-sm text-heritage-950 placeholder:text-ink-muted focus:border-heritage-800/50 focus:outline-none focus:ring-2 focus:ring-heritage-800/10 disabled:opacity-60"
                      />
                    </div>

                    {actionError && (
                      <p
                        role="alert"
                        className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700"
                      >
                        {actionError}
                      </p>
                    )}

                    {/* Executive Actions */}
                    <div className="flex flex-col sm:flex-row sm:items-center gap-2 border-t border-ivory-200 pt-4">
                      <button
                        type="button"
                        onClick={() => handleReviewAction("approve")}
                        disabled={actionLoading}
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-heritage-800 px-4 py-2.5 text-xs font-semibold text-white hover:bg-heritage-950 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {actionLoading && reviewAction === "approve" ? (
                          <LoaderCircle size={15} className="animate-spin" />
                        ) : (
                          <CheckCircle size={15} />
                        )}
                        Approve
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          handleReviewAction("request_changes")
                        }
                        disabled={actionLoading}
                        className="inline-flex items-center justify-center gap-2 rounded-xl border border-ivory-300 bg-white px-4 py-2.5 text-xs font-semibold text-heritage-800 hover:bg-ivory-50 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {actionLoading &&
                        reviewAction === "request_changes" ? (
                          <LoaderCircle size={15} className="animate-spin" />
                        ) : (
                          <RotateCcw size={15} />
                        )}
                        Request changes
                      </button>

                      <button
                        type="button"
                        onClick={() => handleReviewAction("reject")}
                        disabled={actionLoading}
                        className="inline-flex items-center justify-center gap-2 rounded-xl border border-red-200 bg-white px-4 py-2.5 text-xs font-semibold text-red-700 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {actionLoading && reviewAction === "reject" ? (
                          <LoaderCircle size={15} className="animate-spin" />
                        ) : (
                          <XCircle size={15} />
                        )}
                        Reject
                      </button>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </section>
      )}

      {/* Pagination */}
      {!loading && !error && totalPages > 1 && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <p className="text-xs text-ink-muted">
            Page {page} of {totalPages}
          </p>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((previous) => previous - 1)}
              className="inline-flex items-center gap-1 rounded-xl border border-ivory-200 bg-white px-3 py-2 text-xs font-medium text-heritage-800 hover:bg-ivory-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft size={15} />
              Previous
            </button>

            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((previous) => previous + 1)}
              className="inline-flex items-center gap-1 rounded-xl border border-ivory-200 bg-white px-3 py-2 text-xs font-medium text-heritage-800 hover:bg-ivory-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next
              <ChevronRight size={15} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default AwaitingExecutiveApproval;
