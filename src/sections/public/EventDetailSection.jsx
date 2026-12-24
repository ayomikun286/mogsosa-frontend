import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Calendar,
  CalendarPlus,
  Clock,
  MapPin,
  Globe,
  Users,
  Lock,
  Download,
  Ticket,
  ArrowLeft,
  Link2,
  MessageCircle,
  Mail,
  Share2,
  Check,
} from "lucide-react";

import Container from "../../components/public/layout/Container.jsx";

function escapeIcsText(value = "") {
  return String(value)
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/\r?\n/g, "\\n");
}

function formatIcsDate(value) {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  return date.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
}

function EventDetailSection({
  eventItem,
  backTo = "/events",
  signInTo = "/login",
  onSignInToReply = null,
}) {
  const [copied, setCopied] = useState(false);

  const pageUrl =
    typeof window !== "undefined"
      ? window.location.href
      : "https://mogsosa.org";

  const startIsoUtc = formatIcsDate(eventItem.startAt);
  const endIsoUtc = formatIcsDate(eventItem.endAt);

  const hasValidCalendarDates = Boolean(startIsoUtc && endIsoUtc);

  const handleCopyLink = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(pageUrl);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }
    } catch {
      // Ignore clipboard failures
    }
  };

  const handleNativeShare = async () => {
    try {
      if (navigator.share) {
        await navigator.share({
          title: eventItem.title,
          text: eventItem.summary,
          url: pageUrl,
        });
      } else {
        await handleCopyLink();
      }
    } catch {
      // Ignore user cancellation
    }
  };

  const handleDownloadIcs = () => {
    if (!hasValidCalendarDates) return;

    const uid = `${eventItem.id || eventItem._id}@mogsosa.org`;

    const icsLines = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//MOGSOSA//Events//EN",
      "CALSCALE:GREGORIAN",
      "BEGIN:VEVENT",
      `UID:${uid}`,
      `DTSTAMP:${formatIcsDate(new Date())}`,
      `DTSTART:${startIsoUtc}`,
      `DTEND:${endIsoUtc}`,
      `SUMMARY:${escapeIcsText(eventItem.title)}`,
      `DESCRIPTION:${escapeIcsText(
        `${eventItem.summary || ""}\n\n${pageUrl}`
      )}`,
      `LOCATION:${escapeIcsText(
        eventItem.venueLabel || eventItem.locationLabel || ""
      )}`,
      "END:VEVENT",
      "END:VCALENDAR",
    ].join("\r\n");

    const blob = new Blob([icsLines], {
      type: "text/calendar;charset=utf-8",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `${eventItem.slug || "mogsosa-event"}.ics`;

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);
  };

  const googleCalendarUrl = (() => {
    if (!hasValidCalendarDates) return null;

    const params = new URLSearchParams({
      action: "TEMPLATE",
      text: eventItem.title || "",
      dates: `${startIsoUtc}/${endIsoUtc}`,
      details: `${eventItem.summary || ""}\n\nMore details: ${pageUrl}`,
      location: eventItem.venueLabel || eventItem.locationLabel || "",
    });

    return `https://calendar.google.com/calendar/render?${params.toString()}`;
  })();

  const whatsappShareUrl = `https://wa.me/?text=${encodeURIComponent(
    `${eventItem.title} — ${pageUrl}`
  )}`;

  const emailShareUrl = `mailto:?subject=${encodeURIComponent(
    eventItem.title || ""
  )}&body=${encodeURIComponent(
    `${eventItem.summary || ""}\n\n${pageUrl}`
  )}`;

  const metadataRows = [
    {
      id: "date",
      icon: Calendar,
      label: "Date",
      value: eventItem.dateLabel || eventItem.dateTimeLabel,
    },
    {
      id: "time",
      icon: Clock,
      label: "Time",
      value: eventItem.timeLabel,
    },
    {
      id: "format",
      icon: Globe,
      label: "Format",
      value: eventItem.formatLabel,
    },
    {
      id: "venue",
      icon: MapPin,
      label: "Venue",
      value: eventItem.venueLabel || eventItem.locationLabel,
    },
    {
      id: "joining-online",
      icon: Globe,
      label: "Joining online",
      value: eventItem.joiningOnlineLabel,
    },
    {
      id: "open-to",
      icon: Users,
      label: "Open to",
      value: eventItem.openToLabel || "Public",
    },
  ].filter((row) => row.value);

  const showRegistration =
    eventItem.registrationEnabled === true &&
    eventItem.status === "upcoming";

  const registrationStats = eventItem.registrationStats || {};

  const capacity = registrationStats.capacity;
  const registeredCount = registrationStats.registered || 0;
  const remainingSpaces = registrationStats.remaining;

  const registrationPercentage =
    capacity > 0
      ? Math.min((registeredCount / capacity) * 100, 100)
      : 0;

  const hasCapacity =
    capacity !== null && capacity !== undefined;

  return (
    <section className="py-12 lg:px-12 sm:py-16 bg-ivory-50">
      <Container size="wide">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Left Column */}
          <div className="lg:col-span-7 space-y-9">
            {eventItem.programme?.length > 0 && (
              <div className="space-y-3.5">
                <h2 className="font-heading text-2xl sm:text-3xl font-semibold tracking-tight text-heritage-950">
                  Programme
                </h2>

                <div className="rounded-2xl border border-ivory-300/80 bg-white px-6 sm:px-7 shadow-2xs divide-y divide-ivory-200/90">
                  {eventItem.programme.map((slot, index) => (
                    <div
                      key={`${slot.time}-${index}`}
                      className="flex items-baseline gap-6 sm:gap-8 py-4 sm:py-4.5"
                    >
                      <span className="w-12 shrink-0 text-sm sm:text-base font-semibold text-heritage-800 tabular-nums">
                        {slot.time}
                      </span>

                      <span className="text-sm sm:text-base text-heritage-950">
                        {slot.item}
                      </span>
                    </div>
                  ))}
                </div>

                {eventItem.programmeNote && (
                  <p className="text-xs sm:text-sm text-ink-muted">
                    {eventItem.programmeNote}
                  </p>
                )}
              </div>
            )}

            {/* Back and Share Controls */}
            <div className="border-t border-ivory-300/80 pt-6 flex flex-wrap items-center justify-between gap-4">
              <Link
                to={backTo}
                className="inline-flex items-center gap-2 text-sm font-semibold text-heritage-950 transition-colors hover:text-heritage-800"
              >
                <ArrowLeft size={16} strokeWidth={2} />
                <span>Back to events</span>
              </Link>

              <div className="flex flex-wrap items-center gap-4 sm:gap-5 text-xs sm:text-sm font-semibold text-heritage-950">
                <button
                  type="button"
                  onClick={handleCopyLink}
                  className="inline-flex items-center gap-1.5 transition-colors hover:text-heritage-800 cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check
                        size={15}
                        strokeWidth={2}
                        className="text-emerald-700"
                      />
                      <span className="text-emerald-800">Copied</span>
                    </>
                  ) : (
                    <>
                      <Link2 size={15} strokeWidth={2} />
                      <span>Copy link</span>
                    </>
                  )}
                </button>

                <a
                  href={whatsappShareUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 transition-colors hover:text-heritage-800"
                >
                  <MessageCircle size={15} strokeWidth={2} />
                  <span>WhatsApp</span>
                </a>

                <a
                  href={emailShareUrl}
                  className="inline-flex items-center gap-1.5 transition-colors hover:text-heritage-800"
                >
                  <Mail size={15} strokeWidth={2} />
                  <span>Email</span>
                </a>

                <button
                  type="button"
                  onClick={handleNativeShare}
                  className="inline-flex items-center gap-1.5 transition-colors hover:text-heritage-800 cursor-pointer"
                >
                  <Share2 size={15} strokeWidth={2} />
                  <span>Share</span>
                </button>
              </div>
            </div>
          </div>

          {/* Right Column */}
          <aside className="lg:col-span-5 space-y-5">
            {/* Event Metadata */}
            {metadataRows.length > 0 && (
              <div className="rounded-2xl border border-ivory-300/80 bg-white px-6 py-2 sm:px-7 shadow-2xs divide-y divide-ivory-200/90">
                {metadataRows.map((row) => {
                  const IconComponent = row.icon;

                  return (
                    <div
                      key={row.id}
                      className="flex items-start gap-3.5 py-4.5"
                    >
                      <IconComponent
                        size={18}
                        strokeWidth={1.9}
                        className="mt-0.5 shrink-0 text-heritage-800"
                      />

                      <div className="min-w-0 space-y-0.5">
                        <p className="text-xs sm:text-sm text-ink-muted">
                          {row.label}
                        </p>

                        <p className="text-sm sm:text-base font-semibold text-heritage-950 leading-snug">
                          {row.value}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Locked Online Joining Notice */}
            {eventItem.joiningLockNotice && (
              <div className="rounded-2xl border border-ivory-300/80 bg-[#fcfaf7] px-6 py-5 shadow-2xs flex items-start gap-3">
                <Lock
                  size={17}
                  strokeWidth={2}
                  className="mt-0.5 shrink-0 text-ink-muted"
                />

                <p className="text-xs sm:text-sm leading-relaxed text-ink-muted">
                  {eventItem.joiningLockNotice}
                </p>
              </div>
            )}

            {/* Calendar */}
            {hasValidCalendarDates && (
              <div className="rounded-2xl border border-ivory-300/80 bg-white p-6 sm:p-7 shadow-2xs space-y-4">
                <div className="flex items-center gap-2.5 text-heritage-950">
                  <CalendarPlus
                    size={20}
                    strokeWidth={2}
                    className="text-heritage-800"
                  />

                  <h2 className="font-heading text-lg sm:text-xl font-semibold">
                    Add to your calendar
                  </h2>
                </div>

                <button
                  type="button"
                  onClick={handleDownloadIcs}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-ivory-300 bg-[#f6f1e7] px-4 py-3 text-sm font-semibold text-heritage-950 transition-colors hover:bg-[#ede6d7] cursor-pointer"
                >
                  <Download size={16} strokeWidth={2} />
                  <span>Download calendar file (.ics)</span>
                </button>

                <div className="text-center">
                  <a
                    href={googleCalendarUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-block text-xs sm:text-sm font-semibold text-heritage-950 transition-colors hover:text-heritage-800 hover:underline underline-offset-4"
                  >
                    Add to Google Calendar
                  </a>
                </div>
              </div>
            )}

            {/* Registration */}
            {showRegistration && (
              <div className="rounded-2xl border border-rose-200/80 bg-[#fbf1f0] p-6 sm:p-7 shadow-2xs space-y-4">
                <div className="flex items-center gap-2.5 text-heritage-950">
                  <Ticket
                    size={20}
                    strokeWidth={2}
                    className="text-heritage-800"
                  />

                  <h2 className="font-heading text-lg sm:text-xl font-semibold">
                    Registration
                  </h2>
                </div>

                <div className="space-y-1">
                  <p className="text-sm sm:text-base text-ink-muted">
                    {eventItem.registrationNote ||
                      "Registration is available for this event."}
                  </p>

                  {eventItem.registrationDeadline && (
                    <p className="text-xs sm:text-sm text-ink-muted">
                      Registration deadline:{" "}
                      {new Date(
                        eventItem.registrationDeadline
                      ).toLocaleDateString("en-GB")}
                    </p>
                  )}


                  {hasCapacity && (
                    <div className="space-y-3 rounded-xl border border-rose-200/80 bg-white p-4">
                      <div className="flex items-center justify-between gap-3">
                        <span className="text-xs text-ink-muted">
                          Registration capacity
                        </span>

                        <span className="text-sm font-semibold text-heritage-950">
                          {registeredCount} / {capacity}
                        </span>
                      </div>

                      <div className="h-2 overflow-hidden rounded-full bg-ivory-200">
                        <div
                          className="h-full rounded-full bg-heritage-800 transition-all"
                          style={{ width: `${registrationPercentage}%` }}
                        />
                      </div>

                      <div className="flex items-center justify-between text-xs">
                        <span className="text-ink-muted">
                          {registeredCount} registered
                        </span>

                        <span
                          className={`font-semibold ${remainingSpaces === 0
                              ? "text-red-700"
                              : "text-emerald-800"
                            }`}
                        >
                          {remainingSpaces} spaces left
                        </span>
                      </div>
                    </div>
                  )}
                </div>

                <div className="pt-1">
                  {onSignInToReply ? (
                    <button
                      type="button"
                      onClick={() => onSignInToReply(eventItem)}
                      className="flex w-full items-center justify-center gap-2 rounded-xl bg-heritage-800 px-5 py-3.5 text-sm sm:text-base font-semibold text-white shadow-2xs transition-colors hover:bg-heritage-900 cursor-pointer"
                    >
                      <Lock size={16} strokeWidth={2} />
                      <span>Sign in to reply</span>
                    </button>
                  ) : (
                    <Link
                      to={`${signInTo}?redirect=/events/${eventItem.slug}`}
                      className="flex w-full items-center justify-center gap-2 rounded-xl bg-heritage-800 px-5 py-3.5 text-sm sm:text-base font-semibold text-white shadow-2xs transition-colors hover:bg-heritage-900"
                    >
                      <Lock size={16} strokeWidth={2} />
                      <span>Sign in to reply</span>
                    </Link>
                  )}
                </div>
              </div>
            )}
          </aside>
        </div>
      </Container>
    </section>
  );
}

export default EventDetailSection;
