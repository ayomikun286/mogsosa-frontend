import React from "react";
import { Link } from "react-router-dom";
import SiteHeader from "../../components/public/layout/SiteHeader.jsx";
import SiteFooter from "../../components/public/layout/SiteFooter.jsx";
import Container from "../../components/public/layout/Container.jsx";

function NotFoundPage({
  logoSrc = "/images/mogsosa-crest.png",
  logoAlt = "Moslem Grammar School Ibadan Old Students Association Crest",
  eyebrow = "PAGE NOT FOUND",
  title = "We could not find that page",
  description = "It may have moved, or it may belong to a part of the MOGSOSA website that is not available yet.",
  ctaLabel = "Return to the home page",
  ctaTo = "/",
}) {
  return (
    <div className="min-h-screen flex flex-col bg-[#fbf7f0]">
     

      <main className="flex flex-1 items-center justify-center py-16 sm:py-24">
        <Container size="narrow">
          <div className="flex flex-col items-center text-center space-y-5">
            {/* School / Association Emblem */}
            {logoSrc && (
              <img
                src={logoSrc}
                alt={logoAlt}
                className="h-30 w-auto sm:h-30 object-contain select-none"
              />
            )}

            {/* Eyebrow */}
            <p className="text-xs sm:text-sm font-semibold uppercase tracking-[0.16em] text-heritage-800">
              {eyebrow}
            </p>

            {/* Main Heading */}
            <h1 className="font-heading text-3xl sm:text-4xl lg:text-[2.6rem] font-semibold tracking-tight text-heritage-950 leading-tight">
              {title}
            </h1>

            {/* Helper Copy */}
            <p className="max-w-md text-sm sm:text-base leading-relaxed text-ink-muted">
              {description}
            </p>

            {/* Primary CTA Button */}
            <div className="pt-2">
              <Link
                to={ctaTo}
                className="inline-flex items-center justify-center rounded-xl bg-heritage-800 px-6 py-3.5 text-sm sm:text-base font-semibold text-white shadow-2xs transition-colors hover:bg-heritage-900"
              >
                {ctaLabel}
              </Link>
            </div>
          </div>
        </Container>
      </main>

    
    </div>
  );
}

export default NotFoundPage;