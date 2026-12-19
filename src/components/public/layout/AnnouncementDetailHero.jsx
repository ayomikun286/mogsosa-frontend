
import React from "react";
import { Link } from "react-router-dom";
import { ChevronRight, Calendar, Megaphone } from "lucide-react";
import Container from "./Container.jsx";

function AnnouncementDetailHero({
  breadcrumbs = [
    { label: "Home", to: "/" },
    { label: "Announcements", to: "/announcements" },
  ],
  title,
  description,
  priority = "general",
  category = "Announcement",
  publishedAt,
  backgroundImage = "/images/aerial-courtyard.webp",
}) {
  const formattedDate = publishedAt
    ? new Date(publishedAt).toLocaleDateString("en-GB", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "";

  return (
    <header className="relative min-h-[380px] sm:min-h-[440px] w-full overflow-hidden bg-heritage-950 text-white pt-24 sm:pt-28 pb-12 sm:pb-14 flex items-center">
      {backgroundImage && (
        <div
          aria-hidden="true"
          className="absolute inset-0 z-0 bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: `url('${backgroundImage}')` }}
        />
      )}

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[1] bg-[linear-gradient(180deg,rgb(122_21_21/0.35)_0%,rgb(122_21_21/0.65)_22%,rgb(92_16_16/0.93)_55%,rgb(58_12_12/0.97)_100%)] lg:bg-[linear-gradient(90deg,rgb(74_13_13/0.97)_0%,rgb(122_21_21/0.9)_42%,rgb(122_21_21/0.55)_70%,rgb(58_12_12/0.35)_100%)]"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-[1] h-32 bg-gradient-to-t from-heritage-950/75 to-transparent"
      />

      <Container size="wide" className="relative z-10 w-full">
        <div className="max-w-3xl space-y-5 px-4 sm:px-8 lg:px-12 pt-8 sm:pt-12">
          {/* Breadcrumbs */}
          {breadcrumbs.length > 0 && (
            <nav aria-label="Breadcrumb">
              <ol className="flex flex-wrap items-center gap-1.5 text-xs sm:text-sm font-medium text-white/75">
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
                          className="hover:text-gold-300 transition-colors"
                        >
                          {crumb.label}
                        </Link>
                      ) : (
                        <span className={isLast ? "font-semibold text-white" : ""}>
                          {crumb.label}
                        </span>
                      )}

                      {!isLast && (
                        <ChevronRight size={14} className="text-white/50" />
                      )}
                    </li>
                  );
                })}
              </ol>
            </nav>
          )}

          {/* Eyebrow */}
          <div className="flex items-center gap-2 text-crest-yellow">
            <Megaphone size={17} />
            <p className="text-xs sm:text-sm font-semibold uppercase tracking-[0.16em]">
              Official Announcement
            </p>
          </div>

          {/* Title */}
          <h1 className="font-heading text-3xl sm:text-4xl lg:text-5xl font-semibold leading-tight tracking-tight text-white">
            {title}
          </h1>

          {/* Summary */}
          {description && (
            <p className="max-w-2xl text-sm sm:text-base lg:text-lg leading-relaxed text-white/85">
              {description}
            </p>
          )}

          {/* Announcement Metadata */}
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <span className="rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-xs font-semibold capitalize text-white">
              {priority.replaceAll("_", " ")}
            </span>

            <span className="rounded-full border border-gold-300/40 bg-gold-300/10 px-3.5 py-1.5 text-xs font-semibold capitalize text-gold-200">
              {category.replaceAll("_", " ")}
            </span>

            {formattedDate && (
              <span className="inline-flex items-center gap-1.5 text-xs sm:text-sm text-white/75">
                <Calendar size={14} />
                Published {formattedDate}
              </span>
            )}
          </div>
        </div>
      </Container>
    </header>
  );
}

export default AnnouncementDetailHero;
