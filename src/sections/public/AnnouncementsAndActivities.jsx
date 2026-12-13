import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Megaphone,
  Circle,
  AlertTriangle,
  FlaskConical,
  Link2,
  MessageCircle,
  Mail,
  Share2,
  Calendar,
  MapPin,
  Check,
} from "lucide-react";
import Container from "../../components/public/layout/Container.jsx";

const DEFAULT_ANNOUNCEMENTS = [
  {
    id: "scheduled-notice",
    priority: "general", // "general" | "important"
    badgeLabel: "General",
    category: "General News",
    date: "1 December 2026",
    isDemo: true,
    title: "Example: Scheduled notice awaiting publication",
    summary: "Demonstrates a scheduled announcement in the administration area.",
    slug: "/announcements/scheduled-notice",
  },
  {
    id: "registration-opening",
    priority: "important",
    badgeLabel: "Important",
    category: "General News",
    date: "18 November 2026",
    isDemo: true,
    title: "Example: Registration opening date to be announced",
    summary:
      "Online registration will open after the association approves the process. This example shows how a high-priority notice appears.",
    slug: "/announcements/registration-opening",
  },
];

const DEFAULT_ACTIVITIES = [
  {
    id: "agm-2027",
    month: "FEB",
    day: "20",
    year: "2027",
    statusLabel: "Upcoming",
    isDemo: true,
    title: "Example: Annual General Meeting",
    dateTime: "20 February 2027, 10:00 WAT",
    location: "In person and online: Venue to be confirmed (example)",
    slug: "/events/agm-2027",
  },
];

function AnnouncementsAndActivities({
  announcements = DEFAULT_ANNOUNCEMENTS,
  activities = DEFAULT_ACTIVITIES,
  announcementsTo = "/announcements",
  eventsTo = "/events",
}) {
  const [copiedId, setCopiedId] = useState(null);

  const getShareUrl = (slug) =>
    typeof window !== "undefined" ? `${window.location.origin}${slug}` : slug;

  const handleCopyLink = async (item) => {
    const url = getShareUrl(item.slug);
    try {
      await navigator.clipboard.writeText(url);
      setCopiedId(item.id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      // Fallback if clipboard permission is blocked
    }
  };

  const handleNativeShare = async (item) => {
    const url = getShareUrl(item.slug);
    if (navigator.share) {
      try {
        await navigator.share({
          title: item.title,
          text: item.summary,
          url,
        });
      } catch {
        // User cancelled share sheet
      }
    } else {
      handleCopyLink(item);
    }
  };

  return (
    <section className="py-14 lg:px-12 sm:py-20 border bg-heritage-50/70">
      <Container size="wide">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-start">
          {/* LEFT COLUMN: Latest Announcements */}
          <div className="lg:col-span-6 space-y-6">
            {/* Header Row */}
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="space-y-1">
                <p className="text-xs font-bold uppercase tracking-[0.14em] text-heritage-700">
                  NOTICES
                </p>
                <h2 className="text-heritage-900 font-medium text-xl lg:text-4xl">
                  Latest announcements
                </h2>
              </div>

              <Link
                to={announcementsTo}
                className="inline-flex items-center justify-center rounded-xl border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-heritage-900 shadow-2xs transition-colors hover:bg-heritage-50"
              >
                All announcements
              </Link>
            </div>

            {/* Announcement Cards */}
            <div className="space-y-4">
              {announcements.map((item) => {
                const isImportant = item.priority === "important";
                const shareUrl = encodeURIComponent(getShareUrl(item.slug));
                const shareText = encodeURIComponent(
                  `${item.title} - ${getShareUrl(item.slug)}`
                );

                return (
                  <article
                    key={item.id}
                    className={`rounded-2xl border border-gray-200/90 bg-white p-5 sm:p-6 shadow-2xs border-l-4 ${
                      isImportant
                        ? "border-l-heritage-800"
                        : "border-l-heritage-200"
                    }`}
                  >
                    <div className="flex items-start gap-3.5 sm:gap-4">
                      {/* Left Megaphone Badge */}
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-heritage-50 text-heritage-700">
                        <Megaphone size={18} strokeWidth={2} />
                      </div>

                      {/* Card Body */}
                      <div className="min-w-0 flex-1 space-y-2.5">
                        {/* Meta Pills */}
                        <div className="flex flex-wrap items-center gap-2 text-xs">
                          {isImportant ? (
                            <span className="inline-flex items-center gap-1 rounded-full border border-heritage-200 bg-heritage-50 px-2.5 py-0.5 font-medium text-heritage-800">
                              <AlertTriangle size={12} />
                              <span>{item.badgeLabel}</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 rounded-full border border-gray-300 bg-white px-2.5 py-0.5 font-medium text-gray-700">
                              <Circle size={10} />
                              <span>{item.badgeLabel}</span>
                            </span>
                          )}

                          <span className="font-medium text-gray-700">
                            {item.category}
                          </span>
                          <span className="text-gray-400">&middot;</span>
                          <span className="text-gray-600">{item.date}</span>

                         
                        </div>

                        {/* Title & Summary */}
                        <h3 className="font-heading text-base sm:text-lg font-bold text-heritage-900 leading-snug">
                          <Link
                            to={item.slug}
                            className="hover:text-heritage-700 transition-colors"
                          >
                            {item.title}
                          </Link>
                        </h3>

                        <p className="text-sm text-ink-muted leading-relaxed">
                          {item.summary}
                        </p>

                        {/* Share Actions Bar */}
                        <div className="pt-2 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs sm:text-sm font-medium text-gray-700">
                          <button
                            type="button"
                            onClick={() => handleCopyLink(item)}
                            className="inline-flex items-center gap-1.5 hover:text-heritage-800 transition-colors cursor-pointer"
                          >
                            {copiedId === item.id ? (
                              <>
                                <Check size={15} className="text-emerald-600" />
                                <span className="text-emerald-700">Copied</span>
                              </>
                            ) : (
                              <>
                                <Link2 size={15} />
                                <span>Copy link</span>
                              </>
                            )}
                          </button>

                          <a
                            href={`https://wa.me/?text=${shareText}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 hover:text-heritage-800 transition-colors"
                          >
                            <MessageCircle size={15} />
                            <span>WhatsApp</span>
                          </a>

                          <a
                            href={`mailto:?subject=${encodeURIComponent(
                              item.title
                            )}&body=${shareText}`}
                            className="inline-flex items-center gap-1.5 hover:text-heritage-800 transition-colors"
                          >
                            <Mail size={15} />
                            <span>Email</span>
                          </a>

                          <button
                            type="button"
                            onClick={() => handleNativeShare(item)}
                            className="inline-flex items-center gap-1.5 hover:text-heritage-800 transition-colors cursor-pointer"
                          >
                            <Share2 size={15} />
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

          {/* RIGHT COLUMN: Upcoming Activities */}
          <div className="lg:col-span-6 space-y-6">
            {/* Header Row */}
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="space-y-1">
                <p className="text-xs font-bold uppercase tracking-[0.14em] text-heritage-700">
                  GET TOGETHER
                </p>
                <h2 className="text-heritage-900 font-medium text-xl lg:text-4xl">
                  Upcoming activities
                </h2>
              </div>

              <Link
                to={eventsTo}
                className="inline-flex items-center justify-center rounded-xl border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-heritage-900 shadow-2xs transition-colors hover:bg-heritage-50"
              >
                All events
              </Link>
            </div>

            {/* Activity Cards */}
            <div className="space-y-4">
              {activities.map((event) => (
                <article
                  key={event.id}
                  className="rounded-2xl border border-gray-200/90 bg-white p-5 sm:p-6 shadow-2xs flex items-start gap-4 sm:gap-5"
                >
                  {/* Calendar Date Box */}
                  <div className="flex w-16 sm:w-18 shrink-0 flex-col items-center justify-center rounded-xl border border-heritage-200/70 bg-heritage-50/70 py-2.5 text-center">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-heritage-700">
                      {event.month}
                    </span>
                    <span className="font-heading text-2xl sm:text-3xl font-bold leading-tight text-heritage-900">
                      {event.day}
                    </span>
                    <span className="text-xs font-medium text-gray-500">
                      {event.year}
                    </span>
                  </div>

                  {/* Event Details */}
                  <div className="min-w-0 flex-1 space-y-2.5">
                    {/* Status & Demo Badges */}
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="inline-flex items-center gap-1 rounded-full border border-heritage-200 bg-heritage-50 px-2.5 py-0.5 font-medium text-heritage-800">
                        <AlertTriangle size={12} />
                        <span>{event.statusLabel}</span>
                      </span>

                      
                    </div>

                    {/* Event Title */}
                    <h3 className="font-heading text-base sm:text-lg font-bold text-heritage-900 leading-snug">
                      <Link
                        to={event.slug}
                        className="hover:text-heritage-700 transition-colors"
                      >
                        {event.title}
                      </Link>
                    </h3>

                    {/* Time & Venue Rows */}
                    <div className="space-y-1.5 text-xs sm:text-sm text-gray-600">
                      <div className="flex items-center gap-2">
                        <Calendar
                          size={15}
                          className="shrink-0 text-gray-400"
                        />
                        <span>{event.dateTime}</span>
                      </div>

                      <div className="flex items-start gap-2">
                        <MapPin
                          size={15}
                          className="mt-0.5 shrink-0 text-gray-400"
                        />
                        <span>{event.location}</span>
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}

export default AnnouncementsAndActivities;