import React, { useState } from "react";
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
  FlaskConical,
  Check,
} from "lucide-react";

const DEFAULT_ANNOUNCEMENTS = [
  {
    id: "ann-1",
    badge: "Urgent",
    badgeTone: "urgent",
    category: "Meetings and Events",
    dateLabel: "15 November 2026",
    isDemo: true,
    title: "Example: Notice of Annual General Meeting",
    excerpt:
      "This example shows how a formal meeting notice appears. Notice is hereby given that the Annual General Meeting of the association will hold on...",
    readMoreTo: "/dashboard/member/info/ann-1",
    shareUrl: "https://mogsosa.org/dashboard/member/info/ann-1",
  },
  {
    id: "ann-2",
    badge: "General",
    badgeTone: "general",
    category: "General News",
    dateLabel: "1 December 2026",
    isDemo: true,
    title: "Example: Class Set Directory & Privacy Update",
    excerpt:
      "Review how your contact details and graduating set visibility appear to verified old students across chapters.",
    readMoreTo: "/dashboard/member/info/ann-2",
    shareUrl: "https://mogsosa.org/dashboard/member/info/ann-2",
  },
];

const DEFAULT_EVENTS = [
  {
    id: "evt-1",
    month: "JAN",
    day: "16",
    year: "2027",
    statusLabel: "Upcoming",
    audienceLabel: "Members only",
    isDemo: true,
    title: "Example: Diaspora members' online gathering",
    dateTime: "16 January 2027, 17:00 WAT",
    location: "Online",
    to: "/dashboard/member/events/evt-1",
  },
  {
    id: "evt-2",
    month: "FEB",
    day: "20",
    year: "2027",
    statusLabel: "Upcoming",
    audienceLabel: "Members only",
    isDemo: true,
    title: "Example: Annual General Meeting",
    dateTime: "20 February 2027, 10:00 WAT",
    location: "In person and online: Venue to be confirm...",
    to: "/dashboard/member/events/evt-2",
  },
];

function DashboardFeedSection({
  infoTitle = "Information centre",
  unreadCount = 15,
  announcements = DEFAULT_ANNOUNCEMENTS,
  infoViewAllTo = "/dashboard/member/info",
  eventsTitle = "Upcoming events",
  events = DEFAULT_EVENTS,
  eventsViewAllTo = "/dashboard/member/events",
  onShareAnnouncement = null,
}) {
  const [copiedId, setCopiedId] = useState(null);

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
    <section
      aria-label="Information centre and upcoming events"
      className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
    >
      {/* Left Column: Information centre */}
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
            {unreadCount > 0 ? `${unreadCount} unread` : "View all"}
          </Link>
        </div>

        <div className="space-y-4">
          {announcements.map((item) => {
            const shareLinks = buildShareLinks(item);
            const isUrgent = item.badgeTone === "urgent";
            const isCopied = copiedId === item.id;

            return (
              <article
                key={item.id}
                className="relative overflow-hidden rounded-2xl border border-ivory-200/90 bg-white p-5 sm:p-6 pl-6 sm:pl-7 shadow-2xs space-y-4"
              >
                {/* Left Accent Stripe */}
                <span
                  aria-hidden="true"
                  className={`absolute inset-y-0 left-0 w-1.5 ${
                    isUrgent ? "bg-[#9b1c1c]" : "bg-heritage-800/40"
                  }`}
                />

                <div className="flex items-start gap-3.5">
                  <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-red-200/80 bg-[#fdf3f2] text-heritage-800">
                    <Megaphone size={16} strokeWidth={1.8} />
                  </span>

                  <div className="min-w-0 flex-1 space-y-2.5">
                    {/* Status & Category Row */}
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-semibold ${
                          isUrgent
                            ? "border-red-200 bg-red-50 text-red-700"
                            : "border-ivory-300 bg-ivory-50 text-heritage-950"
                        }`}
                      >
                        <span>{item.badge}</span>
                      </span>

                      <span className="font-semibold text-heritage-950">
                        {item.category}
                      </span>
                    </div>

                    {/* Date & Demo Pill */}
                    <div className="flex flex-wrap items-center gap-2 text-xs text-ink-muted">
                      <span>{item.dateLabel}</span>
                      {item.isDemo && (
                        <span className="inline-flex items-center gap-1 rounded-full border border-sky-200 bg-[#f2f7fc] px-2.5 py-0.5 text-[11px] font-medium text-sky-900">
                          <FlaskConical size={11} />
                          <span>Demo</span>
                        </span>
                      )}
                    </div>

                    {/* Announcement Title */}
                    <h3 className="font-heading text-xl sm:text-2xl font-semibold leading-snug text-heritage-950">
                      {item.title}
                    </h3>

                    {/* Excerpt */}
                    <p className="text-sm leading-relaxed text-ink-muted">
                      {item.excerpt}
                    </p>

                    {/* Read More Link */}
                    <div className="pt-1">
                      <Link
                        to={item.readMoreTo}
                        className="inline-block text-sm font-semibold text-heritage-800 hover:underline underline-offset-4"
                      >
                        Read the full announcement
                      </Link>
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
                          onShareAnnouncement && onShareAnnouncement("email", item)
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
      </div>

      {/* Right Column: Upcoming events */}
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
          {events.map((event) => (
            <Link
              key={event.id}
              to={event.to}
              className="group flex items-stretch gap-4 rounded-2xl border border-ivory-200/90 bg-white p-4 sm:p-5 shadow-2xs transition-all hover:border-heritage-800/35 hover:bg-[#fffdfb]"
            >
              {/* Date Badge Box */}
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
                    <span className="inline-flex items-center rounded-full border border-amber-300/80 bg-[#fcf5e8] px-2.5 py-0.5 font-semibold text-amber-900">
                      {event.statusLabel}
                    </span>
                  )}
                  {event.audienceLabel && (
                    <span className="inline-flex items-center rounded-full border border-ivory-300 bg-ivory-50 px-2.5 py-0.5 font-medium text-heritage-950">
                      {event.audienceLabel}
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

                <div className="space-y-1 text-xs text-ink-muted">
                  {event.dateTime && (
                    <p className="flex items-center gap-1.5">
                      <Clock size={13} className="shrink-0 text-ink-muted" />
                      <span>{event.dateTime}</span>
                    </p>
                  )}
                  {event.location && (
                    <p className="flex items-center gap-1.5">
                      <MapPin size={13} className="shrink-0 text-ink-muted" />
                      <span className="truncate">{event.location}</span>
                    </p>
                  )}
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

export default DashboardFeedSection;