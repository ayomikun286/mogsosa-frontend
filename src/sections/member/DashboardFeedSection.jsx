
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Bell,
  Calendar,
  Megaphone,
  Link2,
  MessageCircle,
  Mail,
  Share2,
  Clock,
  MapPin,
  Check,
  AlertCircle,
  LoaderCircle,
} from "lucide-react";

import { getMemberAnnouncements } from "../../services/member/getMemberAnnouncementService.js";
import { getMemberEvents } from "../../services/admin/eventService.js";
const CATEGORY_LABELS = {
  general_news: "General News",
  class_set_updates: "Class Set Updates",
  meetings_events: "Meetings and Events",
  welfare_information: "Welfare Information",
  school_development: "School Development",
  heritage_history: "Heritage and History",
};

const formatAnnouncementDate = (date) => {
  if (!date) return "Recently published";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Recently published";
  }

  return parsedDate.toLocaleDateString("en-GB", {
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
    const date = new Date(event.startAt);

    const dateLabel = date.toLocaleDateString("en-NG", {
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: timezone,
    });

    const startTime = date.toLocaleTimeString("en-NG", {
      hour: "numeric",
      minute: "2-digit",
      timeZone: timezone,
    });

    if (!event.endAt) return `${dateLabel}, ${startTime}`;

    const endTime = new Date(event.endAt).toLocaleTimeString("en-NG", {
      hour: "numeric",
      minute: "2-digit",
      timeZone: timezone,
    });

    return `${dateLabel}, ${startTime} – ${endTime}`;
  } catch {
    return formatAnnouncementDate(event.startAt);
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

const getEventLocation = (event) => {
  const venue = event.venue?.name || event.venue?.address || "";

  if (event.format === "virtual") return "Online";

  if (event.format === "hybrid") {
    return venue ? `${venue} · Online` : "Online";
  }

  return venue || "Venue to be announced";
};



const getPriorityBadge = (priority) => {
  switch (priority) {
    case "urgent":
      return { label: "Urgent", tone: "urgent" };

    case "important":
      return { label: "Important", tone: "important" };

    default:
      return { label: "General", tone: "general" };
  }
};


function DashboardFeedSection({
  infoTitle = "Information centre",
  unreadCount = 0,
  infoViewAllTo = "/dashboard/member/announcements",
  eventsTitle = "Upcoming events",
  eventsViewAllTo = "/dashboard/member/events",
  onShareAnnouncement = null,
}) {
  const [announcements, setAnnouncements] = useState([]);
  const [announcementsLoading, setAnnouncementsLoading] = useState(true);
  const [announcementsError, setAnnouncementsError] = useState("");
  const [copiedId, setCopiedId] = useState(null);


  const [events, setEvents] = useState([]);
  const [eventsLoading, setEventsLoading] = useState(true);
  const [eventsError, setEventsError] = useState("");
  const [eventsRefreshKey, setEventsRefreshKey] = useState(0);

  useEffect(() => {
    let isMounted = true;

    const loadAnnouncements = async () => {
      try {
        setAnnouncementsLoading(true);
        setAnnouncementsError("");

        const response = await getMemberAnnouncements();

        if (!isMounted) return;

        const records = Array.isArray(response?.announcements)
          ? response.announcements.slice(0, 2)
          : [];

        const mappedAnnouncements = records.map((item) => {
          const priority = getPriorityBadge(item.priority);

          return {
            id: item._id,
            title: item.title,
            excerpt: item.summary || item.content || "",
            badge: priority.label,
            badgeTone: priority.tone,
            category:
              CATEGORY_LABELS[item.category] || "General Information",
            dateLabel: formatAnnouncementDate(
              item.publishedAt || item.createdAt
            ),
            shareUrl: `${window.location.origin}${infoViewAllTo}`,
            readMoreTo: infoViewAllTo,
          };
        });

        setAnnouncements(mappedAnnouncements);
      } catch (error) {
        if (!isMounted) return;

        setAnnouncementsError(
          error?.message || "Could not load announcements. Please try again."
        );
      } finally {
        if (isMounted) {
          setAnnouncementsLoading(false);
        }
      }
    };

    loadAnnouncements();

    return () => {
      isMounted = false;
    };
  }, [infoViewAllTo]);

  // Fetch events accessible to the logged-in member.
  useEffect(() => {
    let cancelled = false;

    const loadEvents = async () => {
      setEventsLoading(true);
      setEventsError("");

      try {
        const response = await getMemberEvents({
          page: 1,
          limit: 50,
        });

        if (cancelled) return;

        setEvents(response.events || []);
      } catch (error) {
        if (!cancelled) {
          setEventsError(
            error?.message || "Could not load upcoming events."
          );
        }
      } finally {
        if (!cancelled) {
          setEventsLoading(false);
        }
      }
    };

    loadEvents();

    return () => {
      cancelled = true;
    };
  }, [eventsRefreshKey]);

  // Get the next three published events.
  const upcomingEvents = React.useMemo(() => {
    const now = Date.now();

    return events
      .filter((event) => {
        const eventEnd = new Date(
          event.endAt || event.startAt
        ).getTime();

        return (
          event.status === "published" &&
          event.publicationStatus === "published" &&
          event.startAt &&
          !Number.isNaN(eventEnd) &&
          eventEnd >= now
        );
      })
      .sort(
        (a, b) =>
          new Date(a.startAt).getTime() -
          new Date(b.startAt).getTime()
      )
      .slice(0, 3);
  }, [events]);

  const retryEvents = () => {
    setEventsRefreshKey((previous) => previous + 1);
  };

  const handleCopyLink = async (item) => {
    const url = item.shareUrl || window.location.href;

    try {
      await navigator.clipboard.writeText(url);

      setCopiedId(item.id);

      window.setTimeout(() => {
        setCopiedId((current) => (current === item.id ? null : current));
      }, 2000);
    } catch {
      setCopiedId(null);
    }

    onShareAnnouncement?.("copy", item);
  };

  const buildShareLinks = (item) => {
    const url = encodeURIComponent(item.shareUrl || window.location.href);
    const text = encodeURIComponent(`${item.title} - MOGSOSA`);

    return {
      whatsapp: `https://wa.me/?text=${text}%20${url}`,
      email: `mailto:?subject=${text}&body=${text}%0A${url}`,
    };
  };

  const handleNativeShare = async (item) => {
    const shareData = {
      title: item.title,
      text: item.excerpt,
      url: item.shareUrl || window.location.href,
    };

    try {
      if (navigator.share) {
        await navigator.share(shareData);
        onShareAnnouncement?.("share", item);
      } else {
        await handleCopyLink(item);
      }
    } catch (error) {
      if (error?.name !== "AbortError") {
        await handleCopyLink(item);
      }
    }
  };

  return (
    <section
      aria-label="Information centre and upcoming events"
      className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
    >
      {/* Information Centre */}
      <div className="lg:col-span-7 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Bell size={19} strokeWidth={1.8} className="text-heritage-800" />

            <h2 className="font-heading text-xl sm:text-2xl font-semibold tracking-tight text-heritage-950">
              {infoTitle}
            </h2>
          </div>

          <Link
            to={infoViewAllTo}
            className="text-xs sm:text-sm font-semibold text-ink-muted hover:text-heritage-800 transition-colors"
          >
            View all
            {unreadCount > 0 && (
              <span className="ml-1.5 rounded-full bg-heritage-800 px-2 py-0.5 text-white">
                {unreadCount}
              </span>
            )}
          </Link>
        </div>

        <div className="space-y-4">
          {announcementsLoading ? (
            <div className="flex items-center justify-center gap-3 rounded-2xl border border-ivory-200 bg-white p-8 text-sm text-ink-muted">
              <LoaderCircle size={18} className="animate-spin text-heritage-800" />
              Loading announcements...
            </div>
          ) : announcementsError ? (
            <div className="rounded-2xl border border-red-200 bg-red-50 p-5">
              <div className="flex items-start gap-3">
                <AlertCircle size={19} className="mt-0.5 shrink-0 text-red-600" />

                <div>
                  <h3 className="text-sm font-semibold text-red-900">
                    Unable to load announcements
                  </h3>

                  <p className="mt-1 text-sm text-red-700">
                    {announcementsError}
                  </p>
                </div>
              </div>
            </div>
          ) : announcements.length === 0 ? (
            <div className="rounded-2xl border border-ivory-200 bg-white p-6">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-ivory-100 text-heritage-800">
                <Megaphone size={19} />
              </div>

              <h3 className="mt-3 font-semibold text-heritage-950">
                No announcements yet
              </h3>

              <p className="mt-1 text-sm leading-relaxed text-ink-muted">
                New announcements from MOGSOSA will appear here when they are published.
              </p>
            </div>
          ) : (
            announcements.map((item) => {
              const shareLinks = buildShareLinks(item);
              const isUrgent = item.badgeTone === "urgent";
              const isImportant = item.badgeTone === "important";
              const isCopied = copiedId === item.id;

              return (
                <article
                  key={item.id}
                  className="relative overflow-hidden rounded-2xl border border-ivory-200/90 bg-white p-5 sm:p-6 pl-6 sm:pl-7 shadow-2xs space-y-4"
                >
                  {/* Accent Stripe */}
                  <span
                    aria-hidden="true"
                    className={`absolute inset-y-0 left-0 w-1.5 ${isUrgent
                        ? "bg-[#9b1c1c]"
                        : isImportant
                          ? "bg-amber-500"
                          : "bg-heritage-800/40"
                      }`}
                  />

                  <div className="flex items-start gap-3.5">
                    <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-red-200/80 bg-[#fdf3f2] text-heritage-800">
                      <Megaphone size={16} strokeWidth={1.8} />
                    </span>

                    <div className="min-w-0 flex-1 space-y-2.5">
                      {/* Priority and Category */}
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-semibold ${isUrgent
                              ? "border-red-200 bg-red-50 text-red-700"
                              : isImportant
                                ? "border-amber-200 bg-amber-50 text-amber-800"
                                : "border-ivory-300 bg-ivory-50 text-heritage-950"
                            }`}
                        >
                          {item.badge}
                        </span>

                        <span className="font-semibold text-heritage-950">
                          {item.category}
                        </span>
                      </div>

                      {/* Publication Date */}
                      <p className="text-xs text-ink-muted">
                        {item.dateLabel}
                      </p>

                      {/* Title */}
                      <h3 className="font-heading text-xl sm:text-2xl font-semibold leading-snug text-heritage-950">
                        {item.title}
                      </h3>

                      {/* Excerpt */}
                      <p className="text-sm leading-relaxed text-ink-muted line-clamp-3">
                        {item.excerpt}
                      </p>

                      {/* Read More */}
                      <div className="pt-1">
                        <Link
                          to={item.readMoreTo}
                          className="inline-block text-sm font-semibold text-heritage-800 hover:underline underline-offset-4"
                        >
                          Read the full announcement
                        </Link>
                      </div>

                      {/* Sharing */}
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
                            onShareAnnouncement?.("whatsapp", item)
                          }
                          className="inline-flex items-center gap-1.5 hover:text-heritage-950 transition-colors"
                        >
                          <MessageCircle size={14} />
                          WhatsApp
                        </a>

                        <a
                          href={shareLinks.email}
                          onClick={() =>
                            onShareAnnouncement?.("email", item)
                          }
                          className="inline-flex items-center gap-1.5 hover:text-heritage-950 transition-colors"
                        >
                          <Mail size={14} />
                          Email
                        </a>

                        <button
                          type="button"
                          onClick={() => handleNativeShare(item)}
                          className="inline-flex items-center gap-1.5 hover:text-heritage-950 transition-colors cursor-pointer"
                        >
                          <Share2 size={14} />
                          Share
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })
          )}
        </div>
      </div>

      {/* Upcoming Events */}
      <div className="lg:col-span-5 space-y-4">
        <div className="flex items-center justify-between gap-3">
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

          <Link
            to={eventsViewAllTo}
            className="text-xs sm:text-sm font-semibold text-ink-muted hover:text-heritage-800 transition-colors"
          >
            View all
          </Link>
        </div>

        <div className="space-y-4">
          {eventsLoading ? (
            <div className="flex items-center justify-center gap-3 rounded-2xl border border-ivory-200 bg-white p-8 text-sm text-ink-muted">
              <LoaderCircle
                size={18}
                className="animate-spin text-heritage-800"
              />
              Loading upcoming events...
            </div>
          ) : eventsError ? (
            <div className="rounded-2xl border border-red-200 bg-white p-5">
              <div className="flex items-start gap-3">
                <AlertCircle
                  size={19}
                  className="mt-0.5 shrink-0 text-red-600"
                />

                <div>
                  <h3 className="text-sm font-semibold text-red-900">
                    Unable to load events
                  </h3>

                  <p className="mt-1 text-sm text-red-700">
                    {eventsError}
                  </p>

                  <button
                    type="button"
                    onClick={retryEvents}
                    className="mt-3 text-sm font-semibold text-heritage-800 hover:underline"
                  >
                    Try again
                  </button>
                </div>
              </div>
            </div>
          ) : upcomingEvents.length === 0 ? (
            <div className="rounded-2xl border border-ivory-200 bg-white p-6 text-sm text-ink-muted">
              No upcoming events at the moment.
            </div>
          ) : (
            upcomingEvents.map((event) => {
              const timezone = event.timezone || "Africa/Lagos";

              const dateParts = getEventDateParts(
                event.startAt,
                timezone
              );

              const audienceLabel = getEventAudienceLabel(
                event.audience
              );

              const now = Date.now();
              const startTime = new Date(event.startAt).getTime();
              const endTime = new Date(
                event.endAt || event.startAt
              ).getTime();

              const statusLabel =
                startTime <= now && endTime >= now
                  ? "Happening now"
                  : "Upcoming";

              return (
                <Link
                  key={event._id}
                  to={`/dashboard/member/events/${encodeURIComponent(event.slug)}`}
                  className="group flex items-stretch gap-4 rounded-2xl border border-ivory-200/90 bg-white p-4 sm:p-5 shadow-2xs transition-all hover:border-heritage-800/35 hover:bg-[#fffdfb]"
                >
                  {/* Date Badge */}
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

                  {/* Event Details */}
                  <div className="min-w-0 flex-1 space-y-2">
                    <div className="flex flex-wrap items-center gap-1.5 text-xs">
                      <span className="inline-flex items-center rounded-full border border-amber-300/80 bg-[#fcf5e8] px-2.5 py-0.5 font-semibold text-amber-900">
                        {statusLabel}
                      </span>

                      {audienceLabel && (
                        <span className="inline-flex items-center rounded-full border border-ivory-300 bg-ivory-50 px-2.5 py-0.5 font-medium text-heritage-950">
                          {audienceLabel}
                        </span>
                      )}
                    </div>

                    <h3 className="font-heading text-lg font-semibold leading-snug text-heritage-950 group-hover:text-heritage-800 transition-colors">
                      {event.title}
                    </h3>

                    {(event.subtitle || event.description) && (
                      <p className="text-sm leading-relaxed text-ink-muted line-clamp-2">
                        {(event.subtitle || event.description)
                          .replace(/<[^>]*>/g, "")
                          .trim()}
                      </p>
                    )}

                    <div className="space-y-1 text-xs text-ink-muted">
                      <p className="flex items-center gap-1.5">
                        <Clock
                          size={13}
                          className="shrink-0 text-ink-muted"
                        />
                        <span>{formatEventDateTime(event)}</span>
                      </p>

                      <p className="flex items-center gap-1.5">
                        <MapPin
                          size={13}
                          className="shrink-0 text-ink-muted"
                        />
                        <span className="truncate">
                          {getEventLocation(event)}
                        </span>
                      </p>
                    </div>
                  </div>
                </Link>
              );
            })
          )}
        </div>
      </div>
    </section>
  );
}

export default DashboardFeedSection;
