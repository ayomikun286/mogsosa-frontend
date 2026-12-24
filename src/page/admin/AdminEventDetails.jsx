
import React, { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  AlertTriangle,
  CheckCircle2,
  Calendar,
  Clock,
  MapPin,
  Globe,
  Users,
  Download,
  Ticket,
  ArrowLeft,
  Link2,
  MessageCircle,
  Mail,
  Share2,
  Check,
  LoaderCircle,
  FlaskConical,
} from "lucide-react";


import { useAuth } from "../../context/AuthContext";
import EventResourcesSection from "../../sections/admin/EventResourcesSection.jsx";
import { getManagedEventById } from "../../services/admin/eventService.js";
import EventAttendanceSection from "../../sections/admin/EventAttendanceSection.jsx";
const STATUS_STYLES = {
  draft: "border-ivory-300 bg-[#faf7f2] text-heritage-800",
  pending_pro_review: "border-amber-200 bg-amber-50 text-amber-800",
  published: "border-emerald-200 bg-[#edf8f1] text-emerald-800",
  rejected: "border-red-200 bg-[#fdf3f2] text-red-800",
  cancelled: "border-red-200 bg-red-50 text-red-800",
  archived: "border-ivory-300 bg-ivory-100 text-ink-muted",
};

const STATUS_LABELS = {
  draft: "Draft",
  pending_pro_review: "Pending review",
  published: "Published",
  rejected: "Rejected",
  cancelled: "Cancelled",
  archived: "Archived",
};

const AUDIENCE_LABELS = {
  everyone: "Everyone",
  verified_members: "Verified members",
  executive_only: "Executive members",
  class_set: "Selected Class Set(s)",
};

const EVENT_TYPE_LABELS = {
  general_meeting: "General meeting",
  executive_meeting: "Executive meeting",
  quarterly_meeting: "Quarterly meeting",
  agm: "Annual general meeting",
  webinar: "Webinar",
  reunion: "Reunion",
  social_gathering: "Social gathering",
  briefing: "Briefing",
  other: "Other",
};

const FORMAT_LABELS = {
  in_person: "In person",
  virtual: "Virtual",
  hybrid: "In person and online",
};

const formatDate = (value, options = {}) => {
  if (!value) return "Not specified";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Not specified";

  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    ...options,
  }).format(date);
};

const formatTime = (value, timezone) => {
  if (!value) return "Not specified";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Not specified";

  try {
    return new Intl.DateTimeFormat("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      timeZone: timezone || "Africa/Lagos",
      timeZoneName: "short",
    }).format(date);
  } catch {
    return new Intl.DateTimeFormat("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
    }).format(date);
  }
};

const toCalendarDate = (value) => {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  return date.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
};

function buildGoogleCalendarUrl(event) {
  const title = encodeURIComponent(event.title || "MOGSOSA Event");
  const details = encodeURIComponent(event.subtitle || event.description || "");
  const location = encodeURIComponent(
    event.venueLabel || event.joiningLink || ""
  );

  return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&dates=${event.calendarStart}/${event.calendarEnd}&details=${details}&location=${location}`;
}

function downloadIcsFile(event) {
  const escapeIcs = (value = "") =>
    String(value)
      .replace(/\\/g, "\\\\")
      .replace(/\n/g, "\\n")
      .replace(/,/g, "\\,")
      .replace(/;/g, "\\;");

  const icsContent = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//MOGSOSA//Event Management//EN",
    "BEGIN:VEVENT",
    `UID:${event.id}@mogsosa.org`,
    `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "")}`,
    `DTSTART:${event.calendarStart}`,
    `DTEND:${event.calendarEnd}`,
    `SUMMARY:${escapeIcs(event.title)}`,
    `DESCRIPTION:${escapeIcs(event.subtitle || event.description)}`,
    `LOCATION:${escapeIcs(event.venueLabel || event.joiningLink)}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");

  const blob = new Blob([icsContent], {
    type: "text/calendar;charset=utf-8",
  });

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = `${event.id}.ics`;

  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  URL.revokeObjectURL(url);
}

function AdminEventDetails() {
  const { eventId } = useParams();
  const { user } = useAuth();
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [copiedLink, setCopiedLink] = useState(false);

  useEffect(() => {
    let active = true;

    const fetchEvent = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await getManagedEventById(eventId);

        if (active) {
          setEvent(response.event);
        }
      } catch (err) {
        if (active) {
          setError(err.message || "Unable to load event details.");
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    if (eventId) fetchEvent();

    return () => {
      active = false;
    };
  }, [eventId]);

  const displayEvent = useMemo(() => {
    if (!event) return null;

    const venue = [
      event.venue?.name,
      event.venue?.address,
    ].filter(Boolean);

    const onlineLink = event.onlineMeeting?.joiningUrl || "";

    const format = FORMAT_LABELS[event.format] || event.format || "Not specified";

    const venueLabel =
      venue.join(", ") ||
      (event.format === "virtual" ? "Online event" : "Venue not specified");

    const startAt = event.startAt;
    const endAt = event.endAt;

    return {
      id: event._id,
      title: event.title,
      subtitle: event.subtitle,
      description: event.description,
      status: event.status,
      statusLabel: STATUS_LABELS[event.status] || event.status,
      statusStyle:
        STATUS_STYLES[event.status] || STATUS_STYLES.draft,
      eventType:
        EVENT_TYPE_LABELS[event.eventType] || event.eventType,
      dateLabel: formatDate(startAt),
      timeLabel: `${formatTime(startAt, event.timezone)} – ${formatTime(endAt, event.timezone)}`,
      formatLabel: format,
      venueLabel,
      joiningLink: onlineLink,
      joiningInstructions: event.onlineMeeting?.instructions || "",
      joiningOnlineNote: onlineLink
        ? "An online meeting link has been configured for this event."
        : "No online meeting link has been added.",
      openToLabel:
        AUDIENCE_LABELS[event.audience] || event.audience || "Not specified",
      programme: event.programme || [],
      programmeNote: event.programmeNote,
      registrationEnabled: Boolean(event.registrationEnabled),
      capacity: event.capacity,
      registrationDeadline: event.registrationDeadline,
      registrationNote: event.registrationNote,
      calendarStart: toCalendarDate(startAt),
      calendarEnd: toCalendarDate(endAt),
    };
  }, [event]);

  const shareUrl = useMemo(() => {
    if (!event) return "";
    return window.location.href;
  }, [event]);

  const shareLinks = useMemo(() => {
    if (!displayEvent) return {};

    const encodedUrl = encodeURIComponent(shareUrl);
    const encodedText = encodeURIComponent(
      `${displayEvent.title} - MOGSOSA`
    );

    return {
      whatsapp: `https://wa.me/?text=${encodedText}%20${encodedUrl}`,
      email: `mailto:?subject=${encodedText}&body=${encodedText}%0A${encodedUrl}`,
    };
  }, [displayEvent, shareUrl]);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      setCopiedLink(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[300px] items-center justify-center">
        <div className="flex items-center gap-3 text-sm text-ink-muted">
          <LoaderCircle size={20} className="animate-spin text-heritage-800" />
          Loading event details...
        </div>
      </div>
    );
  }

  if (error || !displayEvent) {
    return (
      <div className="rounded-2xl border border-red-200 bg-[#fdf3f2] p-6 space-y-4">
        <div className="flex items-center gap-2 font-semibold text-red-800">
          <AlertTriangle size={18} />
          Unable to load event
        </div>

        <p className="text-sm text-ink-muted">
          {error || "The requested event could not be found."}
        </p>

        <Link
          to="/dashboard/admin/events"
          className="inline-flex items-center gap-2 text-sm font-semibold text-heritage-950"
        >
          <ArrowLeft size={16} />
          Back to events
        </Link>
      </div>
    );
  }





  return (
    <div className="space-y-8">
      {/* Top Event Header */}
      <header className="space-y-3 pb-6 border-b border-ivory-200">
        <p className="text-xs font-semibold tracking-[0.14em] uppercase text-heritage-800">
          Event details
        </p>

        <h1 className="font-heading text-3xl sm:text-4xl font-semibold tracking-tight text-heritage-950">
          {displayEvent.title}
        </h1>

        {displayEvent.subtitle && (
          <p className="text-sm sm:text-base text-ink-muted leading-relaxed">
            {displayEvent.subtitle}
          </p>
        )}

        <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-semibold ${displayEvent.statusStyle}`}
          >
            <AlertTriangle size={12} />
            {displayEvent.statusLabel}
          </span>

          <span className="inline-flex items-center gap-1.5 rounded-full border border-ivory-300 bg-[#faf7f2] px-3 py-1 font-medium text-heritage-800">
            <Calendar size={12} />
            {displayEvent.eventType}
          </span>
        </div>
      </header>

      {/* Main Two-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
        {/* Left Column */}
        <div className="lg:col-span-7 space-y-8">
          {/* About this event */}
          <section aria-labelledby="about-event-heading" className="space-y-3.5">
            <h2
              id="about-event-heading"
              className="font-heading text-2xl font-semibold tracking-tight text-heritage-950"
            >
              About this event
            </h2>

            <div className="space-y-3.5 text-sm sm:text-[15px] leading-relaxed text-ink-muted">
              {displayEvent.description ? (
                <p className="whitespace-pre-line">
                  {displayEvent.description}
                </p>
              ) : (
                <p>No event description has been added.</p>
              )}
            </div>
          </section>

          {/* Programme */}
          {displayEvent.programme.length > 0 && (
            <section aria-labelledby="programme-heading" className="space-y-3.5">
              <h2
                id="programme-heading"
                className="font-heading text-2xl font-semibold tracking-tight text-heritage-950"
              >
                Programme
              </h2>

              <div className="overflow-hidden rounded-2xl border border-ivory-200 bg-white shadow-2xs divide-y divide-ivory-200/80">
                {displayEvent.programme.map((slot, idx) => (
                  <div
                    key={`${slot.time}-${idx}`}
                    className="flex items-baseline gap-6 px-5 py-4 text-sm sm:text-[15px]"
                  >
                    <span className="w-14 shrink-0 font-semibold text-heritage-800">
                      {slot.time}
                    </span>

                    <span className="text-heritage-950">
                      {slot.item}
                    </span>
                  </div>
                ))}
              </div>

              {displayEvent.programmeNote && (
                <p className="text-xs text-ink-muted">
                  {displayEvent.programmeNote}
                </p>
              )}
            </section>
          )}

          <EventResourcesSection event={event} user={user} />

          <EventAttendanceSection event={event} user={user} />
          {/* Bottom Back & Share Actions */}
          <div className="pt-6 border-t border-ivory-200 flex flex-wrap items-center justify-between gap-4">
            <Link
              to="/dashboard/admin/events"
              className="inline-flex items-center gap-2 text-sm font-semibold text-heritage-950 hover:text-heritage-800 transition-colors"
            >
              <ArrowLeft size={16} />
              <span>Back to events</span>
            </Link>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-semibold text-ink-muted">
              <button
                type="button"
                onClick={handleCopyLink}
                className="inline-flex items-center gap-1.5 hover:text-heritage-950 transition-colors cursor-pointer"
              >
                {copiedLink ? (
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
                className="inline-flex items-center gap-1.5 hover:text-heritage-950 transition-colors"
              >
                <MessageCircle size={14} />
                <span>WhatsApp</span>
              </a>

              <a
                href={shareLinks.email}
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
                      title: displayEvent.title,
                      text: displayEvent.subtitle || displayEvent.description,
                      url: shareUrl,
                    }).catch(() => { });
                  } else {
                    handleCopyLink();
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

        {/* Right Column */}
        <aside className="lg:col-span-5 space-y-5">
          {/* Event Details Summary Card */}
          <div className="rounded-2xl border border-ivory-200 bg-white shadow-2xs divide-y divide-ivory-200/80">
            <div className="p-5 space-y-1">
              <p className="flex items-center gap-2 text-xs text-ink-muted">
                <Calendar size={14} className="text-heritage-800" />
                Date
              </p>
              <p className="text-sm font-semibold text-heritage-950 pl-5.5">
                {displayEvent.dateLabel}
              </p>
            </div>

            <div className="p-5 space-y-1">
              <p className="flex items-center gap-2 text-xs text-ink-muted">
                <Clock size={14} className="text-heritage-800" />
                Time
              </p>
              <p className="text-sm font-semibold text-heritage-950 pl-5.5">
                {displayEvent.timeLabel}
              </p>
            </div>

            <div className="p-5 space-y-1">
              <p className="flex items-center gap-2 text-xs text-ink-muted">
                <MapPin size={14} className="text-heritage-800" />
                Format
              </p>
              <p className="text-sm font-semibold text-heritage-950 pl-5.5">
                {displayEvent.formatLabel}
              </p>
            </div>

            <div className="p-5 space-y-1">
              <p className="flex items-center gap-2 text-xs text-ink-muted">
                <MapPin size={14} className="text-heritage-800" />
                Venue
              </p>
              <p className="text-sm font-semibold text-heritage-950 pl-5.5">
                {displayEvent.venueLabel}
              </p>
            </div>

            <div className="p-5 space-y-1">
              <p className="flex items-center gap-2 text-xs text-ink-muted">
                <Globe size={14} className="text-heritage-800" />
                Online meeting
              </p>
              <p className="text-sm font-semibold text-heritage-950 pl-5.5 leading-snug">
                {displayEvent.joiningOnlineNote}
              </p>
            </div>

            <div className="p-5 space-y-1">
              <p className="flex items-center gap-2 text-xs text-ink-muted">
                <Users size={14} className="text-heritage-800" />
                Open to
              </p>
              <p className="text-sm font-semibold text-heritage-950 pl-5.5">
                {displayEvent.openToLabel}
              </p>
            </div>
          </div>

          {/* Joining Link Card */}
          {displayEvent.joiningLink && (
            <div className="rounded-2xl border border-emerald-200/90 bg-[#edf8f1]/70 p-5 shadow-2xs space-y-2.5">
              <p className="flex items-center gap-2 text-sm font-semibold text-heritage-950">
                <Globe size={16} className="text-emerald-800" />
                Meeting joining link
              </p>

              <a
                href={displayEvent.joiningLink}
                target="_blank"
                rel="noreferrer"
                className="block break-all text-sm font-semibold text-heritage-800 underline underline-offset-4 hover:text-heritage-900"
              >
                {displayEvent.joiningLink}
              </a>

              {displayEvent.joiningInstructions && (
                <p className="text-xs sm:text-sm text-ink-muted leading-relaxed">
                  {displayEvent.joiningInstructions}
                </p>
              )}
            </div>
          )}

          {/* Add to Calendar */}
          {displayEvent.calendarStart && displayEvent.calendarEnd && (
            <div className="rounded-2xl border border-ivory-200 bg-white p-5 shadow-2xs space-y-4">
              <h2 className="flex items-center gap-2 font-heading text-xl font-semibold text-heritage-950">
                <Calendar size={18} className="text-heritage-800" />
                Add to calendar
              </h2>

              <button
                type="button"
                onClick={() => downloadIcsFile(displayEvent)}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-ivory-300 bg-[#faf7f2] px-4 py-3 text-sm font-semibold text-heritage-950 hover:border-heritage-800/40 hover:bg-ivory-100 transition-colors cursor-pointer"
              >
                <Download size={16} />
                Download calendar file (.ics)
              </button>

              <div className="text-center">
                <a
                  href={buildGoogleCalendarUrl(displayEvent)}
                  target="_blank"
                  rel="noreferrer"
                  className="text-sm font-semibold text-heritage-950 hover:text-heritage-800 transition-colors"
                >
                  Add to Google Calendar
                </a>
              </div>
            </div>
          )}

          {/* Registration Settings */}
          <div className="rounded-2xl border border-red-200/80 bg-[#fdf7f6] p-5 shadow-2xs space-y-4">
            <div className="space-y-2">
              <h2 className="flex items-center gap-2 font-heading text-xl font-semibold text-heritage-950">
                <Ticket size={18} className="text-heritage-800" />
                Registration
              </h2>

              <div className="flex items-center gap-2 text-sm font-semibold">
                {displayEvent.registrationEnabled ? (
                  <>
                    <CheckCircle2 size={16} className="text-emerald-700" />
                    <span className="text-emerald-800">Registration enabled</span>
                  </>
                ) : (
                  <>
                    <AlertTriangle size={16} className="text-ink-muted" />
                    <span className="text-ink-muted">Registration disabled</span>
                  </>
                )}
              </div>

              {displayEvent.registrationNote && (
                <p className="text-xs sm:text-sm text-ink-muted">
                  {displayEvent.registrationNote}
                </p>
              )}

              {typeof displayEvent.capacity === "number" && (
                <p className="text-xs text-ink-muted">
                  Registration capacity: {displayEvent.capacity} places
                </p>
              )}

              {displayEvent.registrationDeadline && (
                <p className="text-xs text-ink-muted">
                  Registration deadline:{" "}
                  {formatDate(displayEvent.registrationDeadline)}
                </p>
              )}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

export default AdminEventDetails;
