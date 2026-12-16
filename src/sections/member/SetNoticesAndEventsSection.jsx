import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  Megaphone,
  AlertTriangle,
  HelpCircle,
  FlaskConical,
  Link2,
  MessageCircle,
  Mail,
  Share2,
  Calendar,
  MapPin,
  Check,
  Circle,
} from "lucide-react";

const DEFAULT_SET_NOTICES = [
  {
    id: "set-notice-1",
    badge: "Important",
    badgeTone: "important",
    category: "Class-Set Updates",
    dateLabel: "10 November 2026",
    audienceLabel: "Members only",
    isDemo: true,
    title: "Example: Set representatives invited to a briefing",
    excerpt:
      "An example notice addressed to class-set chairmen and appointed verifiers.",
    to: "/dashboard/member/info/set-notice-1",
    shareUrl: "https://mogsosa.org/dashboard/member/info/set-notice-1",
  },
  {
    id: "set-notice-2",
    badge: "General",
    badgeTone: "general",
    category: "Class-Set Updates",
    dateLabel: "25 October 2026",
    audienceLabel: "Set of 1985",
    isDemo: true,
    title: "Example: Set of 1985 planning meeting",
    excerpt:
      "An update for members of the 1985 graduating set ahead of the upcoming reunion planning session.",
    to: "/dashboard/member/info/set-notice-2",
    shareUrl: "https://mogsosa.org/dashboard/member/info/set-notice-2",
  },
];

const DEFAULT_REUNION_EVENTS = [
  {
    id: "set-reunion-1",
    month: "APR",
    day: "10",
    year: "2027",
    statusLabel: "Upcoming",
    setLabel: "Set of 1985",
    isDemo: true,
    title: "Example: Set of 1985 reunion",
    description:
      "An example of a graduating-set reunion organised by its representatives.",
    dateTime: "10 April 2027, 12:00 WAT",
    location: "In person: Ibadan (example)",
    to: "/dashboard/member/events/example-set-of-1985-reunion",
  },
];

function SetNoticesAndEventsSection({
  noticesTitle = "Set notices",
  notices = DEFAULT_SET_NOTICES,
  eventsTitle = "Reunions and events",
  events = DEFAULT_REUNION_EVENTS,
  onShareNotice = null,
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
    if (onShareNotice) {
      onShareNotice("copy", item);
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
          {notices.map((item) => {
            const isImportant = item.badgeTone === "important";
            const isCopied = copiedId === item.id;
            const shareLinks = buildShareLinks(item);

            return (
              <article
                key={item.id}
                className="relative overflow-hidden rounded-2xl border border-ivory-200/90 bg-white p-5 sm:p-6 pl-6 sm:pl-7 shadow-2xs space-y-3.5"
              >
                {/* Left Accent Stripe */}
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
                    {/* Priority Badge + Category */}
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
                        <span>{item.badge}</span>
                      </span>

                      <span className="font-semibold text-heritage-950">
                        {item.category}
                      </span>

                      {!isImportant && item.dateLabel && (
                        <span className="text-ink-muted">
                          · {item.dateLabel}
                        </span>
                      )}
                    </div>

                    {/* Date & Audience / Demo Pills */}
                    <div className="flex flex-wrap items-center gap-2 text-xs text-ink-muted">
                      {isImportant && item.dateLabel && (
                        <span>{item.dateLabel}</span>
                      )}

                      {item.audienceLabel && (
                        <span className="inline-flex items-center gap-1 rounded-full border border-sky-200 bg-[#f2f7fc] px-2.5 py-0.5 text-[11px] font-medium text-sky-900">
                          <HelpCircle size={11} />
                          <span>{item.audienceLabel}</span>
                        </span>
                      )}

                      {item.isDemo && (
                        <span className="inline-flex items-center gap-1 rounded-full border border-sky-200 bg-[#f2f7fc] px-2.5 py-0.5 text-[11px] font-medium text-sky-900">
                          <FlaskConical size={11} />
                          <span>Demo</span>
                        </span>
                      )}
                    </div>

                    {/* Title */}
                    <h3 className="font-heading text-xl sm:text-2xl font-semibold leading-snug text-heritage-950">
                      {item.to ? (
                        <Link
                          to={item.to}
                          className="hover:text-heritage-800 transition-colors"
                        >
                          {item.title}
                        </Link>
                      ) : (
                        item.title
                      )}
                    </h3>

                    {/* Excerpt */}
                    {item.excerpt && (
                      <p className="text-sm leading-relaxed text-ink-muted">
                        {item.excerpt}
                      </p>
                    )}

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
                          onShareNotice && onShareNotice("whatsapp", item)
                        }
                        className="inline-flex items-center gap-1.5 hover:text-heritage-950 transition-colors"
                      >
                        <MessageCircle size={14} />
                        <span>WhatsApp</span>
                      </a>

                      <a
                        href={shareLinks.email}
                        onClick={() =>
                          onShareNotice && onShareNotice("email", item)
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
                          if (onShareNotice) {
                            onShareNotice("share", item);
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

      {/* Right Column: Reunions and events */}
      <div className="lg:col-span-5 space-y-4">
        <h2 className="font-heading text-xl sm:text-2xl font-semibold tracking-tight text-heritage-950">
          {eventsTitle}
        </h2>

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

              {/* Event Content */}
              <div className="min-w-0 flex-1 space-y-2">
                <div className="flex flex-wrap items-center gap-1.5 text-xs">
                  {event.statusLabel && (
                    <span className="inline-flex items-center gap-1 rounded-full border border-red-200/80 bg-[#fdf3f2] px-2.5 py-0.5 font-semibold text-heritage-800">
                      <AlertTriangle size={11} />
                      <span>{event.statusLabel}</span>
                    </span>
                  )}

                  {event.setLabel && (
                    <span className="inline-flex items-center gap-1 rounded-full border border-sky-200 bg-[#f2f7fc] px-2.5 py-0.5 font-medium text-sky-900">
                      <HelpCircle size={11} />
                      <span>{event.setLabel}</span>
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

                {event.description && (
                  <p className="text-xs sm:text-sm leading-relaxed text-ink-muted">
                    {event.description}
                  </p>
                )}

                <div className="pt-1 space-y-1 text-xs text-ink-muted">
                  {event.dateTime && (
                    <p className="flex items-center gap-1.5">
                      <Calendar size={13} className="shrink-0 text-ink-muted" />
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

export default SetNoticesAndEventsSection;