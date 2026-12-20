
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Megaphone,
  Circle,
  AlertTriangle,
  Link2,
  MessageCircle,
  Mail,
  Share2,
  Calendar,
  MapPin,
  Check,
} from "lucide-react";

import Container from "../../components/public/layout/Container.jsx";
import { getPublicAnnouncements } from "../../services/Announcement/announcementService.js";

const CATEGORY_MAP = {
  general_news: "General News",
  class_set_updates: "Class Set Updates",
  meetings_events: "Meetings & Events",
  welfare_information: "Welfare Information",
  school_development: "School Development",
  heritage_history: "Heritage & History",
};

const PRIORITY_LABELS = {
  urgent: "Urgent",
  important: "Important",
  general: "General",
};

function formatAnnouncement(announcement) {
  const dateValue =
    announcement.publishedAt || announcement.createdAt;

  return {
    id: announcement._id,
    slug: announcement.slug || "",
    title: announcement.title || "",
    summary:
      announcement.summary ||
      announcement.content ||
      "",
    priority: announcement.priority || "general",
    badgeLabel:
      PRIORITY_LABELS[announcement.priority] || "General",
    category:
      CATEGORY_MAP[announcement.category] ||
      announcement.category?.replaceAll("_", " ") ||
      "Announcement",
    date: dateValue
      ? new Date(dateValue).toLocaleDateString("en-GB", {
          day: "numeric",
          month: "long",
          year: "numeric",
        })
      : "",
    sortDate: dateValue ? new Date(dateValue).getTime() : 0,
  };
}

function AnnouncementsAndActivities({
  activities = [
    {
      id: "agm-2027",
      month: "FEB",
      day: "20",
      year: "2027",
      statusLabel: "Upcoming",
      title: "Example: Annual General Meeting",
      dateTime: "20 February 2027, 10:00 WAT",
      location: "In person and online: Venue to be confirmed",
      slug: "/events/agm-2027",
    },
  ],
  announcementsTo = "/announcements",
  eventsTo = "/events",
}) {
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [copiedId, setCopiedId] = useState(null);

  // Fetch announcements using the same public service as the announcements page
  const fetchAnnouncements = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getPublicAnnouncements();

      const formattedAnnouncements = (
        response.announcements || []
      )
        .map(formatAnnouncement)
        .sort((a, b) => b.sortDate - a.sortDate)
        .slice(0, 3);

      setAnnouncements(formattedAnnouncements);
    } catch (error) {
      console.error("Homepage announcements error:", error);

      setError(
        error.message || "Unable to load announcements."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnnouncements();
  }, []);

  const getAnnouncementUrl = (item) => {
    if (!item.slug) return "";

    const path = `/announcements/${encodeURIComponent(item.slug)}`;

    return typeof window !== "undefined"
      ? `${window.location.origin}${path}`
      : path;
  };

  const handleCopyLink = async (item) => {
    const url = getAnnouncementUrl(item);

    if (!url) return;

    try {
      await navigator.clipboard.writeText(url);

      setCopiedId(item.id);

      setTimeout(() => {
        setCopiedId(null);
      }, 2000);
    } catch (error) {
      console.error("Unable to copy announcement link:", error);
    }
  };

  const handleNativeShare = async (item) => {
    const url = getAnnouncementUrl(item);

    if (!url) return;

    try {
      if (navigator.share) {
        await navigator.share({
          title: item.title,
          text: item.summary,
          url,
        });
      } else {
        await handleCopyLink(item);
      }
    } catch (error) {
      if (error.name !== "AbortError") {
        console.error("Announcement sharing error:", error);
      }
    }
  };

  return (
    <section className="py-14 lg:px-12 sm:py-20 border bg-heritage-50/70">
      <Container size="wide">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-start">

          {/* LEFT COLUMN: Latest Announcements */}
          <div className="lg:col-span-6 space-y-6">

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

              {loading ? (
                <div className="rounded-2xl border border-gray-200 bg-white p-8 text-center">
                  <p className="text-sm text-ink-muted">
                    Loading latest announcements...
                  </p>
                </div>
              ) : error ? (
                <div className="rounded-2xl border border-gray-200 bg-white p-8 text-center space-y-3">
                  <p className="text-sm text-ink-muted">
                    Unable to load announcements.
                  </p>

                  <button
                    type="button"
                    onClick={fetchAnnouncements}
                    className="text-sm font-semibold text-heritage-800 hover:underline cursor-pointer"
                  >
                    Try again
                  </button>
                </div>
              ) : announcements.length === 0 ? (
                <div className="rounded-2xl border border-gray-200 bg-white p-8 text-center">
                  <p className="text-sm text-ink-muted">
                    There are no announcements to display at the moment.
                  </p>
                </div>
              ) : (
                announcements.map((item) => {
                  const isImportant =
                    item.priority === "important" ||
                    item.priority === "urgent";

                  const shareUrl = getAnnouncementUrl(item);

                  const shareText = encodeURIComponent(
                    `${item.title} - ${shareUrl}`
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

                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-heritage-50 text-heritage-700">
                          <Megaphone size={18} strokeWidth={2} />
                        </div>

                        <div className="min-w-0 flex-1 space-y-2.5">

                          {/* Meta information */}
                          <div className="flex flex-wrap items-center gap-2 text-xs">

                            <span
                              className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-medium ${
                                isImportant
                                  ? "border-heritage-200 bg-heritage-50 text-heritage-800"
                                  : "border-gray-300 bg-white text-gray-700"
                              }`}
                            >
                              {isImportant ? (
                                <AlertTriangle size={12} />
                              ) : (
                                <Circle size={10} />
                              )}

                              <span>{item.badgeLabel}</span>
                            </span>

                            <span className="font-medium text-gray-700">
                              {item.category}
                            </span>

                            <span className="text-gray-400">
                              &middot;
                            </span>

                            <span className="text-gray-600">
                              {item.date}
                            </span>
                          </div>

                          {/* Title */}
                          <h3 className="font-heading text-base sm:text-lg font-bold text-heritage-900 leading-snug">
                            {item.slug ? (
                              <Link
                                to={`/announcements/${encodeURIComponent(item.slug)}`}
                                className="hover:text-heritage-700 transition-colors"
                              >
                                {item.title}
                              </Link>
                            ) : (
                              item.title
                            )}
                          </h3>

                          {/* Summary */}
                          <p className="text-sm text-ink-muted leading-relaxed line-clamp-3">
                            {item.summary}
                          </p>

                          {/* Share actions */}
                          <div className="pt-2 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs sm:text-sm font-medium text-gray-700">

                            <button
                              type="button"
                              onClick={() => handleCopyLink(item)}
                              disabled={!item.slug}
                              className="inline-flex items-center gap-1.5 hover:text-heritage-800 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                              {copiedId === item.id ? (
                                <>
                                  <Check
                                    size={15}
                                    className="text-emerald-600"
                                  />
                                  <span className="text-emerald-700">
                                    Copied
                                  </span>
                                </>
                              ) : (
                                <>
                                  <Link2 size={15} />
                                  <span>Copy link</span>
                                </>
                              )}
                            </button>

                            <a
                              href={
                                shareUrl
                                  ? `https://wa.me/?text=${shareText}`
                                  : undefined
                              }
                              target="_blank"
                              rel="noopener noreferrer"
                              aria-disabled={!item.slug}
                              className="inline-flex items-center gap-1.5 hover:text-heritage-800 transition-colors"
                            >
                              <MessageCircle size={15} />
                              <span>WhatsApp</span>
                            </a>

                            <a
                              href={
                                shareUrl
                                  ? `mailto:?subject=${encodeURIComponent(item.title)}&body=${shareText}`
                                  : undefined
                              }
                              aria-disabled={!item.slug}
                              className="inline-flex items-center gap-1.5 hover:text-heritage-800 transition-colors"
                            >
                              <Mail size={15} />
                              <span>Email</span>
                            </a>

                            <button
                              type="button"
                              onClick={() => handleNativeShare(item)}
                              disabled={!item.slug}
                              className="inline-flex items-center gap-1.5 hover:text-heritage-800 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                              <Share2 size={15} />
                              <span>Share</span>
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

          {/* RIGHT COLUMN: Upcoming Activities */}
          <div className="lg:col-span-6 space-y-6">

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

                  <div className="min-w-0 flex-1 space-y-2.5">

                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="inline-flex items-center gap-1 rounded-full border border-heritage-200 bg-heritage-50 px-2.5 py-0.5 font-medium text-heritage-800">
                        <AlertTriangle size={12} />
                        <span>{event.statusLabel}</span>
                      </span>
                    </div>

                    <h3 className="font-heading text-base sm:text-lg font-bold text-heritage-900 leading-snug">
                      <Link
                        to={event.slug}
                        className="hover:text-heritage-700 transition-colors"
                      >
                        {event.title}
                      </Link>
                    </h3>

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
