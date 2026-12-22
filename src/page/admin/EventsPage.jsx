
import React, {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  FlaskConical,
  Search,
  ChevronDown,
  Plus,
  CheckCircle2,
  AlertTriangle,
  Circle,
  Eye,
  Pencil,
  Ban,
  X,
} from "lucide-react";

import { useNavigate } from "react-router-dom";

import {
  getManageableEvents,
  getManagedEventById,
  createEvent,
  updateEvent,
  approveEvent,
  rejectEvent,
  cancelEvent,
} from "../../services/admin/eventService.js";

import EventForm from "../../components/admin/EventForm.jsx";
import { useAuth } from "../../context/AuthContext";

const STATUS_OPTIONS = [
  { value: "all", label: "All" },
  { value: "published", label: "Published" },
  { value: "draft", label: "Draft" },
  { value: "pending_pro_review", label: "Pending review" },
  { value: "rejected", label: "Rejected" },
  { value: "cancelled", label: "Cancelled" },
  { value: "archived", label: "Archived" },
];

const WHEN_OPTIONS = [
  { value: "all", label: "All" },
  { value: "upcoming", label: "Upcoming" },
  { value: "past", label: "Past" },
];

function formatEventDate(startAt, timezone = "Africa/Lagos") {
  if (!startAt) return "Date not set";

  const date = new Date(startAt);

  if (Number.isNaN(date.getTime())) return "Invalid date";

  return (
    new Intl.DateTimeFormat("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      timeZone: timezone,
    }).format(date) + " WAT"
  );
}

function formatAudience(event) {
  switch (event.audience) {
    case "everyone":
      return "Public";
    case "verified_members":
      return "Verified members";
    case "executive_only":
      return "Executive officers";
    case "class_set":
      return event.yearSetIds?.length
        ? `Class Set (${event.yearSetIds.length})`
        : "Class Set";
    default:
      return "Audience not specified";
  }
}

function StatusBadge({ status }) {
  const styles = {
    published: "border-emerald-300/80 bg-emerald-50 text-emerald-800",
    pending_pro_review: "border-amber-300 bg-amber-50 text-amber-800",
    rejected: "border-red-200 bg-red-50 text-red-800",
    cancelled: "border-ivory-200 bg-ivory-50 text-ink-muted",
    archived: "border-ivory-200 bg-ivory-50 text-ink-muted",
    draft: "border-ivory-200 bg-ivory-50 text-ink-muted",
  };

  const labels = {
    published: "Published",
    pending_pro_review: "Pending review",
    rejected: "Rejected",
    cancelled: "Cancelled",
    archived: "Archived",
    draft: "Draft",
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium whitespace-nowrap ${
        styles[status] || styles.draft
      }`}
    >
      {status === "published" && (
        <CheckCircle2 size={14} strokeWidth={2} />
      )}
      {labels[status] || status}
    </span>
  );
}

function TimingBadge({ timing }) {
  if (timing === "upcoming") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-200/90 bg-rose-50 px-3 py-1 text-xs font-medium text-heritage-800 whitespace-nowrap">
        <AlertTriangle size={13} strokeWidth={2} />
        Upcoming
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-ivory-200 bg-ivory-50 px-3 py-1 text-xs font-medium text-ink-muted whitespace-nowrap">
      <Circle size={12} strokeWidth={1.8} />
      Past
    </span>
  );
}

function EventsPage({
  searchQuery = "",
  onSearchChange,
  statusFilter = "all",
  onStatusChange,
  whenFilter = "all",
  onWhenChange,
  onNewEvent,
  onPreview,
  onEdit,
  onRevert,
  onCancel,
  yearSets = [],
}) {
  const navigate = useNavigate();
  const { user } = useAuth();

  const roles = user?.roles || [];

  const canReviewEvents =
    roles.includes("pro") || roles.includes("executive");

  const [processingEventId, setProcessingEventId] = useState(null);
  const [actionDialog, setActionDialog] = useState(null);
  const [actionReason, setActionReason] = useState("");

  const [events, setEvents] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showEventForm, setShowEventForm] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);
  const [savingEvent, setSavingEvent] = useState(false);

  const isEditing = Boolean(editingEvent?._id);

  const fetchEvents = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const params = {
        page,
        limit: 10,
      };

      if (statusFilter !== "all") {
        params.status = statusFilter;
      }

      const response = await getManageableEvents(params);

      setEvents(response.events || []);
      setTotalCount(response.total || 0);
      setTotalPages(response.totalPages || 1);
    } catch (err) {
      setError(err.message || "Unable to load events.");
    } finally {
      setLoading(false);
    }
  }, [page, statusFilter]);

  useEffect(() => {
    fetchEvents();
  }, [fetchEvents]);

  const handleCloseEventForm = () => {
    if (savingEvent) return;

    setShowEventForm(false);
    setEditingEvent(null);
    setError("");
  };

  const handleOpenCreateEvent = () => {
    setEditingEvent(null);
    setError("");
    setShowEventForm(true);
    onNewEvent?.();
  };

  const handleOpenEditEvent = async (event) => {
    try {
      setSavingEvent(true);
      setError("");

      const response = await getManagedEventById(event._id);
      const eventData = response.event || response;

      if (!eventData?._id) {
        throw new Error("Event details could not be loaded.");
      }

      setEditingEvent(eventData);
      setShowEventForm(true);

      onEdit?.(eventData);
    } catch (err) {
      setError(err.message || "Failed to load event details.");
    } finally {
      setSavingEvent(false);
    }
  };

  const handleCreateEvent = async (payload) => {
    try {
      setSavingEvent(true);
      setError("");

      await createEvent(payload);

      setShowEventForm(false);
      setEditingEvent(null);

      setPage(1);

      // Fetch page one after the state update.
      const response = await getManageableEvents({
        page: 1,
        limit: 10,
        ...(statusFilter !== "all" ? { status: statusFilter } : {}),
      });

      setEvents(response.events || []);
      setTotalCount(response.total || 0);
      setTotalPages(response.totalPages || 1);
    } catch (err) {
      setError(err.message || "Failed to create event.");
    } finally {
      setSavingEvent(false);
    }
  };

  const handleUpdateEvent = async (payload) => {
    if (!editingEvent?._id) return;

    try {
      setSavingEvent(true);
      setError("");

      await updateEvent(editingEvent._id, payload);

      setShowEventForm(false);
      setEditingEvent(null);

      await fetchEvents();
    } catch (err) {
      setError(err.message || "Failed to update event.");
    } finally {
      setSavingEvent(false);
    }
  };

  useEffect(() => {
    if (!showEventForm) return;

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        handleCloseEventForm();
      }
    };

    window.addEventListener("keydown", handleEscape);

    return () => {
      window.removeEventListener("keydown", handleEscape);
    };
  }, [showEventForm, savingEvent]);

  const displayedEvents = useMemo(() => {
    const search = searchQuery.trim().toLowerCase();

    return events.filter((event) => {
      const matchesSearch =
        !search ||
        event.title?.toLowerCase().includes(search) ||
        event.description?.toLowerCase().includes(search);

      const eventDate = new Date(event.startAt);

      const isPast =
        !Number.isNaN(eventDate.getTime()) &&
        eventDate < new Date();

      const matchesWhen =
        whenFilter === "all" ||
        (whenFilter === "past" && isPast) ||
        (whenFilter === "upcoming" && !isPast);

      return matchesSearch && matchesWhen;
    });
  }, [events, searchQuery, whenFilter]);

  const handleStatusChange = (value) => {
    setPage(1);
    onStatusChange?.(value);
  };

  const getEventTiming = (event) => {
    const date = new Date(event.startAt);

    if (Number.isNaN(date.getTime())) return "upcoming";

    return date < new Date() ? "past" : "upcoming";
  };

  const handleApproveEvent = async (event) => {
    try {
      setProcessingEventId(event._id);
      setError("");

      await approveEvent(event._id);
      await fetchEvents();
    } catch (err) {
      setError(err.message || "Failed to approve event.");
    } finally {
      setProcessingEventId(null);
    }
  };

  const openActionDialog = (event, action) => {
    setActionReason("");
    setError("");

    setActionDialog({
      event,
      action,
    });
  };

  const handleSubmitEventAction = async () => {
    if (!actionReason.trim()) {
      setError(
        actionDialog.action === "reject"
          ? "Please provide a rejection reason."
          : "Please provide a cancellation reason."
      );
      return;
    }

    const { event, action } = actionDialog;

    try {
      setProcessingEventId(event._id);
      setError("");

      if (action === "reject") {
        await rejectEvent(event._id, actionReason.trim());
      }

      if (action === "cancel") {
        await cancelEvent(event._id, actionReason.trim());
      }

      setActionDialog(null);
      setActionReason("");

      await fetchEvents();
    } catch (err) {
      setError(err.message || "Unable to complete event action.");
    } finally {
      setProcessingEventId(null);
    }
  };

  return (
    <div className="space-y-6">
      <header className="space-y-2 border-b border-ivory-200 pb-6">
        <p className="text-xs font-semibold tracking-[0.14em] uppercase text-heritage-800">
          Content
        </p>

        <h1 className="font-heading text-3xl font-semibold tracking-tight text-heritage-950 sm:text-4xl">
          Events
        </h1>

        <p className="text-sm text-ink-muted sm:text-base">
          Create and publish events and meetings, manage replies and export
          attendee lists.
        </p>
      </header>

      <section
        aria-labelledby="events-notice-heading"
        className="flex items-start gap-3 rounded-2xl border border-sky-200/80 bg-sky-50/70 px-5 py-4 shadow-2xs"
      >
        <FlaskConical
          size={18}
          strokeWidth={1.8}
          className="mt-0.5 shrink-0 text-sky-800"
        />

        <div className="space-y-1 text-sm">
          <h2
            id="events-notice-heading"
            className="font-semibold text-sky-950"
          >
            Events and meetings
          </h2>

          <p className="leading-relaxed text-sky-900/85">
            Set the date and time in Nigerian time (WAT), the physical or
            online location, and who can see each event. Meeting links are
            protected: only eligible participants see them. Attendee lists
            contain names, set and membership number only, and every export
            is recorded in the audit log.
          </p>
        </div>
      </section>

      <section aria-label="Filter events" className="space-y-3">
        <div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-end">
          <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-end">
            <div className="relative max-w-md flex-1">
              <Search
                size={18}
                strokeWidth={1.8}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-muted"
              />

              <input
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchChange?.(e.target.value)}
                placeholder="Search events"
                aria-label="Search events"
                className="w-full rounded-xl border border-ivory-200 bg-white py-2.5 pl-10 pr-4 text-sm text-heritage-950 placeholder:text-ink-muted/80 shadow-2xs focus:border-heritage-800/50 focus:outline-none focus:ring-2 focus:ring-heritage-800/10"
              />
            </div>

            <div className="w-full space-y-1.5 sm:w-44">
              <label
                htmlFor="events-status-filter"
                className="block text-xs font-medium text-ink-muted"
              >
                Status
              </label>

              <div className="relative">
                <select
                  id="events-status-filter"
                  value={statusFilter}
                  onChange={(e) => handleStatusChange(e.target.value)}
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

            <div className="w-full space-y-1.5 sm:w-44">
              <label
                htmlFor="events-when-filter"
                className="block text-xs font-medium text-ink-muted"
              >
                When
              </label>

              <div className="relative">
                <select
                  id="events-when-filter"
                  value={whenFilter}
                  onChange={(e) => onWhenChange?.(e.target.value)}
                  className="w-full appearance-none rounded-xl border border-ivory-200 bg-white py-2.5 pl-3.5 pr-9 text-sm text-heritage-950 shadow-2xs focus:border-heritage-800/50 focus:outline-none focus:ring-2 focus:ring-heritage-800/10"
                >
                  {WHEN_OPTIONS.map((opt) => (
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
            onClick={handleOpenCreateEvent}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-heritage-900 px-4 py-2.5 text-sm font-semibold text-white shadow-2xs transition-colors hover:bg-heritage-800"
          >
            <Plus size={16} strokeWidth={2.2} />
            New event
          </button>
        </div>

        <p className="text-xs text-ink-muted">
          {loading
            ? "Loading events..."
            : `Showing ${displayedEvents.length} of ${totalCount}`}
        </p>
      </section>

      {loading && (
        <div className="rounded-2xl border border-ivory-200 bg-white px-5 py-12 text-center text-sm text-ink-muted">
          Loading events...
        </div>
      )}

      {!loading && error && !showEventForm && (
        <div className="space-y-3 rounded-2xl border border-red-200 bg-red-50 px-5 py-5 text-sm text-red-800">
          <p>{error}</p>

          <button
            type="button"
            onClick={fetchEvents}
            className="rounded-lg border border-red-200 bg-white px-3 py-2 font-semibold text-red-800 hover:bg-red-100"
          >
            Try again
          </button>
        </div>
      )}

      {!loading && !error && (
        <section className="overflow-x-auto rounded-2xl border border-ivory-200/90 bg-white shadow-2xs">
          <table className="min-w-full divide-y divide-ivory-200/80 text-left text-sm">
            <thead className="bg-ivory-50/60 text-xs font-semibold text-heritage-950">
              <tr>
                <th scope="col" className="px-5 py-3.5">Event</th>
                <th scope="col" className="px-5 py-3.5">Status</th>
                <th scope="col" className="px-5 py-3.5">Replies</th>
                <th scope="col" className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-ivory-200/80">
              {displayedEvents.length === 0 ? (
                <tr>
                  <td
                    colSpan={4}
                    className="px-5 py-12 text-center text-sm text-ink-muted"
                  >
                    No events match your filters.
                  </td>
                </tr>
              ) : (
                displayedEvents.map((event) => {
                  const timing = getEventTiming(event);

                  return (
                    <tr key={event._id} className="hover:bg-[#fffdfb]">
                      <td className="px-5 py-4 align-middle">
                        <div className="space-y-0.5">
                          <p className="font-semibold text-heritage-950">
                            {event.title}
                          </p>

                          <p className="text-xs text-ink-muted">
                            {formatEventDate(event.startAt, event.timezone)}
                            {" · "}
                            {formatAudience(event)}
                          </p>
                        </div>
                      </td>

                      <td className="px-5 py-4 align-middle">
                        <div className="flex flex-col items-start gap-1.5">
                          <StatusBadge status={event.status} />
                          <TimingBadge timing={timing} />
                        </div>
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 align-middle text-xs text-ink-muted sm:text-sm">
                        Not available yet
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 text-right align-middle">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() =>
                              navigate(`/dashboard/admin/events/${event._id}`)
                            }
                            aria-label={`View ${event.title}`}
                            title="View event"
                            className="rounded-lg p-1.5 text-ink-muted hover:bg-ivory-100 hover:text-heritage-950"
                          >
                            <Eye size={16} strokeWidth={1.8} />
                          </button>

                          <button
                            type="button"
                            disabled={savingEvent}
                            onClick={() => handleOpenEditEvent(event)}
                            aria-label={`Edit ${event.title}`}
                            title="Edit event"
                            className="rounded-lg p-1.5 text-ink-muted hover:bg-ivory-100 hover:text-heritage-950 disabled:opacity-40"
                          >
                            <Pencil size={16} strokeWidth={1.8} />
                          </button>

                          {canReviewEvents && (
                            <>
                              {event.status === "pending_pro_review" && (
                                <>
                                  <button
                                    type="button"
                                    disabled={processingEventId === event._id}
                                    onClick={() => handleApproveEvent(event)}
                                    aria-label={`Approve ${event.title}`}
                                    title="Approve and publish"
                                    className="rounded-lg p-1.5 text-emerald-700 hover:bg-emerald-50 disabled:opacity-40"
                                  >
                                    <CheckCircle2 size={16} strokeWidth={1.8} />
                                  </button>

                                  <button
                                    type="button"
                                    disabled={processingEventId === event._id}
                                    onClick={() => openActionDialog(event, "reject")}
                                    aria-label={`Reject ${event.title}`}
                                    title="Reject event"
                                    className="rounded-lg p-1.5 text-red-600 hover:bg-red-50 disabled:opacity-40"
                                  >
                                    <X size={16} strokeWidth={1.8} />
                                  </button>
                                </>
                              )}

                              {event.status === "published" && (
                                <button
                                  type="button"
                                  disabled={processingEventId === event._id}
                                  onClick={() => openActionDialog(event, "cancel")}
                                  aria-label={`Cancel ${event.title}`}
                                  title="Cancel event"
                                  className="rounded-lg p-1.5 text-red-600 hover:bg-red-50 disabled:opacity-40"
                                >
                                  <Ban size={16} strokeWidth={1.8} />
                                </button>
                              )}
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
      )}

      {!loading && !error && totalPages > 1 && (
        <div className="flex items-center justify-between gap-3">
          <p className="text-xs text-ink-muted">
            Page {page} of {totalPages}
          </p>

          <div className="flex gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((current) => current - 1)}
              className="rounded-lg border border-ivory-200 bg-white px-3 py-2 text-sm font-medium text-heritage-950 disabled:opacity-40"
            >
              Previous
            </button>

            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((current) => current + 1)}
              className="rounded-lg border border-ivory-200 bg-white px-3 py-2 text-sm font-medium text-heritage-950 disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      )}

      {showEventForm && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={isEditing ? "Edit event" : "Create event"}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3 backdrop-blur-[2px] sm:p-6"
          onClick={handleCloseEventForm}
        >
          <div
            className="max-h-[95vh] w-full max-w-4xl overflow-y-auto rounded-2xl border border-ivory-200 bg-white p-5 shadow-2xl sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-5 flex justify-end">
              <button
                type="button"
                onClick={handleCloseEventForm}
                disabled={savingEvent}
                aria-label="Close event form"
                className="rounded-xl border border-ivory-200 p-2 text-ink-muted transition hover:bg-ivory-50 hover:text-heritage-950 disabled:opacity-40"
              >
                <X size={18} />
              </button>
            </div>

            <EventForm
              key={editingEvent?._id || "new-event"}
              user={user}
              yearSets={yearSets}
              initialData={editingEvent}
              onCancel={handleCloseEventForm}
              onSubmit={isEditing ? handleUpdateEvent : handleCreateEvent}
              loading={savingEvent}
            />
          </div>
        </div>
      )}

      {actionDialog && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4 backdrop-blur-[2px]"
          onClick={() => {
            if (!processingEventId) setActionDialog(null);
          }}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-ivory-200 bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="font-heading text-xl font-semibold text-heritage-950">
              {actionDialog.action === "reject"
                ? "Reject event"
                : "Cancel published event"}
            </h2>

            <p className="mt-2 text-sm text-ink-muted">
              {actionDialog.action === "reject"
                ? `Provide a reason for rejecting "${actionDialog.event.title}".`
                : `Provide a reason for cancelling "${actionDialog.event.title}".`}
            </p>

            <textarea
              rows={4}
              value={actionReason}
              onChange={(e) => setActionReason(e.target.value)}
              placeholder={
                actionDialog.action === "reject"
                  ? "Explain why this event is being rejected..."
                  : "Explain why this event is being cancelled..."
              }
              className="mt-4 w-full rounded-xl border border-ivory-200 bg-white p-3 text-sm text-heritage-950 outline-none focus:border-heritage-800 focus:ring-2 focus:ring-heritage-800/10"
            />

            <div className="mt-5 flex justify-end gap-3">
              <button
                type="button"
                disabled={!!processingEventId}
                onClick={() => setActionDialog(null)}
                className="rounded-xl border border-ivory-200 px-4 py-2 text-sm font-medium text-ink-muted hover:bg-ivory-50"
              >
                Back
              </button>

              <button
                type="button"
                disabled={!!processingEventId || !actionReason.trim()}
                onClick={handleSubmitEventAction}
                className="rounded-xl bg-red-700 px-4 py-2 text-sm font-semibold text-white hover:bg-red-800 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {processingEventId
                  ? "Processing..."
                  : actionDialog.action === "reject"
                    ? "Confirm rejection"
                    : "Confirm cancellation"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default EventsPage;
