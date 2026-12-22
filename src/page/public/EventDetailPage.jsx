import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";

import SiteHeader from "../../components/public/layout/SiteHeader.jsx";
import SiteFooter from "../../components/public/layout/SiteFooter.jsx";
import EventDetailHero from "../../components/public/layout/EventDetailHero.jsx";
import EventDetailSection from "../../sections/public/EventDetailSection.jsx";
import PageTitle from "../../components/public/ui/PageTittle.jsx";

import { getPublicEventBySlug } from "../../services/admin/eventService.js";

function EventDetailPage() {
  const { slug } = useParams();

  const [eventItem, setEventItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    const fetchEvent = async () => {
      try {
        setLoading(true);
        setError("");
        setEventItem(null);

        const response = await getPublicEventBySlug(slug);

        if (!isMounted) return;

        setEventItem(response.event);
      } catch (err) {
        if (!isMounted) return;

        setError(
          err.message || "Unable to load this event. Please try again."
        );
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchEvent();

    window.scrollTo({ top: 0, behavior: "smooth" });

    return () => {
      isMounted = false;
    };
  }, [slug]);

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col bg-ivory-50">
        <PageTitle title="Loading Event | MOGSOSA" />
        <SiteHeader />
        <main className="flex-1 flex items-center justify-center px-5">
          <p className="text-ink-muted">Loading event details...</p>
        </main>
        <SiteFooter />
      </div>
    );
  }

  if (error || !eventItem) {
    return (
      <div className="min-h-screen flex flex-col bg-ivory-50">
        <PageTitle title="Event Not Found | MOGSOSA" />
        <SiteHeader />
        <main className="flex-1 flex flex-col items-center justify-center px-5 py-20 text-center">
          <h1 className="font-heading text-2xl font-semibold text-heritage-950">
            Event not found
          </h1>
          <p className="mt-3 text-sm text-ink-muted">
            {error || "This event may have been removed or is no longer available."}
          </p>
          <a
            href="/events"
            className="mt-6 rounded-xl bg-heritage-800 px-5 py-3 text-sm font-semibold text-white hover:bg-heritage-900"
          >
            Back to events
          </a>
        </main>
        <SiteFooter />
      </div>
    );
  }

  const eventStatus =
    new Date(eventItem.endAt || eventItem.startAt) < new Date()
      ? "past"
      : "upcoming";

  const statusLabel =
    eventStatus === "upcoming" ? "Upcoming Event" : "Past Event";

  const summary = eventItem.subtitle || eventItem.description || "";

  return (
    <div className="min-h-screen flex flex-col bg-ivory-50">
      <PageTitle title={`${eventItem.title} | MOGSOSA`} />

      <SiteHeader />

      <EventDetailHero
        breadcrumbs={[
          { label: "Home", to: "/" },
          { label: "MOGSOSA Events", to: "/events" },
          { label: eventItem.title, to: null },
        ]}
        eyebrow="EVENT"
        title={eventItem.title}
        description={summary}
        badges={[
          {
            id: "status",
            label: statusLabel,
            variant: eventStatus === "upcoming" ? "upcoming" : "past",
          },
        ]}
      />

      <main className="flex-1">
        <EventDetailSection
          eventItem={{
            ...eventItem,
            id: eventItem._id,
            summary,
            status: eventStatus,
          }}
          backTo="/events"
        />
      </main>

      <SiteFooter />
    </div>
  );
}

export default EventDetailPage;
