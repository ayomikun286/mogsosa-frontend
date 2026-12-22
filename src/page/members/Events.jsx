
import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
    Info,
    Search,
    AlertTriangle,
    HelpCircle,
    Calendar,
    Globe,
    MapPin,
} from "lucide-react";

import { getMemberEvents } from "../../services/admin/eventService.js";

// Format an event date using its configured timezone.
const getEventDate = (dateValue, timezone = "Africa/Lagos") => {
    if (!dateValue) return null;

    const date = new Date(dateValue);

    if (Number.isNaN(date.getTime())) return null;

    try {
        return new Intl.DateTimeFormat("en-GB", {
            timeZone: timezone,
            day: "2-digit",
            month: "short",
            year: "numeric",
        }).format(date);
    } catch {
        return new Intl.DateTimeFormat("en-GB", {
            day: "2-digit",
            month: "short",
            year: "numeric",
        }).format(date);
    }
};

const getDateParts = (dateValue, timezone = "Africa/Lagos") => {
    if (!dateValue) {
        return { month: "—", day: "—", year: "—" };
    }

    const date = new Date(dateValue);

    if (Number.isNaN(date.getTime())) {
        return { month: "—", day: "—", year: "—" };
    }

    try {
        const parts = new Intl.DateTimeFormat("en-GB", {
            timeZone: timezone,
            day: "2-digit",
            month: "short",
            year: "numeric",
        }).formatToParts(date);

        const getPart = (type) =>
            parts.find((part) => part.type === type)?.value;

        return {
            month: getPart("month")?.toUpperCase() || "—",
            day: getPart("day") || "—",
            year: getPart("year") || "—",
        };
    } catch {
        return { month: "—", day: "—", year: "—" };
    }
};

const getFormattedDateTime = (startAt, endAt, timezone) => {
    if (!startAt) return null;

    const startDate = new Date(startAt);

    if (Number.isNaN(startDate.getTime())) return null;

    try {
        const dateFormatter = new Intl.DateTimeFormat("en-GB", {
            timeZone: timezone || "Africa/Lagos",
            day: "numeric",
            month: "long",
            year: "numeric",
        });

        const timeFormatter = new Intl.DateTimeFormat("en-GB", {
            timeZone: timezone || "Africa/Lagos",
            hour: "2-digit",
            minute: "2-digit",
            hour12: false,
            timeZoneName: "short",
        });

        const dateLabel = dateFormatter.format(startDate);
        const startTime = timeFormatter.format(startDate);

        if (!endAt) {
            return `${dateLabel}, ${startTime}`;
        }

        const endDate = new Date(endAt);

        if (Number.isNaN(endDate.getTime())) {
            return `${dateLabel}, ${startTime}`;
        }

        const endTime = timeFormatter.format(endDate);

        return `${dateLabel}, ${startTime} – ${endTime}`;
    } catch {
        return getEventDate(startAt, timezone);
    }
};

// Support a venue stored as either a string or an object.
const getVenueLabel = (venue) => {
    if (!venue) return null;

    if (typeof venue === "string") {
        return venue.trim() || null;
    }

    if (typeof venue === "object") {
        const parts = [
            venue.name,
            venue.address,
            venue.city,
            venue.state,
            venue.country,
        ].filter(Boolean);

        return parts.length ? parts.join(", ") : null;
    }

    return null;
};

const getAudienceLabel = (audience) => {
    const labels = {
        everyone: "Everyone",
        verified_members: "Members only",
        executive_only: "Executive only",
        class_set: "Class set",
    };

    return labels[audience] || null;
};

const mapEvent = (event) => {
    const timezone = event.timezone || "Africa/Lagos";
    const dateValue = event.startAt;
    const dateParts = getDateParts(dateValue, timezone);

    const referenceDate = event.endAt || event.startAt;
    const parsedReferenceDate = referenceDate
        ? new Date(referenceDate)
        : null;

    const isPast =
        parsedReferenceDate &&
        !Number.isNaN(parsedReferenceDate.getTime())
            ? parsedReferenceDate.getTime() < Date.now()
            : false;

    const format = event.format?.toLowerCase();
    const isOnline = format === "virtual" || format === "hybrid";

    const venueLabel = getVenueLabel(event.venue);

    let location = null;

    if (format === "virtual") {
        location = "Online";
    } else if (format === "hybrid") {
        location = venueLabel
            ? `${venueLabel} · Online`
            : "In person and online";
    } else {
        location = venueLabel;
    }

    return {
        id: event._id,
        slug: event.slug,
        month: dateParts.month,
        day: dateParts.day,
        year: dateParts.year,
        statusLabel: isPast ? "Past" : "Upcoming",
        audienceLabel: getAudienceLabel(event.audience),
        isPast,
        title: event.title,
        description: event.subtitle || event.description,
        dateTime: getFormattedDateTime(
            event.startAt,
            event.endAt,
            timezone
        ),
        location,
        isOnline,
    };
};

function Events() {
    const [events, setEvents] = useState([]);
    const [searchQuery, setSearchQuery] = useState("");
    const [activeTab, setActiveTab] = useState("upcoming");
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        let isMounted = true;

        const fetchEvents = async () => {
            try {
                setIsLoading(true);
                setError("");

                const response = await getMemberEvents({ limit: 50 });

                if (!isMounted) return;

                const records = Array.isArray(response.events)
                    ? response.events
                    : [];

                setEvents(records.map(mapEvent));
            } catch (err) {
                if (isMounted) {
                    setError(
                        err.message || "Unable to load member events."
                    );
                }
            } finally {
                if (isMounted) {
                    setIsLoading(false);
                }
            }
        };

        fetchEvents();

        return () => {
            isMounted = false;
        };
    }, []);

    const upcomingEvents = useMemo(
        () => events.filter((event) => !event.isPast),
        [events]
    );

    const pastEvents = useMemo(
        () => events.filter((event) => event.isPast),
        [events]
    );

    const filteredEvents = useMemo(() => {
        const baseList =
            activeTab === "upcoming" ? upcomingEvents : pastEvents;

        const q = searchQuery.trim().toLowerCase();

        if (!q) return baseList;

        return baseList.filter(
            (event) =>
                event.title?.toLowerCase().includes(q) ||
                event.description?.toLowerCase().includes(q) ||
                event.location?.toLowerCase().includes(q) ||
                event.audienceLabel?.toLowerCase().includes(q)
        );
    }, [activeTab, upcomingEvents, pastEvents, searchQuery]);

    return (
        <div className="space-y-6">
            {/* Page Header */}
            <div className="space-y-2 pb-6 border-b border-ivory-200">
                <p className="text-xs font-semibold tracking-[0.14em] uppercase text-heritage-800">
                    Member area
                </p>

                <h1 className="font-heading text-3xl sm:text-4xl font-semibold tracking-tight text-heritage-950">
                    Events
                </h1>

                <p className="text-sm sm:text-base text-ink-muted">
                    Upcoming gatherings, including members-only meetings.
                </p>
            </div>

            {/* Replies and Joining Links Callout */}
            <div className="rounded-2xl border border-ivory-200 bg-white px-5 py-4 shadow-2xs space-y-1">
                <div className="flex items-center gap-2 text-sm font-semibold text-heritage-950">
                    <Info
                        size={16}
                        strokeWidth={1.9}
                        className="text-heritage-800"
                    />
                    <span>Replies and joining links</span>
                </div>

                <p className="text-xs sm:text-sm text-ink-muted leading-relaxed pl-6">
                    Confirm your place where replies are open. Online joining
                    links are shown only to members who may attend, on each
                    event&apos;s page.
                </p>
            </div>

            {/* Search Input */}
            <div className="max-w-md">
                <label htmlFor="search-events" className="sr-only">
                    Search events
                </label>

                <div className="relative">
                    <Search
                        size={16}
                        className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-muted"
                    />

                    <input
                        id="search-events"
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search events"
                        className="w-full rounded-xl border border-ivory-300 bg-white py-2.5 pl-10 pr-4 text-sm text-heritage-950 placeholder:text-ink-muted/70 shadow-2xs focus:border-heritage-800 focus:outline-none"
                    />
                </div>
            </div>

            {/* Upcoming / Past Tabs */}
            <div
                role="tablist"
                aria-label="Event schedule status"
                className="inline-flex flex-wrap items-center gap-1 rounded-xl border border-ivory-200 bg-[#f5efe4] p-1"
            >
                <button
                    type="button"
                    role="tab"
                    aria-selected={activeTab === "upcoming"}
                    onClick={() => setActiveTab("upcoming")}
                    className={`rounded-lg px-4 py-2 text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                        activeTab === "upcoming"
                            ? "bg-white text-heritage-950 shadow-2xs"
                            : "text-ink-muted hover:text-heritage-950"
                    }`}
                >
                    Upcoming ({upcomingEvents.length})
                </button>

                <button
                    type="button"
                    role="tab"
                    aria-selected={activeTab === "past"}
                    onClick={() => setActiveTab("past")}
                    className={`rounded-lg px-4 py-2 text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                        activeTab === "past"
                            ? "bg-white text-heritage-950 shadow-2xs"
                            : "text-ink-muted hover:text-heritage-950"
                    }`}
                >
                    Past ({pastEvents.length})
                </button>
            </div>

            {/* Loading State */}
            {isLoading && (
                <div className="rounded-2xl border border-ivory-200 bg-white p-6 text-sm text-ink-muted shadow-2xs">
                    Loading events...
                </div>
            )}

            {/* Error State */}
            {!isLoading && error && (
                <div className="rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-800">
                    {error}
                </div>
            )}

            {/* Event Cards */}
            {!isLoading && !error && (
                filteredEvents.length === 0 ? (
                    <div className="rounded-2xl border border-ivory-200 bg-white p-6 text-sm text-ink-muted shadow-2xs">
                        {events.length === 0
                            ? "There are no events available for your account yet."
                            : `No ${activeTab} events match your search.`}
                    </div>
                ) : (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                        {filteredEvents.map((event) => {
                            const LocationIcon = event.isOnline
                                ? Globe
                                : MapPin;

                            return (
                                <Link
                                    key={event.id}
                                    to={`/dashboard/member/events/${event.slug}`}
                                    className="group flex items-stretch gap-4 rounded-2xl border border-ivory-200/90 bg-white p-5 shadow-2xs transition-all hover:border-heritage-800/35 hover:bg-[#fffdfb]"
                                >
                                    {/* Left Date Box */}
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

                                    {/* Right Event Content */}
                                    <div className="min-w-0 flex-1 space-y-2.5">
                                        <div className="flex flex-wrap items-center gap-1.5 text-xs">
                                            {event.statusLabel && (
                                                <span className="inline-flex items-center gap-1 rounded-full border border-red-200/80 bg-[#fdf3f2] px-2.5 py-0.5 font-semibold text-heritage-800">
                                                    <AlertTriangle size={11} />
                                                    <span>
                                                        {event.statusLabel}
                                                    </span>
                                                </span>
                                            )}

                                            {event.audienceLabel && (
                                                <span className="inline-flex items-center gap-1 rounded-full border border-sky-200 bg-[#f2f7fc] px-2.5 py-0.5 font-medium text-sky-900">
                                                    <HelpCircle size={11} />
                                                    <span>
                                                        {event.audienceLabel}
                                                    </span>
                                                </span>
                                            )}
                                        </div>

                                        <h2 className="font-heading text-xl font-semibold leading-snug text-heritage-950 group-hover:text-heritage-800 transition-colors">
                                            {event.title}
                                        </h2>

                                        {event.description && (
                                            <p className="text-xs sm:text-sm leading-relaxed text-ink-muted">
                                                {event.description}
                                            </p>
                                        )}

                                        <div className="space-y-1.5 pt-1 text-xs text-ink-muted">
                                            {event.dateTime && (
                                                <p className="flex items-center gap-1.5">
                                                    <Calendar
                                                        size={14}
                                                        className="shrink-0 text-ink-muted"
                                                    />
                                                    <span>
                                                        {event.dateTime}
                                                    </span>
                                                </p>
                                            )}

                                            {event.location && (
                                                <p className="flex items-center gap-1.5">
                                                    <LocationIcon
                                                        size={14}
                                                        className="shrink-0 text-ink-muted"
                                                    />
                                                    <span className="truncate">
                                                        {event.location}
                                                    </span>
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                </Link>
                            );
                        })}
                    </div>
                )
            )}
        </div>
    );
}

export default Events;
