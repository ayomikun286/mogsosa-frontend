
import React, { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  Megaphone,
  AlertTriangle,
  HelpCircle,
  Link2,
  MessageCircle,
  Mail,
  Share2,
  Calendar,
  MapPin,
  Check,
  Circle,
  LoaderCircle,
  RefreshCw,
} from "lucide-react";

import {
  getMemberClassSetAnnouncements,
} from "../../services/member/getMemberAnnouncementService.js";

import { getMemberEvents } from "../../services/admin/eventService.js";
import { useAuth } from "../../context/AuthContext";

function formatDate(dateValue) {
  if (!dateValue) return "";

  const date = new Date(dateValue);

  if (Number.isNaN(date.getTime())) return "";

  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function formatCategory(category = "") {
  return category
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

function getAudienceLabel(audience) {
  const labels = {
    everyone: "Everyone",
    verified_members: "Verified members",
    class_set: "Class Set members",
    executive_only: "Executives",
  };

  return labels[audience] || "Members";
}

function getId(value) {
  if (!value) return "";

  if (typeof value === "object") {
    return String(value._id || value.id || "");
  }

  return String(value);
}

function getEventDateParts(startAt) {
  const date = new Date(startAt);

  if (Number.isNaN(date.getTime())) {
    return {
      month: "—",
      day: "—",
      year: "",
    };
  }

  return {
    month: date.toLocaleDateString("en-GB", {
      month: "short",
    }),
    day: date.toLocaleDateString("en-GB", {
      day: "2-digit",
    }),
    year: date.toLocaleDateString("en-GB", {
      year: "numeric",
    }),
  };
}

function formatEventDateTime(startAt) {
  const date = new Date(startAt);

  if (Number.isNaN(date.getTime())) return "";

  return date.toLocaleString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function getEventLocation(event) {
  if (event.venue?.name) return event.venue.name;
  if (event.venue?.address) return event.venue.address;

  if (event.format === "virtual") return "Online event";
  if (event.format === "hybrid") return "Hybrid event";

  return "";
}

function SetNoticesAndEventsSection({
  noticesTitle = "Set notices",
  eventsTitle = "Reunions and events",
  onShareNotice = null,
}) {
  const location = useLocation();
  const { user } = useAuth();

  const [notices, setNotices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [copiedId, setCopiedId] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const [events, setEvents] = useState([]);
  const [eventsLoading, setEventsLoading] = useState(true);
  const [eventsError, setEventsError] = useState("");
  const [eventsRefreshKey, setEventsRefreshKey] = useState(0);

  const memberYearSetId = getId(user?.yearSetId);

  // Fetch Class Set notices
  useEffect(() => {
    let isMounted = true;

    const fetchNotices = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await getMemberClassSetAnnouncements({
          page: 1,
          limit: 20,
        });

        if (!isMounted) return;

        setNotices(response.announcements || []);
      } catch (err) {
        if (!isMounted) return;

        setError(
          err.message || "Unable to load your Class Set notices."
        );
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchNotices();

    return () => {
      isMounted = false;
    };
  }, [refreshKey]);

  // Fetch and filter Class Set events independently
  useEffect(() => {
    let isMounted = true;

    const fetchEvents = async () => {
      if (!memberYearSetId) {
        setEvents([]);
        setEventsError("");
        setEventsLoading(false);
        return;
      }

      try {
        setEventsLoading(true);
        setEventsError("");

        const response = await getMemberEvents({
          page: 1,
          limit: 50,
        });

        if (!isMounted) return;

        const memberSetEvents = (response.events || []).filter(
          (event) =>
            Array.isArray(event.yearSetIds) &&
            event.yearSetIds.some(
              (yearSet) => getId(yearSet) === memberYearSetId
            )
        );

        setEvents(memberSetEvents);
      } catch (err) {
        if (!isMounted) return;

        setEventsError(
          err.message || "Unable to load your Class Set events."
        );
      } finally {
        if (isMounted) {
          setEventsLoading(false);
        }
      }
    };

    fetchEvents();

    return () => {
      isMounted = false;
    };
  }, [memberYearSetId, eventsRefreshKey]);

  const getNoticeDetailsUrl = (item) => {
    return `/announcements/${encodeURIComponent(item.slug)}`;
  };

  const getShareUrl = (item) => {
    return `${window.location.origin}${getNoticeDetailsUrl(item)}`;
  };

  const handleCopyLink = async (item) => {
    const url = getShareUrl(item);

    try {
      await navigator.clipboard.writeText(url);
      setCopiedId(item._id);

      window.setTimeout(() => {
        setCopiedId(null);
      }, 2000);
    } catch {
      setCopiedId(null);
    }

    onShareNotice?.("copy", item);
  };

  const buildShareLinks = (item) => {
    const url = encodeURIComponent(getShareUrl(item));
    const text = encodeURIComponent(`${item.title} - MOGSOSA`);

    return {
      whatsapp: `https://wa.me/?text=${text}%20${url}`,
      email: `mailto:?subject=${text}&body=${text}%0A${url}`,
    };
  };

  const renderNotices = () => {
    if (loading) {
      return (
        <div className="flex items-center justify-center gap-3 rounded-2xl border border-ivory-200 bg-white p-8 text-sm text-ink-muted">
          <LoaderCircle
            size={20}
            className="animate-spin text-heritage-800"
          />
          <span>Loading Class Set notices...</span>
        </div>
      );
    }

    if (error) {
      return (
        <div className="rounded-2xl border border-red-200 bg-white p-6 space-y-3">
          <p className="text-sm text-red-700">{error}</p>

          <button
            type="button"
            onClick={() => setRefreshKey((current) => current + 1)}
            className="inline-flex items-center gap-2 text-sm font-semibold text-heritage-800 hover:text-heritage-950"
          >
            <RefreshCw size={14} />
            Try again
          </button>
        </div>
      );
    }

    if (!notices.length) {
      return (
        <div className="rounded-2xl border border-ivory-200 bg-white p-8 text-center space-y-2">
          <Megaphone
            size={25}
            className="mx-auto text-heritage-800/60"
          />

          <h3 className="font-heading text-lg font-semibold text-heritage-950">
            No Class Set notices yet
          </h3>

          <p className="text-sm leading-relaxed text-ink-muted">
            There are no published notices for your Class Set at the moment.
            Please check back later.
          </p>
        </div>
      );
    }

    return notices.map((item) => {
      const isImportant =
        item.priority === "important" ||
        item.priority === "urgent";

      const isCopied = copiedId === item._id;
      const shareLinks = buildShareLinks(item);

      const dateLabel = formatDate(
        item.publishedAt || item.createdAt
      );

      return (
        <article
          key={item._id}
          className="relative overflow-hidden rounded-2xl border border-ivory-200/90 bg-white p-5 sm:p-6 pl-6 sm:pl-7 shadow-2xs space-y-3.5"
        >
          <span
            aria-hidden="true"
            className={`absolute inset-y-0 left-0 w-1.5 ${
              isImportant ? "bg-[#9b1c1c]" : "bg-heritage-800/35"
            }`}
          />

          <div className="flex items-start gap-3.5">
            <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-red-200/80 bg-[#fdf3f2] text-heritage-800">
              <Megaphone size={16} strokeWidth={1.8} />
            </span>

            <div className="min-w-0 flex-1 space-y-2.5">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span
                  className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-semibold ${
                    isImportant
                      ? "border-red-200 bg-red-50 text-red-700"
                      : "border-ivory-300 bg-ivory-50 text-heritage-950"
                  }`}
                >
                  {isImportant ? (
                    <AlertTriangle size={11} strokeWidth={2} />
                  ) : (
                    <Circle size={10} strokeWidth={2} />
                  )}

                  <span>
                    {item.priority
                      ? item.priority.charAt(0).toUpperCase() +
                        item.priority.slice(1)
                      : "General"}
                  </span>
                </span>

                <span className="font-semibold text-heritage-950">
                  {formatCategory(item.category)}
                </span>

                {!isImportant && dateLabel && (
                  <span className="text-ink-muted">
                    · {dateLabel}
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2 text-xs text-ink-muted">
                {isImportant && dateLabel && (
                  <span>{dateLabel}</span>
                )}

                <span className="inline-flex items-center gap-1 rounded-full border border-sky-200 bg-[#f2f7fc] px-2.5 py-0.5 text-[11px] font-medium text-sky-900">
                  <HelpCircle size={11} />
                  <span>{getAudienceLabel(item.audience)}</span>
                </span>
              </div>

              <h3 className="font-heading text-xl sm:text-2xl font-semibold leading-snug text-heritage-950">
                {item.slug ? (
                  <Link
                    to={getNoticeDetailsUrl(item)}
                    state={{
                      source: "member",
                      from: location.pathname,
                    }}
                    className="hover:text-heritage-800 transition-colors"
                  >
                    {item.title}
                  </Link>
                ) : (
                  item.title
                )}
              </h3>

              {item.summary && (
                <p className="text-sm leading-relaxed text-ink-muted">
                  {item.summary}
                </p>
              )}

              <div className="pt-2 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-semibold text-ink-muted">
                <button
                  type="button"
                  onClick={() => handleCopyLink(item)}
                  className="inline-flex items-center gap-1.5 hover:text-heritage-950 transition-colors cursor-pointer"
                >
                  {isCopied ? (
                    <>
                      <Check size={14} className="text-emerald-700" />
                      <span className="text-emerald-800">Copied</span>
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
                    onShareNotice?.("whatsapp", item)
                  }
                  className="inline-flex items-center gap-1.5 hover:text-heritage-950 transition-colors"
                >
                  <MessageCircle size={14} />
                  <span>WhatsApp</span>
                </a>

                <a
                  href={shareLinks.email}
                  onClick={() =>
                    onShareNotice?.("email", item)
                  }
                  className="inline-flex items-center gap-1.5 hover:text-heritage-950 transition-colors"
                >
                  <Mail size={14} />
                  <span>Email</span>
                </a>

                <button
                  type="button"
                  onClick={() => {
                    if (navigator.share) {
                      navigator.share({
                        title: item.title,
                        text: item.summary || item.title,
                        url: getShareUrl(item),
                      }).catch(() => {});
                    } else {
                      handleCopyLink(item);
                    }

                    onShareNotice?.("share", item);
                  }}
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
    });
  };

  const renderEvents = () => {
    if (eventsLoading) {
      return (
        <div className="flex items-center justify-center gap-3 rounded-2xl border border-ivory-200 bg-white p-8 text-sm text-ink-muted">
          <LoaderCircle
            size={20}
            className="animate-spin text-heritage-800"
          />
          <span>Loading Class Set events...</span>
        </div>
      );
    }

    if (eventsError) {
      return (
        <div className="rounded-2xl border border-red-200 bg-white p-6 space-y-3">
          <p className="text-sm text-red-700">{eventsError}</p>

          <button
            type="button"
            onClick={() =>
              setEventsRefreshKey((current) => current + 1)
            }
            className="inline-flex items-center gap-2 text-sm font-semibold text-heritage-800 hover:text-heritage-950"
          >
            <RefreshCw size={14} />
            Try again
          </button>
        </div>
      );
    }

    if (!events.length) {
      return (
        <div className="rounded-2xl border border-ivory-200 bg-white p-6 text-center space-y-2">
          <Calendar
            size={24}
            className="mx-auto text-heritage-800/60"
          />

          <h3 className="font-heading text-lg font-semibold text-heritage-950">
            No upcoming events
          </h3>

          <p className="text-sm leading-relaxed text-ink-muted">
            There are no published reunions or events for your Class Set at the moment.
          </p>
        </div>
      );
    }

    return events.map((event) => {
      const dateParts = getEventDateParts(event.startAt);
      const dateTime = formatEventDateTime(event.startAt);
      const eventLocation = getEventLocation(event);

      return (
        <Link
          key={event._id}
          to={`/dashboard/member/events/${encodeURIComponent(event.slug)}`}
          state={{
            source: "class-set",
            from: location.pathname,
          }}
          className="group flex items-stretch gap-4 rounded-2xl border border-ivory-200/90 bg-white p-4 sm:p-5 shadow-2xs transition-all hover:border-heritage-800/35 hover:bg-[#fffdfb]"
        >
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

          <div className="min-w-0 flex-1 space-y-2">
            <div className="flex flex-wrap items-center gap-1.5 text-xs">
              <span className="inline-flex items-center gap-1 rounded-full border border-sky-200 bg-[#f2f7fc] px-2.5 py-0.5 font-medium text-sky-900">
                <HelpCircle size={11} />
                <span>Class Set event</span>
              </span>

              {event.eventType && (
                <span className="font-medium text-ink-muted">
                  {formatCategory(event.eventType)}
                </span>
              )}
            </div>

            <h3 className="font-heading text-lg font-semibold leading-snug text-heritage-950 group-hover:text-heritage-800 transition-colors">
              {event.title}
            </h3>

            {event.description && (
              <p className="text-xs sm:text-sm leading-relaxed text-ink-muted line-clamp-2">
                {event.description}
              </p>
            )}

            <div className="pt-1 space-y-1 text-xs text-ink-muted">
              {dateTime && (
                <p className="flex items-center gap-1.5">
                  <Calendar size={13} className="shrink-0" />
                  <span>{dateTime}</span>
                </p>
              )}

              {eventLocation && (
                <p className="flex items-center gap-1.5">
                  <MapPin size={13} className="shrink-0" />
                  <span className="truncate">{eventLocation}</span>
                </p>
              )}
            </div>
          </div>
        </Link>
      );
    });
  };

  return (
    <section
      aria-label="Set notices and reunions"
      className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
    >
      {/* Left Column: Set notices */}
      <div className="lg:col-span-7 space-y-4">
        <div className="flex items-center gap-2.5">
          <Megaphone
            size={19}
            strokeWidth={1.8}
            className="text-heritage-800"
          />

          <h2 className="font-heading text-xl sm:text-2xl font-semibold tracking-tight text-heritage-950">
            {noticesTitle}
          </h2>
        </div>

        <div className="space-y-4">
          {renderNotices()}
        </div>
      </div>

      {/* Right Column: Reunions and events */}
      <div className="lg:col-span-5 space-y-4">
        <div className="flex items-center gap-2.5">
          <Calendar
            size={19}
            strokeWidth={1.8}
            className="text-heritage-800"
          />

          <h2 className="font-heading text-xl sm:text-2xl font-semibold tracking-tight text-heritage-950">
            {eventsTitle}
          </h2>
        </div>

        <div className="space-y-4">
          {renderEvents()}
        </div>
      </div>
    </section>
  );
}

export default SetNoticesAndEventsSection;
