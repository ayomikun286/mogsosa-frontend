import React from "react";
import { Link } from "react-router-dom";
import { Circle, HelpCircle } from "lucide-react";
import Container from "./Container.jsx";

const DEFAULT_BREADCRUMBS = [
  { label: "Home", to: "/" },
  { label: "Year Sets", to: "/community/year-sets" },
  { label: "Set of 1983", to: null },
];

const DEFAULT_BADGES = [
  {
    id: "rep-status",
    label: "Representative to be confirmed",
    variant: "rep", // "rep" | "demo" | "custom"
  },
  {
    id: "demo-status",
    label: "Demonstration page",
    variant: "demo",
  },
];

function BadgeIcon({ variant }) {
  if (variant === "demo") {
    return <HelpCircle size={13} strokeWidth={2} className="shrink-0" />;
  }
  return <Circle size={11} strokeWidth={2} className="shrink-0" />;
}

function SetDetailHero({
  breadcrumbs = DEFAULT_BREADCRUMBS,
  eyebrow = "GRADUATING SET",
  title = "Set of 1983",
  description = "Old students who graduated from Moslem Grammar School in 1983.",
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
        <div className="max-w-2xl space-y-3 px-4 sm:px-8 lg:px-12 pt-8 sm:pt-12">
          {/* Breadcrumb Trail */}
          {breadcrumbs?.length > 0 && (
            <nav
              aria-label="Breadcrumb"
              className="flex flex-wrap items-center gap-2 text-xs sm:text-sm font-medium text-white/80"
            >
              {breadcrumbs.map((crumb, index) => {
                const isLast = index === breadcrumbs.length - 1;
                return (
                  <React.Fragment key={`${crumb.label}-${index}`}>
                    {index > 0 && <span className="text-white/45">|</span>}
                    {crumb.to && !isLast ? (
                      <Link
                        to={crumb.to}
                        className="transition-colors hover:text-gold-300"
                      >
                        {crumb.label}
                      </Link>
                    ) : (
                      <span
                        className={isLast ? "text-white font-semibold" : ""}
                      >
                        {crumb.label}
                      </span>
                    )}
                  </React.Fragment>
                );
              })}
            </nav>
          )}

          {/* Eyebrow */}
          {eyebrow && (
            <p className="text-xs sm:text-sm font-semibold uppercase tracking-[0.14em] text-crest-yellow">
              {eyebrow}
            </p>
          )}

          {/* Main Title */}
          {title && (
            <h1 className="font-heading text-3xl sm:text-4xl lg:text-5xl font-semibold leading-tight tracking-tight text-white">
              {title}
            </h1>
          )}

          {/* Subtitle Description */}
          {description && (
            <p className="text-sm sm:text-base lg:text-lg leading-relaxed text-white/85 max-w-xl">
              {description}
            </p>
          )}

          {/* Status Badges Row */}
          {badges?.length > 0 && (
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              {badges.map((badge) => (
                <span
                  key={badge.id || badge.label}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-heritage-950/65 px-3.5 py-1 text-xs font-semibold text-white/95"
                >
                  <BadgeIcon variant={badge.variant} />
                  <span>{badge.label}</span>
                </span>
              ))}
            </div>
          )}
        </div>
      </Container>
    </header>
  );
}

export default SetDetailHero;