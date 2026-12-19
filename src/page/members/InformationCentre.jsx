import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  FlaskConical,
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
} from "lucide-react";

const CATEGORY_FILTERS = [
  "Everything",
  "Important",
  "Set of 1985",
  "General News",
  "Class-Set Updates",
  "Meetings and Events",
  "Welfare Information",
  "School Development",
  "Heritage and History",
];

const DEFAULT_ANNOUNCEMENTS = [
  {
    id: "ann-agm-notice",
    badge: "Urgent",
    badgeTone: "urgent",
    category: "Meetings and Events",
    tags: ["Everything", "Important", "Meetings and Events"],
    dateLabel: "15 November 2026",
    isDemo: true,
    title: "Example: Notice of Annual General Meeting",
    excerpt:
      "This example shows how a formal meeting notice appears. Notice is hereby given that the Annual General Meeting of the association will hold on the date shown on the events page. All verified members ar...",
    readMoreTo: "/dashboard/member/info/ann-agm-notice",
    shareUrl: "https://mogsosa.org/dashboard/member/info/ann-agm-notice",
    unread: true,
    archived: false,
  },
  {
    id: "ann-set-briefing",
    badge: "Important",
    badgeTone: "important",
    category: "Class-Set Updates",
    tags: ["Everything", "Important", "Set of 1985", "Class-Set Updates"],
    dateLabel: "10 November 2026",
    isDemo: true,
    title: "Example: Set representatives invited to a briefing",
    excerpt:
      "An example notice addressed to class-set chairmen and appointed verifiers regarding upcoming directory and set verification milestones.",
    readMoreTo: "/dashboard/member/info/ann-set-briefing",
    shareUrl: "https://mogsosa.org/dashboard/member/info/ann-set-briefing",
    unread: true,
    archived: false,
  },
  {
    id: "ann-general-update",
    badge: "General",
    badgeTone: "general",
    category: "General News",
    tags: ["Everything", "General News", "School Development"],
    dateLabel: "28 October 2026",
    isDemo: true,
    title: "Example: Campus heritage & development bulletin",
    excerpt:
      "A summary of recent alumni coordination efforts and upcoming updates across sets and chapters.",
    readMoreTo: "/dashboard/member/info/ann-general-update",
    shareUrl: "https://mogsosa.org/dashboard/member/info/ann-general-update",
    unread: false,
    archived: false,
  },
];

const DEFAULT_UPCOMING_EVENTS = [
  {
    id: "evt-diaspora-2027",
    month: "JAN",
    day: "16",
    year: "2027",
    statusLabel: "Upcoming",
    audienceLabel: "Members only",
    isDemo: true,
    title: "Example: Diaspora members' online gathering",
    dateTime: "16 January 2027, 17:00 WAT",
    location: "Online",
    isOnline: true,
    to: "/dashboard/member/events/evt-diaspora-2027",
  },
  {
    id: "evt-agm-2027",
    month: "FEB",
    day: "20",
    year: "2027",
    statusLabel: "Upcoming",
    audienceLabel: "Members only",
    isDemo: true,
    title: "Example: Annual General Meeting",
    dateTime: "20 February 2027, 10:00 WAT",
    location: "In person and online: Venue to be confirm...",
    isOnline: false,
    to: "/dashboard/member/events/evt-agm-2027",
  },
];

function InformationCentre({
  announcements = DEFAULT_ANNOUNCEMENTS,
  upcomingEvents = DEFAULT_UPCOMING_EVENTS,
  initialUnreadTotal = 15,
  onShareAnnouncement = null,
}) {
  const [selectedCategory, setSelectedCategory] = useState("Everything");
  const [statusTab, setStatusTab] = useState("unread"); // "unread" | "all" | "archive"
  const [copiedId, setCopiedId] = useState(null);

  const [readIds, setReadIds] = useState(() =>
    announcements.filter((item) => !item.unread).map((item) => item.id)
  );
  const [archivedIds, setArchivedIds] = useState(() =>
    announcements.filter((item) => item.archived).map((item) => item.id)
  );

  const extraUnreadOffset = Math.max(
    0,
    initialUnreadTotal - announcements.filter((a) => a.unread).length
  );

  const unreadCount = useMemo(() => {
    const activeUnread = announcements.filter(
      (item) =>
        item.unread &&
        !readIds.includes(item.id) &&
        !archivedIds.includes(item.id)
    ).length;
    return activeUnread + extraUnreadOffset;
  }, [announcements, readIds, archivedIds, extraUnreadOffset]);

  const allCount = useMemo(() => {
    const nonArchived = announcements.filter(
      (item) => !archivedIds.includes(item.id)
    ).length;
    return nonArchived + extraUnreadOffset;
  }, [announcements, archivedIds, extraUnreadOffset]);

  const archiveCount = archivedIds.length;

  const visibleAnnouncements = useMemo(() => {
    return announcements.filter((item) => {
      const isArchived = archivedIds.includes(item.id);
      const isUnread = item.unread && !readIds.includes(item.id) && !isArchived;

      if (statusTab === "archive" && !isArchived) return false;
      if (statusTab !== "archive" && isArchived) return false;
      if (statusTab === "unread" && !isUnread) return false;

      if (selectedCategory === "Everything") return true;
      return (
        item.category === selectedCategory ||
        item.badge === selectedCategory ||
        (Array.isArray(item.tags) && item.tags.includes(selectedCategory))
      );
    });
  }, [announcements, statusTab, selectedCategory, readIds, archivedIds]);

  const markAsRead = (id) => {
    setReadIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
  };

  const toggleArchive = (id) => {
    setArchivedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleCopyLink = async (item) => {
    const url = item.shareUrl || window.location.href;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedId(item.id);
      window.setTimeout(() => setCopiedId(null), 2000);
    } catch {
      setCopiedId(null);
    }
    if (onShareAnnouncement) {
      onShareAnnouncement("copy", item);
    }
  };

  const buildShareLinks = (item) => {
    const url = encodeURIComponent(item.shareUrl || window.location.href);
    const text = encodeURIComponent(`${item.title} - MOGSOSA`);
    return {
      whatsapp: `https://wa.me/?text=${text}%20${url}`,
      email: `mailto:?subject=${text}&body=${text}%0A${url}`,
    };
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
          News and notices for you and your graduating set, upcoming events and
          documents.
        </p>
      </div>

      

      {/* Two-Column Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
        {/* Left Column: Filters, Status Sub-Tabs & Announcements */}
        <div className="lg:col-span-7 space-y-5">
          {/* Topic Filter Pills */}
          <div
            role="group"
            aria-label="Filter announcements by category"
            className="flex flex-wrap items-center gap-2"
          >
            {CATEGORY_FILTERS.map((category) => {
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
                  className={`rounded-full px-4 py-2 text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                    active
                      ? "bg-heritage-800 text-white shadow-2xs"
                      : "border border-ivory-300/90 bg-white text-heritage-950 hover:border-heritage-800/40 hover:bg-[#fffdfb]"
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>

          {/* Segmented Read / All / Archive Bar */}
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
              className={`rounded-lg px-3.5 py-2 text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                statusTab === "unread"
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
              className={`rounded-lg px-3.5 py-2 text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                statusTab === "all"
                  ? "bg-white text-heritage-950 shadow-2xs"
                  : "text-ink-muted hover:text-heritage-950"
              }`}
            >
              All ({allCount})
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={statusTab === "archive"}
              onClick={() => setStatusTab("archive")}
              className={`rounded-lg px-3.5 py-2 text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                statusTab === "archive"
                  ? "bg-white text-heritage-950 shadow-2xs"
                  : "text-ink-muted hover:text-heritage-950"
              }`}
            >
              My archive ({archiveCount})
            </button>
          </div>

          {/* Announcement Cards */}
          {visibleAnnouncements.length === 0 ? (
            <div className="rounded-2xl border border-ivory-200 bg-white p-6 text-sm text-ink-muted shadow-2xs space-y-2">
              <p className="font-semibold text-heritage-950">
                No announcements in this view
              </p>
              <p>
                Switch to &ldquo;All&rdquo; or select &ldquo;Everything&rdquo;
                to view example notices.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {visibleAnnouncements.map((item) => {
                const isUrgent = item.badgeTone === "urgent";
                const isImportant = item.badgeTone === "important";
                const isCopied = copiedId === item.id;
                const isArchived = archivedIds.includes(item.id);
                const shareLinks = buildShareLinks(item);

                return (
                  <article
                    key={item.id}
                    className="relative overflow-hidden rounded-2xl border border-ivory-200/90 bg-white p-5 sm:p-6 pl-6 sm:pl-7 shadow-2xs space-y-4"
                  >
                    {/* Left Maroon Accent Stripe */}
                    <span
                      aria-hidden="true"
                      className={`absolute inset-y-0 left-0 w-1.5 ${
                        isUrgent || isImportant
                          ? "bg-[#9b1c1c]"
                          : "bg-heritage-800/35"
                      }`}
                    />

                    <div className="flex items-start gap-3.5">
                      <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-red-200/80 bg-[#fdf3f2] text-heritage-800">
                        <Megaphone size={16} strokeWidth={1.8} />
                      </span>

                      <div className="min-w-0 flex-1 space-y-2.5">
                        {/* Status Pill, Category & Date */}
                        <div className="flex flex-wrap items-center gap-2 text-xs">
                          <span
                            className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-semibold ${
                              isUrgent || isImportant
                                ? "border-red-200 bg-red-50 text-red-700"
                                : "border-ivory-300 bg-ivory-50 text-heritage-950"
                            }`}
                          >
                            {isUrgent ? (
                              <XCircle size={11} strokeWidth={2} />
                            ) : isImportant ? (
                              <AlertTriangle size={11} strokeWidth={2} />
                            ) : null}
                            <span>{item.badge}</span>
                          </span>

                          <span className="font-semibold text-heritage-950">
                            {item.category}
                          </span>

                          {item.dateLabel && (
                            <span className="text-ink-muted">
                              · {item.dateLabel}
                            </span>
                          )}
                        </div>

                        {/* Demo Badge */}
                        {item.isDemo && (
                          <div>
                            <span className="inline-flex items-center gap-1 rounded-full border border-sky-200 bg-[#f2f7fc] px-2.5 py-0.5 text-[11px] font-medium text-sky-900">
                              <FlaskConical size={11} />
                              <span>Demo</span>
                            </span>
                          </div>
                        )}

                        {/* Title */}
                        <h2 className="font-heading text-xl sm:text-2xl font-semibold leading-snug text-heritage-950">
                          {item.title}
                        </h2>

                        {/* Excerpt */}
                        <p className="text-sm leading-relaxed text-ink-muted">
                          {item.excerpt}
                        </p>

                        {/* Read More + Quick Read/Archive Controls */}
                        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                          <Link
                            to={item.readMoreTo}
                            onClick={() => markAsRead(item.id)}
                            className="inline-block text-sm font-semibold text-heritage-800 hover:underline underline-offset-4"
                          >
                            Read the full announcement
                          </Link>

                          <div className="flex items-center gap-3 text-xs font-semibold text-ink-muted">
                            {item.unread && !readIds.includes(item.id) && (
                              <button
                                type="button"
                                onClick={() => markAsRead(item.id)}
                                className="hover:text-heritage-950 transition-colors cursor-pointer"
                              >
                                Mark read
                              </button>
                            )}

                            <button
                              type="button"
                              onClick={() => toggleArchive(item.id)}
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
                                <Check size={14} className="text-emerald-700" />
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
                              onShareAnnouncement &&
                              onShareAnnouncement("whatsapp", item)
                            }
                            className="inline-flex items-center gap-1.5 hover:text-heritage-950 transition-colors"
                          >
                            <MessageCircle size={14} />
                            <span>WhatsApp</span>
                          </a>

                          <a
                            href={shareLinks.email}
                            onClick={() =>
                              onShareAnnouncement &&
                              onShareAnnouncement("email", item)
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
                                navigator
                                  .share({
                                    title: item.title,
                                    text: item.excerpt,
                                    url: item.shareUrl || window.location.href,
                                  })
                                  .catch(() => {});
                              } else {
                                handleCopyLink(item);
                              }
                              if (onShareAnnouncement) {
                                onShareAnnouncement("share", item);
                              }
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
              })}
            </div>
          )}
        </div>

        {/* Right Column: Upcoming events and meetings */}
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

          <div className="space-y-4">
            {upcomingEvents.map((event) => (
              <Link
                key={event.id}
                to={event.to}
                className="group flex items-stretch gap-4 rounded-2xl border border-ivory-200/90 bg-white p-4 sm:p-5 shadow-2xs transition-all hover:border-heritage-800/35 hover:bg-[#fffdfb]"
              >
                {/* Date Box */}
                <div className="flex w-16 shrink-0 flex-col items-center justify-center rounded-xl border border-red-200/80 bg-[#fdf3f2] px-2 py-3 text-center">
                  <span className="text-[11px] font-semibold tracking-wider uppercase text-heritage-800">
                    {event.month}
                  </span>
                  <span className="font-heading text-2xl font-semibold leading-tight text-heritage-950">
                    {event.day}
                  </span>
                  <span className="text-[11px] font-medium text-ink-muted">
                    {event.year}
                  </span>
                </div>

                {/* Event Details */}
                <div className="min-w-0 flex-1 space-y-2">
                  <div className="flex flex-wrap items-center gap-1.5 text-xs">
                    {event.statusLabel && (
                      <span className="inline-flex items-center gap-1 rounded-full border border-red-200/80 bg-[#fdf3f2] px-2.5 py-0.5 font-semibold text-heritage-800">
                        <AlertTriangle size={11} />
                        <span>{event.statusLabel}</span>
                      </span>
                    )}

                    {event.audienceLabel && (
                      <span className="inline-flex items-center gap-1 rounded-full border border-sky-200 bg-[#f2f7fc] px-2.5 py-0.5 font-medium text-sky-900">
                        <HelpCircle size={11} />
                        <span>{event.audienceLabel}</span>
                      </span>
                    )}

                    {event.isDemo && (
                      <span className="inline-flex items-center gap-1 rounded-full border border-sky-200 bg-[#f2f7fc] px-2 py-0.5 text-[11px] font-medium text-sky-900">
                        <FlaskConical size={11} />
                        <span>Demo</span>
                      </span>
                    )}
                  </div>

                  <h3 className="font-heading text-lg font-semibold leading-snug text-heritage-950 group-hover:text-heritage-800 transition-colors">
                    {event.title}
                  </h3>

                  <div className="space-y-1.5 pt-0.5 text-xs text-ink-muted">
                    {event.dateTime && (
                      <p className="flex items-center gap-1.5">
                        <Calendar
                          size={14}
                          className="shrink-0 text-ink-muted"
                        />
                        <span>{event.dateTime}</span>
                      </p>
                    )}

                    {event.location && (
                      <p className="flex items-center gap-1.5">
                        <Globe size={14} className="shrink-0 text-ink-muted" />
                        <span className="truncate">{event.location}</span>
                      </p>
                    )}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </aside>
      </div>
    </div>
  );
}

export default InformationCentre;