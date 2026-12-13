import React from "react";
import { Link } from "react-router-dom";
import {
  ChevronRight,
  AlertTriangle,
  CheckCircle2,
  FlaskConical,
  Circle,
} from "lucide-react";
import Container from "./Container.jsx";

const DEFAULT_BREADCRUMBS = [
  { label: "Home", to: "/" },
  { label: "MOGSOSA Events", to: "/events" },
  { label: "Example: Annual General Meeting", to: null },
];

const DEFAULT_BADGES = [
  { id: "status", label: "Upcoming", variant: "upcoming" },
  { id: "registration", label: "Registration open", variant: "open" },
  { id: "demo", label: "Demo", variant: "demo" },
];

function EventHeroBadge({ badge }) {
  if (badge.variant === "upcoming") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-200 bg-[#fbf1f0] px-3.5 py-1 text-xs font-semibold text-heritage-800 shadow-2xs">
        <AlertTriangle size={12} strokeWidth={2} className="shrink-0" />
        <span>{badge.label}</span>
      </span>
    );
  }

  if (badge.variant === "open") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3.5 py-1 text-xs font-semibold text-emerald-800 shadow-2xs">
        <CheckCircle2 size={12} strokeWidth={2} className="shrink-0" />
        <span>{badge.label}</span>
      </span>
    );
  }

  if (badge.variant === "demo") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-200 bg-sky-50 px-3.5 py-1 text-xs font-semibold text-sky-900 shadow-2xs">
        <FlaskConical size={12} strokeWidth={2} className="shrink-0" />
        <span>{badge.label}</span>
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-stone-200 bg-stone-100 px-3.5 py-1 text-xs font-semibold text-stone-700 shadow-2xs">
      <Circle size={10} strokeWidth={2} className="shrink-0" />
      <span>{badge.label}</span>
    </span>
  );
}

function EventDetailHero({
  breadcrumbs = DEFAULT_BREADCRUMBS,
  eyebrow = "EVENT",
  title = "Example: Annual General Meeting",
  description = "An example of a national general meeting, held in person with an online option for members abroad.",
  badges = DEFAULT_BADGES,
  backgroundImage = "/images/aerial-courtyard.webp",
}) {
  return (
    <header className="relative min-h-[380px] sm:min-h-[440px] w-full overflow-hidden bg-heritage-950 text-white pt-24 sm:pt-28 pb-12 sm:pb-14 flex items-center">
      {/* Background Aerial Image */}
      {backgroundImage && (
        <div
          aria-hidden="true"
          className="absolute inset-0 z-0 bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: `url('${backgroundImage}')` }}
        />
      )}

      {/* Dark Heritage Gradient Scrim */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[1] bg-[linear-gradient(180deg,rgb(122_21_21/0.35)_0%,rgb(122_21_21/0.6)_22%,rgb(92_16_16/0.92)_42%,rgb(58_12_12/0.96)_100%)] lg:bg-[linear-gradient(90deg,rgb(74_13_13/0.97)_0%,rgb(122_21_21/0.9)_38%,rgb(122_21_21/0.55)_65%,rgb(122_21_21/0.18)_100%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-[1] h-32 bg-gradient-to-t from-heritage-950/75 to-transparent"
      />

      {/* Foreground Content */}
      <Container size="wide" className="relative z-10 w-full">
        <div className="max-w-3xl space-y-3.5 px-4 sm:px-8 lg:px-12 pt-8 sm:pt-12">
          {/* Breadcrumb Trail */}
          {breadcrumbs?.length > 0 && (
            <nav aria-label="Breadcrumb">
              <ol className="flex flex-wrap items-center gap-1.5 text-xs sm:text-sm font-medium text-white/80">
                {breadcrumbs.map((crumb, index) => {
                  const isLast = index === breadcrumbs.length - 1;
                  return (
                    <li
                      key={`${crumb.label}-${index}`}
                      className="inline-flex items-center gap-1.5"
                    >
                      {crumb.to && !isLast ? (
                        <Link
                          to={crumb.to}
                          className="transition-colors hover:text-gold-300"
                        >
                          {crumb.label}
                        </Link>
                      ) : (
                        <span
                          className={
                            isLast ? "text-white font-semibold" : undefined
                          }
                        >
                          {crumb.label}
                        </span>
                      )}

                      {!isLast && (
                        <ChevronRight
                          size={14}
                          strokeWidth={2}
                          className="text-white/55"
                          aria-hidden="true"
                        />
                      )}
                    </li>
                  );
                })}
              </ol>
            </nav>
          )}

          {/* Gold Eyebrow */}
          {eyebrow && (
            <p className="text-xs sm:text-sm font-semibold uppercase tracking-[0.14em] text-crest-yellow">
              {eyebrow}
            </p>
          )}

          {/* Main Event Title */}
          {title && (
            <h1 className="font-heading text-3xl sm:text-4xl lg:text-5xl font-semibold leading-tight tracking-tight text-white">
              {title}
            </h1>
          )}

          {/* Event Subtitle */}
          {description && (
            <p className="max-w-2xl text-sm sm:text-base lg:text-lg leading-relaxed text-white/85">
              {description}
            </p>
          )}

          {/* Status & Registration Pills Row */}
          {badges?.length > 0 && (
            <div className="flex flex-wrap items-center gap-2.5 pt-2">
              {badges.map((badge) => (
                <EventHeroBadge key={badge.id || badge.label} badge={badge} />
              ))}
            </div>
          )}
        </div>
      </Container>
    </header>
  );
}

export default EventDetailHero;