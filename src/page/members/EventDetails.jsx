
import React, { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  AlertTriangle,
  Calendar,
  Clock,
  MapPin,
  Globe,
  Users,
  Download,
  ArrowLeft,
  Link2,
  MessageCircle,
  Mail,
  Share2,
  Check,
  FileText,
  ExternalLink,
  Video
} from "lucide-react";



import {
  getMemberEventBySlug,
  registerForEvent,
  cancelEventRegistration,
  getMyEventRegistration,
} from "../../services/admin/eventService.js";


// -----------------------------
// Formatting helpers
// -----------------------------

const getDateFormatter = (timezone) =>
  new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: timezone || "Africa/Lagos",
  });

const getTimeFormatter = (timezone) =>
  new Intl.DateTimeFormat("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: timezone || "Africa/Lagos",
  });

const formatDate = (date, timezone) => {
  if (!date) return "Date unavailable";

  return getDateFormatter(timezone).format(new Date(date));
};

const formatTime = (date, timezone) => {
  if (!date) return "";

  return getTimeFormatter(timezone).format(new Date(date));
};

const formatDateRange = (event) => {
  const start = formatDate(event.startAt, event.timezone);
  const end = formatDate(event.endAt, event.timezone);

  return start === end ? start : `${start} – ${end}`;
};

const formatTimeRange = (event) => {
  const start = formatTime(event.startAt, event.timezone);
  const end = formatTime(event.endAt, event.timezone);

  return `${start} – ${end} (${event.timezone || "Africa/Lagos"})`;
};

const getFormatLabel = (format) => {
  const labels = {
    in_person: "In person",
    virtual: "Virtual",
    hybrid: "In person and online",
  };

  return labels[format] || "Not specified";
};

const getAudienceLabel = (audience) => {
  const labels = {
    everyone: "Public",
    verified_members: "Verified members",
    class_set: "Selected Class Sets",
    executive_only: "Executive members",
  };

  return labels[audience] || "Not specified";
};

const getVenueLabel = (event) => {
  if (event.format === "virtual") {
    return "Online event";
  }

  const venueName = event.venue?.name?.trim();
  const venueAddress = event.venue?.address?.trim();

  if (venueName && venueAddress) {
    return `${venueName}, ${venueAddress}`;
  }

  return venueName || venueAddress || "Venue not specified";
};

const getOnlineMeetingLabel = (event) => {
  if (event.format === "in_person") {
    return "This event takes place in person.";
  }

  const providers = {
    zoom: "Zoom",
    google_meet: "Google Meet",
    microsoft_teams: "Microsoft Teams",
    other: "Online meeting",
  };

  const provider = providers[event.onlineMeeting?.provider];

  return provider
    ? `${provider} joining details are available to verified members.`
    : "Online joining details are available to verified members.";
};

const getEventStatusLabel = (event) => {
  const endDate = new Date(event.endAt);

  return endDate < new Date() ? "Past event" : "Upcoming";
};

const getResourceTypeLabel = (type) => {
  const labels = {
    agenda: "Agenda",
    minutes: "Meeting minutes",
    recording: "Recording",
    other: "Other resource",
  };

  return labels[type] || "Event resource";
};


const escapeIcsText = (value = "") =>
  String(value)
    .replace(/\\/g, "\\\\")
    .replace(/\n/g, "\\n")
    .replace(/,/g, "\\,")
    .replace(/;/g, "\\;");

const formatIcsDate = (date) =>
  new Date(date)
    .toISOString()
    .replace(/[-:]/g, "")
    .replace(/\.\d{3}/, "");

const buildGoogleCalendarUrl = (event) => {
  const title = encodeURIComponent(event.title);
  const details = encodeURIComponent(
    event.subtitle || event.description || ""
  );

  const location = encodeURIComponent(
    event.format === "virtual" ? "Online event" : getVenueLabel(event)
  );

  const dates = `${formatIcsDate(event.startAt)}/${formatIcsDate(
    event.endAt
  )}`;

  return (
    `https://calendar.google.com/calendar/render` +
    `?action=TEMPLATE&text=${title}&dates=${dates}` +
    `&details=${details}&location=${location}`
  );
};

const downloadIcsFile = (event) => {
  const icsContent = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//MOGSOSA//Member Portal//EN",
    "BEGIN:VEVENT",
    `UID:${event.slug}@mogsosa.org`,
    `DTSTAMP:${formatIcsDate(new Date())}`,
    `DTSTART:${formatIcsDate(event.startAt)}`,
    `DTEND:${formatIcsDate(event.endAt)}`,
    `SUMMARY:${escapeIcsText(event.title)}`,
    `DESCRIPTION:${escapeIcsText(
      event.subtitle || event.description || ""
    )}`,
    `LOCATION:${escapeIcsText(
      event.format === "virtual" ? "Online event" : getVenueLabel(event)
    )}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");

  const blob = new Blob([icsContent], {
    type: "text/calendar;charset=utf-8",
  });

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = `${event.slug}.ics`;

  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  URL.revokeObjectURL(url);
};

// -----------------------------
// Event Details
// -----------------------------

function EventDetails() {
  const { slug } = useParams();

  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [copiedLink, setCopiedLink] = useState(false);


  const [registration, setRegistration] = useState(null);
  const [registrationLoading, setRegistrationLoading] = useState(false);
  const [registrationActionLoading, setRegistrationActionLoading] = useState(false);
  const [registrationError, setRegistrationError] = useState("");
  const [registrationMessage, setRegistrationMessage] = useState("");



  useEffect(() => {
    if (!event?._id || !event.registrationEnabled) return;

    let isMounted = true;

    const fetchRegistration = async () => {
      try {
        setRegistrationLoading(true);
        setRegistrationError("");

        const response = await getMyEventRegistration(event._id);

        if (isMounted) {
          setRegistration(response?.registration || null);
        }
      } catch (err) {
        if (isMounted) {
          setRegistrationError(
            err.message || "Unable to check your registration."
          );
        }
      } finally {
        if (isMounted) {
          setRegistrationLoading(false);
        }
      }
    };

    fetchRegistration();

    return () => {
      isMounted = false;
    };
  }, [event?._id, event?.registrationEnabled]);



  useEffect(() => {
    let isMounted = true;

    const fetchEvent = async () => {
      try {
        setLoading(true);
        setError("");
        setEvent(null);

        if (!slug) {
          throw new Error("Event slug is missing.");
        }

        const response = await getMemberEventBySlug(slug);

        if (!response?.event) {
          throw new Error("Event details could not be found.");
        }

        if (isMounted) {
          setEvent(response.event);
        }
      } catch (err) {
        if (isMounted) {
          setError(
            err.message || "Unable to load event details. Please try again."
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchEvent();

    return () => {
      isMounted = false;
    };
  }, [slug]);




  const handleRegister = async () => {
    if (!event?._id || registrationActionLoading) return;

    try {
      setRegistrationActionLoading(true);
      setRegistrationError("");
      setRegistrationMessage("");

      const response = await registerForEvent(event._id);

      setRegistration(response?.registration || null);
      setRegistrationMessage("You have successfully registered for this event.");
    } catch (err) {
      setRegistrationError(
        err.message || "Unable to register for this event."
      );
    } finally {
      setRegistrationActionLoading(false);
    }
  };

  const handleCancelRegistration = async () => {
    if (!event?._id || registrationActionLoading) return;

    const confirmed = window.confirm(
      "Are you sure you want to cancel your event registration?"
    );

    if (!confirmed) return;

    try {
      setRegistrationActionLoading(true);
      setRegistrationError("");
      setRegistrationMessage("");

      const response = await cancelEventRegistration(event._id);

      setRegistration(response?.registration || null);
      setRegistrationMessage("Your event registration has been cancelled.");
    } catch (err) {
      setRegistrationError(
        err.message || "Unable to cancel your registration."
      );
    } finally {
      setRegistrationActionLoading(false);
    }
  };


  const shareUrl = useMemo(() => {
    if (!event?.slug) return "";

    return `${window.location.origin}/dashboard/member/events/${event.slug}`;
  }, [event?.slug]);

  const shareLinks = useMemo(() => {
    if (!event || !shareUrl) return {};

    const encodedUrl = encodeURIComponent(shareUrl);
    const encodedText = encodeURIComponent(`${event.title} - MOGSOSA`);

    return {
      whatsapp: `https://wa.me/?text=${encodedText}%20${encodedUrl}`,
      email: `mailto:?subject=${encodedText}&body=${encodedText}%0A${encodedUrl}`,
    };
  }, [event, shareUrl]);




  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedLink(true);

      window.setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      setCopiedLink(false);
    }
  };

  // -----------------------------
  // Loading state
  // -----------------------------

  if (loading) {
    return (
      <div className="flex min-h-[300px] items-center justify-center">
        <div className="text-center space-y-3">
          <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-ivory-300 border-t-heritage-800" />
          <p className="text-sm text-ink-muted">
            Loading event details...
          </p>
        </div>
      </div>
    );
  }

  // -----------------------------
  // Error state
  // -----------------------------

  if (error || !event) {
    return (
      <div className="rounded-2xl border border-red-200 bg-[#fdf7f6] p-6 space-y-4">
        <div className="flex items-center gap-2 text-heritage-800">
          <AlertTriangle size={18} />
          <h2 className="font-semibold">Unable to load event</h2>
        </div>

        <p className="text-sm text-ink-muted">
          {error || "This event could not be found."}
        </p>

        <Link
          to="/dashboard/member/events"
          className="inline-flex items-center gap-2 text-sm font-semibold text-heritage-950 hover:text-heritage-800"
        >
          <ArrowLeft size={16} />
          Back to events
        </Link>
      </div>
    );
  }

  const descriptionParagraphs = (event.description || "")
    .split(/\n+/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);

  const hasOnlineMeeting = ["virtual", "hybrid"].includes(event.format);
  const joiningUrl = event.onlineMeeting?.joiningUrl;
  const joiningInstructions = event.onlineMeeting?.instructions;


  const isRegistered = registration?.status === "registered";

  const registrationDeadlinePassed =
    event.registrationDeadline &&
    new Date(event.registrationDeadline).getTime() <= Date.now();

  const eventHasEnded =
    event.endAt &&
    new Date(event.endAt).getTime() <= Date.now();

  const registrationClosed =
    !event.registrationEnabled ||
    registrationDeadlinePassed ||
    eventHasEnded;



  const registrationStats = event.registrationStats || {};

  const capacity = registrationStats.capacity;
  const registeredCount = registrationStats.registered || 0;
  const remainingSpaces = registrationStats.remaining;

  const registrationPercentage =
    capacity > 0
      ? Math.min((registeredCount / capacity) * 100, 100)
      : 0;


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
          <span className="inline-flex items-center gap-1.5 rounded-full border border-red-200/80 bg-[#fdf3f2] px-3 py-1 font-semibold text-heritage-800">
            <AlertTriangle size={12} />
            <span>{getEventStatusLabel(event)}</span>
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
              {descriptionParagraphs.map((paragraph, idx) => (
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
                    key={slot._id || `${slot.time}-${slot.item}`}
                    className="flex items-baseline gap-6 px-5 py-4 text-sm sm:text-[15px]"
                  >
                    {slot.time && (
                      <span className="w-14 shrink-0 font-semibold text-heritage-800">
                        {slot.time}
                      </span>
                    )}

                    <span className="text-heritage-950">{slot.item}</span>
                  </div>
                ))}
              </div>

              {event.programmeNote && (
                <p className="text-xs text-ink-muted">
                  {event.programmeNote}
                </p>
              )}
            </section>
          )}

          {/* Event Resources */}
          {Array.isArray(event.resources) && event.resources.length > 0 && (
            <section
              aria-labelledby="event-resources-heading"
              className="space-y-3.5"
            >
              <div className="space-y-1">
                <h2
                  id="event-resources-heading"
                  className="font-heading text-2xl font-semibold tracking-tight text-heritage-950"
                >
                  Event resources
                </h2>

                <p className="text-sm text-ink-muted">
                  Documents, recordings and other materials shared for this event.
                </p>
              </div>

              <div className="space-y-3">
                {event.resources
                  .filter((resource) => resource?.url)
                  .map((resource) => (
                    <div
                      key={resource._id || resource.publicId || resource.url}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-ivory-200 bg-white p-4 shadow-2xs"
                    >
                      <div className="flex min-w-0 items-start gap-3">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#faf7f2] text-heritage-800">
                          {resource.type === "recording" ? (
                            <Video size={20} />
                          ) : (
                            <FileText size={20} />
                          )}
                        </div>

                        <div className="min-w-0 space-y-1">
                          <h3 className="break-words text-sm font-semibold text-heritage-950">
                            {resource.title}
                          </h3>

                          <p className="text-xs font-medium text-heritage-800">
                            {getResourceTypeLabel(resource.type)}
                          </p>

                          {resource.description && (
                            <p className="text-xs leading-relaxed text-ink-muted">
                              {resource.description}
                            </p>
                          )}
                        </div>
                      </div>

                      <a
                        href={resource.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-ivory-300 bg-[#faf7f2] px-4 py-2.5 text-xs font-semibold text-heritage-950 transition-colors hover:border-heritage-800/40 hover:bg-ivory-100"
                      >
                        <span>
                          {resource.sourceType === "external_link"
                            ? "Visit resource"
                            : "Open document"}
                        </span>
                        <ExternalLink size={14} />
                      </a>
                    </div>
                  ))}
              </div>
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
                        text: event.subtitle || event.description,
                        url: shareUrl,
                      })
                      .catch(() => { });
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
                <span>Date</span>
              </p>

              <p className="text-sm font-semibold text-heritage-950 pl-5.5">
                {formatDateRange(event)}
              </p>
            </div>

            <div className="p-5 space-y-1">
              <p className="flex items-center gap-2 text-xs text-ink-muted">
                <Clock size={14} className="text-heritage-800" />
                <span>Time</span>
              </p>

              <p className="text-sm font-semibold text-heritage-950 pl-5.5">
                {formatTimeRange(event)}
              </p>
            </div>

            <div className="p-5 space-y-1">
              <p className="flex items-center gap-2 text-xs text-ink-muted">
                <MapPin size={14} className="text-heritage-800" />
                <span>Format</span>
              </p>

              <p className="text-sm font-semibold text-heritage-950 pl-5.5">
                {getFormatLabel(event.format)}
              </p>
            </div>

            {event.format !== "virtual" && (
              <div className="p-5 space-y-1">
                <p className="flex items-center gap-2 text-xs text-ink-muted">
                  <MapPin size={14} className="text-heritage-800" />
                  <span>Venue</span>
                </p>

                <p className="text-sm font-semibold text-heritage-950 pl-5.5">
                  {getVenueLabel(event)}
                </p>
              </div>
            )}

            {hasOnlineMeeting && (
              <div className="p-5 space-y-1">
                <p className="flex items-center gap-2 text-xs text-ink-muted">
                  <Globe size={14} className="text-heritage-800" />
                  <span>Joining online</span>
                </p>

                <p className="text-sm font-semibold text-heritage-950 pl-5.5 leading-snug">
                  {getOnlineMeetingLabel(event)}
                </p>
              </div>
            )}

            <div className="p-5 space-y-1">
              <p className="flex items-center gap-2 text-xs text-ink-muted">
                <Users size={14} className="text-heritage-800" />
                <span>Open to</span>
              </p>

              <p className="text-sm font-semibold text-heritage-950 pl-5.5">
                {getAudienceLabel(event.audience)}
              </p>
            </div>
          </div>

          {/* Your Joining Link Card */}
          {hasOnlineMeeting && joiningUrl && (
            <div className="rounded-2xl border border-emerald-200/90 bg-[#edf8f1]/70 p-5 shadow-2xs space-y-2.5">
              <p className="flex items-center gap-2 text-sm font-semibold text-heritage-950">
                <Globe size={16} className="text-emerald-800" />
                <span>Your joining link</span>
              </p>

              <a
                href={joiningUrl}
                target="_blank"
                rel="noreferrer"
                className="block break-all text-sm font-semibold text-heritage-800 underline underline-offset-4 hover:text-heritage-900"
              >
                {joiningUrl}
              </a>

              {joiningInstructions && (
                <p className="text-xs sm:text-sm text-ink-muted leading-relaxed">
                  {joiningInstructions}
                </p>
              )}

              <p className="text-xs text-ink-muted">
                This meeting link is intended for eligible members. Please do
                not share it publicly.
              </p>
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

          {/* Event Registration */}
          {event.registrationEnabled && (
            <div className="rounded-2xl border border-red-200/80 bg-[#fdf7f6] p-5 shadow-2xs space-y-4">
              <div className="space-y-1">
                {capacity !== null && capacity !== undefined && (
                  <div className="space-y-3 rounded-xl border border-ivory-200 bg-white p-4">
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

                      <span className={`font-semibold ${remainingSpaces === 0 ? "text-red-700" : "text-emerald-800"
                        }`}>
                        {remainingSpaces} spaces left
                      </span>
                    </div>
                  </div>
                )}
                <h2 className="font-heading text-xl font-semibold text-heritage-950">
                  Event registration
                </h2>

                {event.registrationNote && (
                  <p className="text-xs sm:text-sm text-ink-muted">
                    {event.registrationNote}
                  </p>
                )}

                {event.registrationDeadline && (
                  <p className="text-xs text-ink-muted">
                    Registration deadline:{" "}
                    <span className="font-semibold text-heritage-950">
                      {formatDate(event.registrationDeadline, event.timezone)}
                    </span>
                  </p>
                )}
              </div>

              {registrationLoading ? (
                <div className="flex items-center gap-2 text-sm text-ink-muted">
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-ivory-300 border-t-heritage-800" />
                  Checking your registration...
                </div>
              ) : (
                <>
                  {registrationError && (
                    <div className="rounded-xl border border-red-200 bg-white p-3 text-xs text-red-700">
                      {registrationError}
                    </div>
                  )}

                  {registrationMessage && (
                    <div className="rounded-xl border border-emerald-200 bg-white p-3 text-xs text-emerald-800">
                      {registrationMessage}
                    </div>
                  )}

                  {isRegistered ? (
                    <>
                      <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-[#edf8f1] p-3">
                        <Check size={17} className="shrink-0 text-emerald-700" />

                        <div>
                          <p className="text-sm font-semibold text-emerald-900">
                            You're registered
                          </p>

                          <p className="text-xs text-emerald-800">
                            Your registration for this event is confirmed.
                          </p>
                        </div>
                      </div>

                      {!eventHasEnded && (
                        <button
                          type="button"
                          onClick={handleCancelRegistration}
                          disabled={registrationActionLoading}
                          className="w-full rounded-xl border border-red-200 bg-white px-4 py-3 text-sm font-semibold text-red-700 transition-colors hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          {registrationActionLoading
                            ? "Please wait..."
                            : "Cancel registration"}
                        </button>
                      )}
                    </>
                  ) : registrationClosed ? (
                    <div className="rounded-xl border border-ivory-200 bg-white p-3">
                      <p className="text-sm font-semibold text-heritage-950">
                        Registration is closed
                      </p>

                      <p className="mt-1 text-xs text-ink-muted">
                        Registration is no longer available for this event.
                      </p>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={handleRegister}
                      disabled={registrationActionLoading}
                      className="w-full rounded-xl bg-heritage-800 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-heritage-950 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {registrationActionLoading
                        ? "Registering..."
                        : registration?.status === "cancelled"
                          ? "Register again"
                          : "Register for event"}
                    </button>
                  )}
                </>
              )}
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}

export default EventDetails;
