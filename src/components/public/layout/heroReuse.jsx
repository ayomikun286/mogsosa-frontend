import React from "react";
import { Link } from "react-router-dom";
import Container from "./Container";

const HeroReuse = ({
  pageTitle,
  eyeBrow,
  heroText,
  description,
  breadcrumbLabel,
  breadcrumbTo = "/",
}) => {
  const activeCrumb = breadcrumbLabel || pageTitle;

  return (
    <header className="relative min-h-[380px] sm:min-h-[440px] w-full overflow-hidden bg-heritage-950 text-white pt-24 sm:pt-28 pb-12 sm:pb-14 flex items-center">
      {/* Background Aerial Image */}
      <div
        className="absolute inset-0 z-0 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: "url('/images/aerial-courtyard.webp')" }}
        aria-hidden="true"
      />

      {/* Dark Heritage Gradient Scrim */}
      <div
        className="pointer-events-none absolute inset-0 z-[1] bg-[linear-gradient(180deg,rgb(122_21_21/0.35)_0%,rgb(122_21_21/0.6)_22%,rgb(92_16_16/0.92)_42%,rgb(58_12_12/0.96)_100%)] lg:bg-[linear-gradient(90deg,rgb(74_13_13/0.97)_0%,rgb(122_21_21/0.9)_38%,rgb(122_21_21/0.55)_65%,rgb(122_21_21/0.18)_100%)]"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 z-[1] h-32 bg-gradient-to-t from-heritage-950/75 to-transparent"
        aria-hidden="true"
      />

      {/* Foreground Content */}
      <Container size="wide" className="relative z-10 w-full ">
        <div className="max-w-2xl space-y-3 lg:px-15 pt-12">
          {/* Breadcrumb */}
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-2 text-xs sm:text-sm font-medium text-white/80"
          >
            <Link
              to={breadcrumbTo}
              className="transition-colors hover:text-gold-300"
            >
              Home
            </Link>
            {activeCrumb && (
              <>
                <span className="text-white/45">|</span>
                <span className="">{activeCrumb}</span>
              </>
            )}
          </nav>

          {/* Eyebrow */}
          {eyeBrow && (
            <p className="text-xs sm:text-sm font-bold uppercase tracking-[0.14em] text-crest-yellow">
              {eyeBrow}
            </p>
          )}

          {/* Main Heading */}
          {(heroText || pageTitle) && (
            <h1 className="font-heading text-3xl sm:text-4xl lg:text-5xl font-semibold leading-tight tracking-tight text-white">
              {heroText || pageTitle}
            </h1>
          )}

          {/* Supporting Description */}
          {description && (
            <p className="text-sm sm:text-base lg:text-lg leading-relaxed text-white/85 max-w-xl">
              {description}
            </p>
          )}
        </div>
      </Container>
    </header>
  );
};

export default HeroReuse;