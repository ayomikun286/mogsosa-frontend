import React, { useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  AlertTriangle,
  CheckCircle2,
  FlaskConical,
  Calendar,
  Clock,
  MapPin,
  Globe,
  Users,
  Download,
  Ticket,
  XCircle,
  ArrowLeft,
  Link2,
  MessageCircle,
  Mail,
  Share2,
  Check,
} from "lucide-react";

const EVENTS_BY_ID = {
  "evt-agm-2027": {
    id: "evt-agm-2027",
    title: "Example: Annual General Meeting",
    subtitle:
      "An example of a national general meeting, held in person with an online option for members abroad.",
    statusLabel: "Upcoming",
    registrationLabel: "Registration open",
    isDemo: true,
    demoNotice: "This is a demonstration event, not an official MOGSOSA event.",
    aboutParagraphs: [
      "This is a demonstration event. It shows how a general meeting will be presented, with programme, venue and online access details.",
      "Members will find the agenda and previous minutes in the documents area before the meeting.",
    ],
    programme: [
      { time: "10:00", item: "Arrival and registration" },
      { time: "10:30", item: "Opening prayer and welcome" },
      { time: "11:00", item: "Officers' reports" },
      { time: "12:30", item: "Questions and discussion" },
      { time: "13:30", item: "Closing remarks" },
    ],
    programmeNote: "Programme times are subject to change.",
    dateLabel: "20 February 2027",
    timeLabel: "10:00–14:00 WAT (Nigerian time)",
    formatLabel: "In person and online",
    venueLabel: "Venue to be confirmed",
    joiningOnlineNote:
      "The online meeting link appears on this page for verified members.",
    openToLabel: "Public",
    joiningLink: "https://meet.example.org/mogsosa-demo",
    joiningInstructions: "Join five minutes early and use your full name. (Example details.)",
    joiningWarning: "For you only. Please do not share it (demonstration link).",
    registrationNote: "Replies are open to verified members.",
    initialAttending: true,
    initialTakenPlaces: 1,
    capacity: 250,
    calendarStart: "20270220T090000Z",
    calendarEnd: "20270220T130000Z",
  },
};

function buildGoogleCalendarUrl(event) {
  const title = encodeURIComponent(event.title);
  const details = encodeURIComponent(event.subtitle || "");
  const location = encodeURIComponent(event.venueLabel || event.joiningLink || "");
  return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&dates=${event.calendarStart}/${event.calendarEnd}&details=${details}&location=${location}`;
}

function downloadIcsFile(event) {
  const icsContent = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//MOGSOSA//Member Portal//EN",
    "BEGIN:VEVENT",
    `UID:${event.id}@mogsosa.org`,
    `DTSTAMP:20261217T000000Z`,
    `DTSTART:${event.calendarStart}`,
    `DTEND:${event.calendarEnd}`,
    `SUMMARY:${event.title}`,
    `DESCRIPTION:${(event.subtitle || "").replace(/\n/g, "\\n")}`,
    `LOCATION:${event.venueLabel || event.joiningLink || ""}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");

  const blob = new Blob([icsContent], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${event.id}.ics`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function EventDetails({ eventsMap = EVENTS_BY_ID, defaultEventId = "evt-agm-2027" }) {
  const { eventId } = useParams();
  const event = useMemo(
    () => eventsMap[eventId] || eventsMap[defaultEventId] || Object.values(eventsMap)[0],
    [eventsMap, eventId, defaultEventId]
  );

  const [isAttending, setIsAttending] = useState(Boolean(event.initialAttending));
  const [takenPlaces, setTakenPlaces] = useState(event.initialTakenPlaces ?? 1);
  const [copiedLink, setCopiedLink] = useState(false);

  const shareUrl = useMemo(
    () => `${window.location.origin}/dashboard/member/events/${event.id}`,
    [event.id]
  );

  const shareLinks = useMemo(() => {
    const encodedUrl = encodeURIComponent(shareUrl);
    const encodedText = encodeURIComponent(`${event.title} - MOGSOSA`);
    return {
      whatsapp: `https://wa.me/?text=${encodedText}%20${encodedUrl}`,
      email: `mailto:?subject=${encodedText}&body=${encodedText}%0A${encodedUrl}`,
    };
  }, [event.title, shareUrl]);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      setCopiedLink(false);
    }
  };

  const handleToggleAttendance = () => {
    if (isAttending) {
      setIsAttending(false);
      setTakenPlaces((prev) => Math.max(0, prev - 1));
    } else {
      setIsAttending(true);
      setTakenPlaces((prev) => Math.min(event.capacity, prev + 1));
    }
  };

  return (
    <div className="space-y-8">
      {/* Top Event Header */}
      <header className="space-y-3 pb-6 border-b border-ivory-200">
        <p className="text-xs font-semibold tracking-[0.14em] uppercase text-heritage-800">
          Event
        </p>

        <h1 className="font-heading text-3xl sm:text-4xl font-semibold tracking-tight text-heritage-950">
          {event.title}
        </h1>

        {event.subtitle && (
          <p className="text-sm sm:text-base text-ink-muted leading-relaxed">
            {event.subtitle}
          </p>
        )}

        <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
          {event.statusLabel && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-red-200/80 bg-[#fdf3f2] px-3 py-1 font-semibold text-heritage-800">
              <AlertTriangle size={12} />
              <span>{event.statusLabel}</span>
            </span>
          )}

          {event.registrationLabel && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-[#edf8f1] px-3 py-1 font-semibold text-emerald-800">
              <CheckCircle2 size={12} />
              <span>{event.registrationLabel}</span>
            </span>
          )}

          {event.isDemo && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-200 bg-[#f2f7fc] px-3 py-1 font-medium text-sky-900">
              <FlaskConical size={12} />
              <span>Demo</span>
            </span>
          )}
        </div>
      </header>

      {/* Main Two-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
        {/* Left Column: Notice, About, Programme & Back/Share Bar */}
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
              {event.aboutParagraphs?.map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}
            </div>
          </section>

          {/* Programme */}
          {Array.isArray(event.programme) && event.programme.length > 0 && (
            <section aria-labelledby="programme-heading" className="space-y-3.5">
              <h2
                id="programme-heading"
                className="font-heading text-2xl font-semibold tracking-tight text-heritage-950"
              >
                Programme
              </h2>

              <div className="overflow-hidden rounded-2xl border border-ivory-200 bg-white shadow-2xs divide-y divide-ivory-200/80">
                {event.programme.map((slot) => (
                  <div
                    key={`${slot.time}-${slot.item}`}
                    className="flex items-baseline gap-6 px-5 py-4 text-sm sm:text-[15px]"
                  >
                    <span className="w-14 shrink-0 font-semibold text-heritage-800">
                      {slot.time}
                    </span>
                    <span className="text-heritage-950">{slot.item}</span>
                  </div>
                ))}
              </div>

              {event.programmeNote && (
                <p className="text-xs text-ink-muted">{event.programmeNote}</p>
              )}
            </section>
          )}

          {/* Bottom Back & Share Actions */}
          <div className="pt-6 border-t border-ivory-200 flex flex-wrap items-center justify-between gap-4">
            <Link
              to="/dashboard/member/events"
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
                    navigator
                      .share({
                        title: event.title,
                        text: event.subtitle,
                        url: shareUrl,
                      })
                      .catch(() => {});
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

        {/* Right Column: Metadata, Joining Link, Calendar & Registration */}
        <aside className="lg:col-span-5 space-y-5">
          {/* Event Details Summary Card */}
          <div className="rounded-2xl border border-ivory-200 bg-white shadow-2xs divide-y divide-ivory-200/80">
            <div className="p-5 space-y-1">
              <p className="flex items-center gap-2 text-xs text-ink-muted">
                <Calendar size={14} className="text-heritage-800" />
                <span>Date</span>
              </p>
              <p className="text-sm font-semibold text-heritage-950 pl-5.5">
                {event.dateLabel}
              </p>
            </div>

            <div className="p-5 space-y-1">
              <p className="flex items-center gap-2 text-xs text-ink-muted">
                <Clock size={14} className="text-heritage-800" />
                <span>Time</span>
              </p>
              <p className="text-sm font-semibold text-heritage-950 pl-5.5">
                {event.timeLabel}
              </p>
            </div>

            <div className="p-5 space-y-1">
              <p className="flex items-center gap-2 text-xs text-ink-muted">
                <MapPin size={14} className="text-heritage-800" />
                <span>Format</span>
              </p>
              <p className="text-sm font-semibold text-heritage-950 pl-5.5">
                {event.formatLabel}
              </p>
            </div>

            <div className="p-5 space-y-1">
              <p className="flex items-center gap-2 text-xs text-ink-muted">
                <MapPin size={14} className="text-heritage-800" />
                <span>Venue</span>
              </p>
              <p className="text-sm font-semibold text-heritage-950 pl-5.5">
                {event.venueLabel}
              </p>
            </div>

            <div className="p-5 space-y-1">
              <p className="flex items-center gap-2 text-xs text-ink-muted">
                <Globe size={14} className="text-heritage-800" />
                <span>Joining online</span>
              </p>
              <p className="text-sm font-semibold text-heritage-950 pl-5.5 leading-snug">
                {event.joiningOnlineNote}
              </p>
            </div>

            <div className="p-5 space-y-1">
              <p className="flex items-center gap-2 text-xs text-ink-muted">
                <Users size={14} className="text-heritage-800" />
                <span>Open to</span>
              </p>
              <p className="text-sm font-semibold text-heritage-950 pl-5.5">
                {event.openToLabel}
              </p>
            </div>
          </div>

          {/* Your Joining Link Card */}
          {event.joiningLink && (
            <div className="rounded-2xl border border-emerald-200/90 bg-[#edf8f1]/70 p-5 shadow-2xs space-y-2.5">
              <p className="flex items-center gap-2 text-sm font-semibold text-heritage-950">
                <Globe size={16} className="text-emerald-800" />
                <span>Your joining link</span>
              </p>

              <a
                href={event.joiningLink}
                target="_blank"
                rel="noreferrer"
                className="block break-all text-sm font-semibold text-heritage-800 underline underline-offset-4 hover:text-heritage-900"
              >
                {event.joiningLink}
              </a>

              {event.joiningInstructions && (
                <p className="text-xs sm:text-sm text-ink-muted leading-relaxed">
                  {event.joiningInstructions}
                </p>
              )}

              {event.joiningWarning && (
                <p className="text-xs text-ink-muted">{event.joiningWarning}</p>
              )}
            </div>
          )}

          {/* Add to Your Calendar Card */}
          <div className="rounded-2xl border border-ivory-200 bg-white p-5 shadow-2xs space-y-4">
            <h2 className="flex items-center gap-2 font-heading text-xl font-semibold text-heritage-950">
              <Calendar size={18} className="text-heritage-800" />
              <span>Add to your calendar</span>
            </h2>

            <button
              type="button"
              onClick={() => downloadIcsFile(event)}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-ivory-300 bg-[#faf7f2] px-4 py-3 text-sm font-semibold text-heritage-950 hover:border-heritage-800/40 hover:bg-ivory-100 transition-colors cursor-pointer"
            >
              <Download size={16} />
              <span>Download calendar file (.ics)</span>
            </button>

            <div className="text-center">
              <a
                href={buildGoogleCalendarUrl(event)}
                target="_blank"
                rel="noreferrer"
                className="text-sm font-semibold text-heritage-950 hover:text-heritage-800 transition-colors"
              >
                Add to Google Calendar
              </a>
            </div>
          </div>

          {/* Registration Card */}
          <div className="rounded-2xl border border-red-200/80 bg-[#fdf7f6] p-5 shadow-2xs space-y-4">
            <div className="space-y-1">
              <h2 className="flex items-center gap-2 font-heading text-xl font-semibold text-heritage-950">
                <Ticket size={18} className="text-heritage-800" />
                <span>Registration</span>
              </h2>

              {event.registrationNote && (
                <p className="text-xs sm:text-sm text-ink-muted">
                  {event.registrationNote}
                </p>
              )}

              {typeof event.capacity === "number" && (
                <p className="text-xs text-ink-muted">
                  {takenPlaces} of {event.capacity} places taken
                </p>
              )}
            </div>

            {isAttending && (
              <div className="flex items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-[#edf8f1] px-4 py-3 text-sm font-semibold text-emerald-800">
                <CheckCircle2 size={16} />
                <span>You are attending</span>
              </div>
            )}

            <button
              type="button"
              onClick={handleToggleAttendance}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-ivory-300 bg-white px-4 py-3 text-sm font-semibold text-heritage-950 hover:border-heritage-800/40 hover:bg-ivory-50 transition-colors cursor-pointer"
            >
              {isAttending ? (
                <>
                  <XCircle size={16} className="text-ink-muted" />
                  <span>Cancel my place</span>
                </>
              ) : (
                <>
                  <CheckCircle2 size={16} className="text-heritage-800" />
                  <span>Confirm my place</span>
                </>
              )}
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}

export default EventDetails;