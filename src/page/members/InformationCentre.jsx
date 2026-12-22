
import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Megaphone,
  Link2,
  MessageCircle,
  Mail,
  Share2,
  Calendar,
  Globe,
  Check,
  XCircle,
  AlertTriangle,
  HelpCircle,
  LoaderCircle,
  RefreshCw,
  ChevronDown,
} from "lucide-react";

import { getMemberAnnouncements } from "../../services/member/getMemberAnnouncementService.js";
import { getMemberEvents } from "../../services/admin/eventService.js";



const PAGE_LIMIT = 20;

const CATEGORY_FILTERS = [
  { label: "Everything", value: "" },
  { label: "Important", value: "important" },
  { label: "General News", value: "general_news" },
  { label: "Class-Set Updates", value: "class_set_updates" },
  { label: "Meetings and Events", value: "meetings_events" },
  { label: "Welfare Information", value: "welfare_information" },
  { label: "School Development", value: "school_development" },
  { label: "Heritage and History", value: "heritage_history" },
];

const CATEGORY_LABELS = {
  general_news: "General News",
  class_set_updates: "Class-Set Updates",
  meetings_events: "Meetings and Events",
  welfare_information: "Welfare Information",
  school_development: "School Development",
  heritage_history: "Heritage and History",
};

const PRIORITY_LABELS = {
  general: "General",
  important: "Important",
  urgent: "Urgent",
};

const formatDate = (date) => {
  if (!date) return "";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "";

  return parsedDate.toLocaleDateString("en-NG", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
};



const getEventDateParts = (date, timezone = "Africa/Lagos") => {
  if (!date) return { month: "", day: "", year: "" };

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return { month: "", day: "", year: "" };
  }

  return {
    month: parsedDate.toLocaleDateString("en-NG", {
      month: "short",
      timeZone: timezone,
    }),
    day: parsedDate.toLocaleDateString("en-NG", {
      day: "2-digit",
      timeZone: timezone,
    }),
    year: parsedDate.toLocaleDateString("en-NG", {
      year: "numeric",
      timeZone: timezone,
    }),
  };
};

const formatEventDateTime = (event) => {
  if (!event.startAt) return "";

  const timezone = event.timezone || "Africa/Lagos";

  try {
    const start = new Date(event.startAt);

    const date = start.toLocaleDateString("en-NG", {
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: timezone,
    });

    const startTime = start.toLocaleTimeString("en-NG", {
      hour: "numeric",
      minute: "2-digit",
      timeZone: timezone,
    });

    if (!event.endAt) return `${date} · ${startTime}`;

    const endTime = new Date(event.endAt).toLocaleTimeString("en-NG", {
      hour: "numeric",
      minute: "2-digit",
      timeZone: timezone,
    });

    return `${date} · ${startTime} – ${endTime}`;
  } catch {
    return formatDate(event.startAt);
  }
};

const getEventAudienceLabel = (audience) => {
  const labels = {
    everyone: "Everyone",
    verified_members: "Verified members",
    class_set: "Class Set",
    executive_only: "Executive",
  };

  return labels[audience] || "";
};


const getAnnouncementExcerpt = (announcement) => {
  const content = announcement.summary || announcement.content || "";

  const plainText = content.replace(/<[^>]*>/g, "").trim();

  if (plainText.length <= 240) return plainText;

  return `${plainText.slice(0, 240).trim()}...`;
};

const getPriorityTone = (priority) => {
  if (priority === "urgent") return "urgent";
  if (priority === "important") return "important";
  return "general";
};

const getAnnouncementUrl = (announcement) => {
  return `/announcements/${encodeURIComponent(announcement.slug)}`;
};

function InformationCentre({
  onShareAnnouncement = null,
}) {
  const [selectedCategory, setSelectedCategory] = useState("Everything");
  const [statusTab, setStatusTab] = useState("unread");

  const [announcements, setAnnouncements] = useState([]);
  const [totalAnnouncements, setTotalAnnouncements] = useState(0);

  const [currentPage, setCurrentPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);

  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState("");

  const [copiedId, setCopiedId] = useState(null);


  const [memberEvents, setMemberEvents] = useState([]);
  const [eventsLoading, setEventsLoading] = useState(true);
  const [eventsError, setEventsError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  // Temporary local read and archive states.
  const [readIds, setReadIds] = useState([]);
  const [archivedIds, setArchivedIds] = useState([]);

  const selectedFilter = CATEGORY_FILTERS.find(
    (item) => item.label === selectedCategory
  );

  // Fetch the first page whenever the category changes.
  useEffect(() => {
    let cancelled = false;

    const fetchInitialAnnouncements = async () => {
      setLoading(true);
      setError("");
      setAnnouncements([]);
      setCurrentPage(1);
      setHasMore(false);
      setTotalAnnouncements(0);

      try {
        const params = {
          page: 1,
          limit: PAGE_LIMIT,
        };

        // Important is a priority filter, not an announcement category.
        if (
          selectedFilter?.value &&
          selectedFilter.value !== "important"
        ) {
          params.category = selectedFilter.value;
        }

        const result = await getMemberAnnouncements(params);

        if (cancelled) return;

        setAnnouncements(result.announcements || []);
        setTotalAnnouncements(result.totalAnnouncements || 0);
        setCurrentPage(result.currentPage || 1);
        setHasMore(Boolean(result.hasMore));
      } catch (err) {
        if (!cancelled) {
          setError(err.message || "Unable to load announcements.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchInitialAnnouncements();

    return () => {
      cancelled = true;
    };
  }, [selectedCategory, selectedFilter?.value]);





  // Fetch events available to the logged-in member.
useEffect(() => {
  let cancelled = false;

  const fetchEvents = async () => {
    setEventsLoading(true);
    setEventsError("");

    try {
      const result = await getMemberEvents({
        page: 1,
        limit: 50,
      });

      if (cancelled) return;

      setMemberEvents(result.events || []);
    } catch (err) {
      if (!cancelled) {
        setEventsError(
          err.message || "Unable to load upcoming events."
        );
      }
    } finally {
      if (!cancelled) {
        setEventsLoading(false);
      }
    }
  };

  fetchEvents();

  return () => {
    cancelled = true;
  };
}, [refreshKey]);

// Display only the next three published events.
const upcomingMemberEvents = useMemo(() => {
  const now = Date.now();

  return memberEvents
    .filter((event) => {
      const eventDate = new Date(
        event.endAt || event.startAt
      ).getTime();

      return (
        event.status === "published" &&
        event.publicationStatus === "published" &&
        event.startAt &&
        !Number.isNaN(eventDate) &&
        eventDate >= now
      );
    })
    .sort(
      (a, b) =>
        new Date(a.startAt).getTime() -
        new Date(b.startAt).getTime()
    )
    .slice(0, 3);
}, [memberEvents]);

  // Load the next page without replacing existing announcements.
  const loadMoreAnnouncements = async () => {
    if (loadingMore || !hasMore) return;

    setLoadingMore(true);
    setError("");

    try {
      const params = {
        page: currentPage + 1,
        limit: PAGE_LIMIT,
      };

      if (
        selectedFilter?.value &&
        selectedFilter.value !== "important"
      ) {
        params.category = selectedFilter.value;
      }

      const result = await getMemberAnnouncements(params);

      setAnnouncements((prev) => [
        ...prev,
        ...(result.announcements || []),
      ]);

      setCurrentPage(result.currentPage || currentPage + 1);
      setTotalAnnouncements(result.totalAnnouncements || 0);
      setHasMore(Boolean(result.hasMore));
    } catch (err) {
      setError(err.message || "Unable to load more announcements.");
    } finally {
      setLoadingMore(false);
    }
  };

  const markAsRead = (id) => {
    setReadIds((prev) =>
      prev.includes(id) ? prev : [...prev, id]
    );
  };

  const toggleArchive = (id) => {
    setArchivedIds((prev) =>
      prev.includes(id)
        ? prev.filter((item) => item !== id)
        : [...prev, id]
    );
  };

  const unreadCount = useMemo(() => {
    return announcements.filter(
      (item) =>
        !readIds.includes(item._id) &&
        !archivedIds.includes(item._id)
    ).length;
  }, [announcements, readIds, archivedIds]);

  const archiveCount = archivedIds.length;

  const visibleAnnouncements = useMemo(() => {
    return announcements.filter((item) => {
      const isArchived = archivedIds.includes(item._id);
      const isUnread = !readIds.includes(item._id) && !isArchived;

      if (statusTab === "archive" && !isArchived) return false;

      if (statusTab !== "archive" && isArchived) return false;

      if (statusTab === "unread" && !isUnread) return false;

      // Important includes both important and urgent announcements.
      if (selectedCategory === "Important") {
        return ["important", "urgent"].includes(item.priority);
      }

      return true;
    });
  }, [
    announcements,
    statusTab,
    selectedCategory,
    readIds,
    archivedIds,
  ]);

  const handleCopyLink = async (item) => {
    const shareUrl = item.slug
      ? `${window.location.origin}${getAnnouncementUrl(item)}`
      : window.location.href;

    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedId(item._id);

      window.setTimeout(() => {
        setCopiedId(null);
      }, 2000);
    } catch (err) {
      console.error("Unable to copy announcement link:", err);
    }

    onShareAnnouncement?.("copy", item);
  };

  const buildShareLinks = (item) => {
    const shareUrl = item.slug
      ? `${window.location.origin}${getAnnouncementUrl(item)}`
      : window.location.href;

    const url = encodeURIComponent(shareUrl);
    const text = encodeURIComponent(`${item.title} - MOGSOSA`);

    return {
      whatsapp: `https://wa.me/?text=${text}%20${url}`,
      email: `mailto:?subject=${text}&body=${text}%0A${url}`,
      url: shareUrl,
    };
  };

  const handleShare = async (item) => {
    const shareLinks = buildShareLinks(item);

    if (navigator.share) {
      try {
        await navigator.share({
          title: item.title,
          text: getAnnouncementExcerpt(item),
          url: shareLinks.url,
        });
      } catch (err) {
        if (err.name !== "AbortError") {
          console.error("Unable to share announcement:", err);
        }
      }
    } else {
      await handleCopyLink(item);
    }

    onShareAnnouncement?.("share", item);
  };

 const retryFetch = () => {
  setRefreshKey((prev) => prev + 1);
};

  return (
    <div className="space-y-6">


      {/* Page Header */}
      <div className="space-y-2 pb-6 border-b border-ivory-200">
        <p className="text-xs font-semibold tracking-[0.14em] uppercase text-heritage-800">
          Member area
        </p>

        <h1 className="font-heading text-3xl sm:text-4xl font-semibold tracking-tight text-heritage-950">
          Information centre
        </h1>

        <p className="text-sm sm:text-base text-ink-muted">
          News and notices for you and your graduating set, upcoming events
          and documents.
        </p>
      </div>



      {/* Two-Column Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
        {/* Left Column */}
        <div className="lg:col-span-7 space-y-5">
          {/* Category Filters */}
          <div
            role="group"
            aria-label="Filter announcements by category"
            className="flex flex-wrap items-center gap-2"
          >
            {CATEGORY_FILTERS.map((category) => {
              const active = selectedCategory === category.label;

              return (
                <button
                  key={category.label}
                  type="button"
                  onClick={() => setSelectedCategory(category.label)}
                  className={`rounded-full px-4 py-2 text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${active
                    ? "bg-heritage-800 text-white shadow-2xs"
                    : "border border-ivory-300/90 bg-white text-heritage-950 hover:border-heritage-800/40 hover:bg-[#fffdfb]"
                    }`}
                >
                  {category.label}
                </button>
              );
            })}
          </div>

          {/* Read / All / Archive Tabs */}
          <div
            role="tablist"
            aria-label="Announcement read status"
            className="inline-flex flex-wrap items-center gap-1 rounded-xl border border-ivory-200 bg-[#f5efe4] p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={statusTab === "unread"}
              onClick={() => setStatusTab("unread")}
              className={`rounded-lg px-3.5 py-2 text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${statusTab === "unread"
                ? "bg-white text-heritage-950 shadow-2xs"
                : "text-ink-muted hover:text-heritage-950"
                }`}
            >
              Unread ({unreadCount})
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={statusTab === "all"}
              onClick={() => setStatusTab("all")}
              className={`rounded-lg px-3.5 py-2 text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${statusTab === "all"
                ? "bg-white text-heritage-950 shadow-2xs"
                : "text-ink-muted hover:text-heritage-950"
                }`}
            >
              All ({totalAnnouncements})
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={statusTab === "archive"}
              onClick={() => setStatusTab("archive")}
              className={`rounded-lg px-3.5 py-2 text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${statusTab === "archive"
                ? "bg-white text-heritage-950 shadow-2xs"
                : "text-ink-muted hover:text-heritage-950"
                }`}
            >
              My archive ({archiveCount})
            </button>
          </div>

          {/* Loading State */}
          {loading && (
            <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-ivory-200 bg-white px-6 py-12 text-center">
              <LoaderCircle
                size={28}
                className="animate-spin text-heritage-800"
              />
              <p className="text-sm font-medium text-ink-muted">
                Loading announcements...
              </p>
            </div>
          )}

          {/* Error State */}
          {!loading && error && announcements.length === 0 && (
            <div className="rounded-2xl border border-red-200 bg-white p-6 space-y-3">
              <div className="flex items-center gap-2 text-red-700">
                <AlertTriangle size={18} />
                <p className="font-semibold">
                  Unable to load announcements
                </p>
              </div>

              <p className="text-sm text-ink-muted">{error}</p>

              <button
                type="button"
                onClick={retryFetch}
                className="inline-flex items-center gap-2 rounded-lg bg-heritage-800 px-4 py-2 text-sm font-semibold text-white hover:bg-heritage-900"
              >
                <RefreshCw size={14} />
                Try again
              </button>
            </div>
          )}

          {/* Announcement Empty State */}
          {!loading &&
            !error &&
            visibleAnnouncements.length === 0 && (
              <div className="rounded-2xl border border-ivory-200 bg-white p-6 text-sm text-ink-muted shadow-2xs space-y-2">
                <p className="font-semibold text-heritage-950">
                  No announcements in this view
                </p>
                <p>
                  {statusTab === "unread"
                    ? "You're all caught up. There are no unread announcements here."
                    : statusTab === "archive"
                      ? "You haven't archived any announcements yet."
                      : "There are currently no announcements matching this filter."}
                </p>
              </div>
            )}

          {/* Announcement Cards */}
          {!loading && visibleAnnouncements.length > 0 && (
            <div className="space-y-4">
              {visibleAnnouncements.map((item) => {
                const badgeTone = getPriorityTone(item.priority);
                const isUrgent = badgeTone === "urgent";
                const isImportant = badgeTone === "important";
                const isCopied = copiedId === item._id;
                const isArchived = archivedIds.includes(item._id);
                const isRead = readIds.includes(item._id);

                const categoryLabel =
                  CATEGORY_LABELS[item.category] || item.category;

                const badge =
                  PRIORITY_LABELS[item.priority] || "General";

                const dateLabel = formatDate(
                  item.publishedAt || item.createdAt
                );

                const excerpt = getAnnouncementExcerpt(item);
                const shareLinks = buildShareLinks(item);

                return (
                  <article
                    key={item._id}
                    className="relative overflow-hidden rounded-2xl border border-ivory-200/90 bg-white p-5 sm:p-6 pl-6 sm:pl-7 shadow-2xs space-y-4"
                  >
                    {/* Left Accent Stripe */}
                    <span
                      aria-hidden="true"
                      className={`absolute inset-y-0 left-0 w-1.5 ${isUrgent || isImportant
                        ? "bg-[#9b1c1c]"
                        : "bg-heritage-800/35"
                        }`}
                    />

                    <div className="flex items-start gap-3.5">
                      <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-red-200/80 bg-[#fdf3f2] text-heritage-800">
                        <Megaphone size={16} strokeWidth={1.8} />
                      </span>

                      <div className="min-w-0 flex-1 space-y-2.5">
                        {/* Priority, Category and Date */}
                        <div className="flex flex-wrap items-center gap-2 text-xs">
                          <span
                            className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-semibold ${isUrgent || isImportant
                              ? "border-red-200 bg-red-50 text-red-700"
                              : "border-ivory-300 bg-ivory-50 text-heritage-950"
                              }`}
                          >
                            {isUrgent ? (
                              <XCircle size={11} strokeWidth={2} />
                            ) : isImportant ? (
                              <AlertTriangle size={11} strokeWidth={2} />
                            ) : null}

                            <span>{badge}</span>
                          </span>

                          <span className="font-semibold text-heritage-950">
                            {categoryLabel}
                          </span>

                          {dateLabel && (
                            <span className="text-ink-muted">
                              · {dateLabel}
                            </span>
                          )}
                        </div>

                        {/* Title */}
                        <h2 className="font-heading text-xl sm:text-2xl font-semibold leading-snug text-heritage-950">
                          {item.title}
                        </h2>

                        {/* Summary */}
                        {excerpt && (
                          <p className="text-sm leading-relaxed text-ink-muted">
                            {excerpt}
                          </p>
                        )}

                        {/* Read More and Controls */}
                        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                          <Link
                            to={getAnnouncementUrl(item)}
                            state={{
                              source: "member",
                              from: "/dashboard/member/announcements",
                            }}
                            onClick={() => markAsRead(item._id)}
                            className="inline-block text-sm font-semibold text-heritage-800 hover:underline underline-offset-4"
                          >
                            Read the full announcement
                          </Link>

                          <div className="flex items-center gap-3 text-xs font-semibold text-ink-muted">
                            {!isRead && !isArchived && (
                              <button
                                type="button"
                                onClick={() => markAsRead(item._id)}
                                className="hover:text-heritage-950 transition-colors cursor-pointer"
                              >
                                Mark read
                              </button>
                            )}

                            <button
                              type="button"
                              onClick={() => toggleArchive(item._id)}
                              className="hover:text-heritage-950 transition-colors cursor-pointer"
                            >
                              {isArchived ? "Unarchive" : "Archive"}
                            </button>
                          </div>
                        </div>

                        {/* Share Actions */}
                        <div className="pt-2 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-semibold text-ink-muted">
                          <button
                            type="button"
                            onClick={() => handleCopyLink(item)}
                            className="inline-flex items-center gap-1.5 hover:text-heritage-950 transition-colors cursor-pointer"
                          >
                            {isCopied ? (
                              <>
                                <Check
                                  size={14}
                                  className="text-emerald-700"
                                />
                                <span className="text-emerald-800">
                                  Copied
                                </span>
                              </>
                            ) : (
                              <>
                                <Link2 size={14} />
                                <span>Copy link</span>
                              </>
                            )}
                          </button>

                          <a
                            href={shareLinks.whatsapp}
                            target="_blank"
                            rel="noreferrer"
                            onClick={() =>
                              onShareAnnouncement?.("whatsapp", item)
                            }
                            className="inline-flex items-center gap-1.5 hover:text-heritage-950 transition-colors"
                          >
                            <MessageCircle size={14} />
                            <span>WhatsApp</span>
                          </a>

                          <a
                            href={shareLinks.email}
                            onClick={() =>
                              onShareAnnouncement?.("email", item)
                            }
                            className="inline-flex items-center gap-1.5 hover:text-heritage-950 transition-colors"
                          >
                            <Mail size={14} />
                            <span>Email</span>
                          </a>

                          <button
                            type="button"
                            onClick={() => handleShare(item)}
                            className="inline-flex items-center gap-1.5 hover:text-heritage-950 transition-colors cursor-pointer"
                          >
                            <Share2 size={14} />
                            <span>Share</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {/* Load More */}
          {!loading && hasMore && statusTab !== "archive" && (
            <div className="flex justify-center pt-2">
              <button
                type="button"
                onClick={loadMoreAnnouncements}
                disabled={loadingMore}
                className="inline-flex items-center gap-2 rounded-xl border border-ivory-300 bg-white px-5 py-3 text-sm font-semibold text-heritage-950 transition-colors hover:border-heritage-800/40 hover:bg-[#fffdfb] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loadingMore ? (
                  <>
                    <LoaderCircle size={16} className="animate-spin" />
                    Loading...
                  </>
                ) : (
                  <>
                    Load more announcements
                    <ChevronDown size={16} />
                  </>
                )}
              </button>
            </div>
          )}

          {error && announcements.length > 0 && (
            <p className="text-center text-sm text-red-700">{error}</p>
          )}
        </div>







       {/* Right Column: Upcoming Events */}
<aside className="lg:col-span-5 space-y-4">
  <div className="flex items-baseline justify-between gap-3">
    <h2 className="font-heading text-xl sm:text-2xl font-semibold leading-snug tracking-tight text-heritage-950">
      Upcoming events and meetings
    </h2>

    <Link
      to="/dashboard/member/events"
      className="shrink-0 text-xs sm:text-sm font-semibold text-ink-muted hover:text-heritage-800 transition-colors"
    >
      All events
    </Link>
  </div>

  {eventsLoading ? (
    <div className="flex items-center justify-center gap-3 rounded-2xl border border-ivory-200 bg-white p-6">
      <LoaderCircle
        size={20}
        className="animate-spin text-heritage-800"
      />
      <span className="text-sm text-ink-muted">
        Loading upcoming events...
      </span>
    </div>
  ) : eventsError ? (
    <div className="rounded-2xl border border-red-200 bg-white p-5 space-y-3">
      <p className="text-sm text-red-700">{eventsError}</p>

      <button
        type="button"
        onClick={retryFetch}
        className="inline-flex items-center gap-2 text-sm font-semibold text-heritage-800 hover:underline"
      >
        <RefreshCw size={14} />
        Try again
      </button>
    </div>
  ) : upcomingMemberEvents.length === 0 ? (
    <div className="rounded-2xl border border-ivory-200 bg-white p-5 text-sm text-ink-muted">
      No upcoming events at the moment.
    </div>
  ) : (
    <div className="space-y-4">
      {upcomingMemberEvents.map((event) => {
        const timezone = event.timezone || "Africa/Lagos";
        const dateParts = getEventDateParts(
          event.startAt,
          timezone
        );

        const audienceLabel = getEventAudienceLabel(
          event.audience
        );

        const description = (
          event.subtitle ||
          event.description ||
          ""
        ).replace(/<[^>]*>/g, "").trim();

        const location =
          event.venue?.name ||
          event.venue?.address ||
          "";

        return (
          <Link
            key={event._id}
            to={`/dashboard/member/events/${encodeURIComponent(event.slug)}`}
            className="group block rounded-2xl border border-ivory-200/90 bg-white p-4 sm:p-5 shadow-2xs transition-all hover:border-heritage-800/35 hover:bg-[#fffdfb]"
          >
            <div className="flex items-start gap-4">
              {/* Event Date */}
              <div className="flex w-16 shrink-0 flex-col items-center justify-center rounded-xl border border-red-200/80 bg-[#fdf3f2] px-2 py-3 text-center">
                <span className="text-[11px] font-semibold tracking-wider uppercase text-heritage-800">
                  {dateParts.month}
                </span>

                <span className="font-heading text-2xl font-semibold leading-tight text-heritage-950">
                  {dateParts.day}
                </span>

                <span className="text-[11px] font-medium text-ink-muted">
                  {dateParts.year}
                </span>
              </div>

              {/* Event Information */}
              <div className="min-w-0 flex-1 space-y-2.5">
                <div className="flex flex-wrap items-center gap-1.5 text-xs">
                  {audienceLabel && (
                    <span className="inline-flex items-center gap-1 rounded-full border border-sky-200 bg-[#f2f7fc] px-2.5 py-0.5 font-medium text-sky-900">
                      <HelpCircle size={11} />
                      {audienceLabel}
                    </span>
                  )}

                  {event.format && (
                    <span className="rounded-full border border-ivory-300 bg-ivory-50 px-2.5 py-0.5 font-medium capitalize text-heritage-950">
                      {event.format.replace(/_/g, " ")}
                    </span>
                  )}
                </div>

                <h3 className="font-heading text-lg font-semibold leading-snug text-heritage-950 group-hover:text-heritage-800 transition-colors">
                  {event.title}
                </h3>

                {description && (
                  <p className="text-sm leading-relaxed text-ink-muted line-clamp-2">
                    {description}
                  </p>
                )}

                <div className="space-y-1.5 pt-1 text-xs text-ink-muted">
                  <p className="flex items-center gap-1.5">
                    <Calendar
                      size={14}
                      className="shrink-0"
                    />
                    <span>
                      {formatEventDateTime(event)}
                    </span>
                  </p>

                  {location && (
                    <p className="flex items-center gap-1.5">
                      <Globe
                        size={14}
                        className="shrink-0"
                      />
                      <span className="truncate">
                        {location}
                      </span>
                    </p>
                  )}
                </div>

                <p className="pt-1 text-xs font-semibold text-heritage-800 group-hover:underline">
                  View event details →
                </p>
              </div>
            </div>
          </Link>
        );
      })}
    </div>
  )}
</aside>


      </div>

    </div>
  );
}

export default InformationCentre;
