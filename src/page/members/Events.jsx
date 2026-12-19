import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
    Info,
    Search,
    AlertTriangle,
    HelpCircle,
    FlaskConical,
    Calendar,
    Globe,
    MapPin,
} from "lucide-react";

const DEFAULT_EVENTS = [
    {
        id: "evt-diaspora-2027",
        month: "JAN",
        day: "16",
        year: "2027",
        statusLabel: "Upcoming",
        audienceLabel: "Members only",
        isDemo: true,
        isPast: false,
        title: "Example: Diaspora members' online gathering",
        description:
            "An example online meeting for old students living abroad to connect and hear association updates.",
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
        audienceLabel: null,
        isDemo: true,
        isPast: false,
        title: "Example: Annual General Meeting",
        description:
            "An example of the association's annual general meeting held in person with an online option for members abroad.",
        dateTime: "20 February 2027, 10:00 WAT",
        location: "In person and online: Venue to be confirmed",
        isOnline: false,
        to: "/dashboard/member/events/evt-agm-2027",
    },
    {
        id: "evt-set-1985-reunion-2027",
        month: "APR",
        day: "10",
        year: "2027",
        statusLabel: "Upcoming",
        audienceLabel: "Set of 1985",
        isDemo: true,
        isPast: false,
        title: "Example: Set of 1985 reunion",
        description:
            "An example of a graduating-set reunion organised by its representatives.",
        dateTime: "10 April 2027, 12:00 WAT",
        location: "In person: Ibadan (example)",
        isOnline: false,
        to: "/dashboard/member/events/evt-set-1985-reunion-2027",
    },
    {
        id: "evt-founders-thanksgiving-2026",
        month: "NOV",
        day: "08",
        year: "2026",
        statusLabel: "Past",
        audienceLabel: "Members only",
        isDemo: true,
        isPast: true,
        title: "Example: Founders' Day Thanksgiving",
        description:
            "An example past gathering held for old students and set representatives.",
        dateTime: "8 November 2026, 11:00 WAT",
        location: "In person: School Hall (example)",
        isOnline: false,
        to: "/dashboard/member/events/evt-founders-thanksgiving-2026",
    },
    {
        id: "evt-set-reps-briefing-2026",
        month: "OCT",
        day: "18",
        year: "2026",
        statusLabel: "Past",
        audienceLabel: "Set representatives",
        isDemo: true,
        isPast: true,
        title: "Example: Set representatives briefing",
        description:
            "An example past session for class-set chairmen and appointed verifiers.",
        dateTime: "18 October 2026, 16:00 WAT",
        location: "Online",
        isOnline: true,
        to: "/dashboard/member/events/evt-set-reps-briefing-2026",
    },
];

function Events({ events = DEFAULT_EVENTS }) {
    const [searchQuery, setSearchQuery] = useState("");
    const [activeTab, setActiveTab] = useState("upcoming"); // "upcoming" | "past"

    const upcomingEvents = useMemo(
        () => events.filter((event) => !event.isPast),
        [events]
    );

    const pastEvents = useMemo(
        () => events.filter((event) => event.isPast),
        [events]
    );

    const filteredEvents = useMemo(() => {
        const baseList = activeTab === "upcoming" ? upcomingEvents : pastEvents;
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
                    <Info size={16} strokeWidth={1.9} className="text-heritage-800" />
                    <span>Replies and joining links</span>
                </div>
                <p className="text-xs sm:text-sm text-ink-muted leading-relaxed pl-6">
                    Confirm your place where replies are open. Online joining links are
                    shown only to members who may attend, on each event&apos;s page.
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
                    className={`rounded-lg px-4 py-2 text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${activeTab === "upcoming"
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
                    className={`rounded-lg px-4 py-2 text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${activeTab === "past"
                            ? "bg-white text-heritage-950 shadow-2xs"
                            : "text-ink-muted hover:text-heritage-950"
                        }`}
                >
                    Past ({pastEvents.length})
                </button>
            </div>

            {/* Event Cards Grid */}
            {filteredEvents.length === 0 ? (
                <div className="rounded-2xl border border-ivory-200 bg-white p-6 text-sm text-ink-muted shadow-2xs">
                    No {activeTab} events match your search.
                </div>
            ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                    {filteredEvents.map((event) => {
                        const LocationIcon = event.isOnline ? Globe : MapPin;

                        return (
                            <Link
                                key={event.id}
                                to={event.to || `/dashboard/member/events/${event.id}`}
                                state={{ event }}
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
                                                <span>{event.dateTime}</span>
                                            </p>
                                        )}

                                        {event.location && (
                                            <p className="flex items-center gap-1.5">
                                                <LocationIcon
                                                    size={14}
                                                    className="shrink-0 text-ink-muted"
                                                />
                                                <span className="truncate">{event.location}</span>
                                            </p>
                                        )}
                                    </div>
                                </div>
                            </Link>
                        );
                    })}
                </div>
            )}
        </div>
    );
}

export default Events;