import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Calendar, Globe, MapPin, Share2, Check } from "lucide-react";
import SiteHeader from "../../components/public/layout/SiteHeader.jsx";
import SiteFooter from "../../components/public/layout/SiteFooter.jsx";
import EventDetailHero from "../../components/public/layout/EventDetailHero.jsx";
import Container from "../../components/public/layout/Container.jsx";
import { EVENTS_LIST } from "../../data/eventsData.js";
import EventDetailSection from "../../sections/public/EventDetailSection.jsx";
import PageTitle from "../../components/public/ui/PageTittle.jsx";

function EventDetailPage({ events = EVENTS_LIST }) {
  const { slug } = useParams();
  const [copied, setCopied] = useState(false);

  const eventItem =
    events.find((item) => item.slug === slug) || events[0];

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
    setCopied(false);
  }, [slug]);

  const handleShare = async () => {
    const shareUrl = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({
          title: eventItem.title,
          text: eventItem.summary,
          url: shareUrl,
        });
      } else if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareUrl);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }
    } catch {
      // Ignore share cancellation
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-ivory-50">
        <PageTitle title={"Events | MOGSOSA"} />

      <SiteHeader />

      <EventDetailHero
        breadcrumbs={[
          { label: "Home", to: "/" },
          { label: "MOGSOSA Events", to: "/events" },
          { label: eventItem.title, to: null },
        ]}
        eyebrow="EVENT"
        title={eventItem.title}
        description={eventItem.summary}
        badges={[
          {
            id: "status",
            label: eventItem.statusLabel,
            variant: eventItem.status === "upcoming" ? "upcoming" : "past",
          },
          ...(eventItem.status === "upcoming"
            ? [{ id: "registration", label: "Registration open", variant: "open" }]
            : []),
          ...(eventItem.isDemo
            ? [{ id: "demo", label: "Demo", variant: "demo" }]
            : []),
        ]}
      />

      <main className="flex-1">
        <EventDetailSection eventItem={eventItem} backTo="/events" />
      </main>

      <SiteFooter />
    </div>
  );
}

export default EventDetailPage;