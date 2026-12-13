import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Search,
  AlertTriangle,
  Circle,
  FlaskConical,
  Calendar,
  Globe,
  MapPin,
} from "lucide-react";
import Container from "../../components/public/layout/Container.jsx";
import { EVENTS_LIST } from "../../data/eventsData.js";

function EventStatusPill({ status, label }) {
  if (status === "upcoming") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-200 bg-[#fbf1f0] px-3 py-0.5 text-xs font-semibold text-heritage-800">
        <AlertTriangle size={12} strokeWidth={2} />
        <span>{label}</span>
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-stone-200 bg-stone-100 px-3 py-0.5 text-xs font-semibold text-stone-700">
      <Circle size={10} strokeWidth={2} />
      <span>{label}</span>
    </span>
  );
}

function EventsSection({
  events = EVENTS_LIST,
  defaultTab = "upcoming",
  onSelectEvent = null,
}) {
  const [activeTab, setActiveTab] = useState(defaultTab);
  const [searchQuery, setSearchQuery] = useState("");

  const { upcomingCount, pastCount, filteredEvents } = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const matchesSearch = (eventItem) =>
      !query ||
      eventItem.title.toLowerCase().includes(query) ||
      eventItem.summary.toLowerCase().includes(query) ||
      eventItem.locationLabel.toLowerCase().includes(query) ||
      eventItem.dateTimeLabel.toLowerCase().includes(query);

    const searchMatched = events.filter(matchesSearch);
    const upcoming = searchMatched.filter((e) => e.status === "upcoming");
    const past = searchMatched.filter((e) => e.status === "past");

    return {
      upcomingCount: upcoming.length,
      pastCount: past.length,
      filteredEvents: activeTab === "upcoming" ? upcoming : past,
    };
  }, [events, activeTab, searchQuery]);

  return (
    <section className="py-12 lg:px-15 sm:py-16 bg-ivory-50">
      <Container size="wide">
        <div className="space-y-6 sm:space-y-8">
          {/* Search Input */}
          <div className="relative w-full sm:max-w-sm">
            <Search
              size={16}
              strokeWidth={2}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-muted"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search events"
              aria-label="Search events"
              className="w-full rounded-xl border border-ivory-300 bg-white py-2.5 pl-10 pr-4 text-sm text-heritage-950 placeholder:text-ink-muted/75 focus:border-heritage-800 focus:outline-none"
            />
          </div>

          {/* Segmented Upcoming / Past Toggle */}
          <div
            role="tablist"
            aria-label="Filter events by status"
            className="inline-flex items-center rounded-xl bg-[#efe9df] p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "upcoming"}
              onClick={() => setActiveTab("upcoming")}
              className={`rounded-lg px-4 py-1.5 text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                activeTab === "upcoming"
                  ? "bg-white text-heritage-950 shadow-2xs"
                  : "text-ink-muted hover:text-heritage-950"
              }`}
            >
              Upcoming ({upcomingCount})
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "past"}
              onClick={() => setActiveTab("past")}
              className={`rounded-lg px-4 py-1.5 text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                activeTab === "past"
                  ? "bg-white text-heritage-950 shadow-2xs"
                  : "text-ink-muted hover:text-heritage-950"
              }`}
            >
              Past ({pastCount})
            </button>
          </div>

          {/* 2-Column Clickable Events Grid */}
          {filteredEvents.length > 0 ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {filteredEvents.map((eventItem) => {
                const cardClasses =
                  "group flex items-stretch gap-5 sm:gap-6 rounded-2xl border border-ivory-300/80 bg-white p-5 sm:p-6 shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:border-heritage-800/35 hover:shadow-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-heritage-800";

                const cardInner = (
                  <>
                    {/* Left Date Badge Box */}
                    <div className="flex w-16 sm:w-[4.5rem] shrink-0 flex-col items-center justify-center rounded-xl border border-rose-200/80 bg-[#fbf1f0] px-2 py-4 text-center">
                      <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-heritage-800">
                        {eventItem.monthShort}
                      </span>
                      <span className="font-heading text-2xl sm:text-[1.75rem] font-semibold leading-tight text-heritage-950 my-0.5">
                        {eventItem.day}
                      </span>
                      <span className="text-xs text-ink-muted">
                        {eventItem.year}
                      </span>
                    </div>

                    {/* Right Event Details */}
                    <div className="min-w-0 flex-1 space-y-2.5">
                      {/* Status & Demo Pills */}
                      <div className="flex flex-wrap items-center gap-2">
                        <EventStatusPill
                          status={eventItem.status}
                          label={eventItem.statusLabel}
                        />

                        {eventItem.isDemo && (
                          <span className="inline-flex items-center gap-1 rounded-full border border-sky-200 bg-sky-50 px-2.5 py-0.5 text-xs font-semibold text-sky-800">
                            <FlaskConical size={11} strokeWidth={2} />
                            <span>Demo</span>
                          </span>
                        )}
                      </div>

                      {/* Event Title */}
                      <h3 className="font-heading text-lg sm:text-xl font-semibold text-heritage-950 leading-snug transition-colors group-hover:text-heritage-800">
                        {eventItem.title}
                      </h3>

                      {/* Summary */}
                      <p className="text-sm sm:text-base leading-relaxed text-ink-muted">
                        {eventItem.summary}
                      </p>

                      {/* Date/Time & Location Rows */}
                      <div className="space-y-1.5 pt-1 text-xs sm:text-sm text-ink-muted">
                        <div className="flex items-center gap-2">
                          <Calendar
                            size={15}
                            strokeWidth={1.9}
                            className="shrink-0 text-ink-muted/85"
                          />
                          <span>{eventItem.dateTimeLabel}</span>
                        </div>

                        <div className="flex items-start gap-2">
                          {eventItem.locationType === "online" ? (
                            <Globe
                              size={15}
                              strokeWidth={1.9}
                              className="mt-0.5 shrink-0 text-ink-muted/85"
                            />
                          ) : (
                            <MapPin
                              size={15}
                              strokeWidth={1.9}
                              className="mt-0.5 shrink-0 text-ink-muted/85"
                            />
                          )}
                          <span>{eventItem.locationLabel}</span>
                        </div>
                      </div>
                    </div>
                  </>
                );

                if (onSelectEvent) {
                  return (
                    <button
                      key={eventItem.id}
                      type="button"
                      onClick={() => onSelectEvent(eventItem)}
                      className={`${cardClasses} text-left cursor-pointer`}
                    >
                      {cardInner}
                    </button>
                  );
                }

                return (
                  <Link
                    key={eventItem.id}
                    to={eventItem.to || `/events/${eventItem.slug}`}
                    className={cardClasses}
                  >
                    {cardInner}
                  </Link>
                );
              })}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-ivory-300 bg-white p-10 text-center space-y-2">
              <p className="font-heading text-lg font-semibold text-heritage-950">
                No {activeTab} events match your search
              </p>
              <p className="text-sm text-ink-muted">
                Try clearing the search box or switching between Upcoming and
                Past events.
              </p>
            </div>
          )}
        </div>
      </Container>
    </section>
  );
}

export default EventsSection;