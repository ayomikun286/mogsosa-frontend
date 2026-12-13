import { Link } from "react-router-dom";
import { Lock, Upload } from "lucide-react";
import Container from "../../components/public/layout/Container.jsx";

function ShareArchiveBannerSection({
  phaseLabel = "Planned · Phase 3",
  title = "Share a photograph, document or memory",
  description = "Association officers and class-set representatives can already add records for review. Contributions from all members will open in a later phase. Every item is checked for accuracy, permission and copyright before it is published.",
  primaryButtonLabel = "Submit an item (coming later)",
  primaryDisabled = true,
  onPrimaryClick = null,
  secondaryButtonLabel = "Read our school's story",
  secondaryTo = "/history",
}) {
  return (
    <section className="py-12 lg:px-12 sm:py-16 bg-ivory-50">
      <Container size="wide">
        <div className="rounded-2xl border border-ivory-300/80 bg-[#f6f1e7] p-6 sm:p-8 lg:p-10 shadow-2xs">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6 lg:gap-8">
            {/* Left Copy Block */}
            <div className="max-w-3xl space-y-3">
              {phaseLabel && (
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/80 bg-[#f8f3e8] px-3 py-1 text-xs font-semibold text-heritage-950">
                    <Lock size={12} strokeWidth={2} className="text-heritage-800" />
                    <span>{phaseLabel}</span>
                  </span>
                </div>
              )}

              <h2 className="font-heading text-2xl sm:text-3xl font-semibold tracking-tight text-heritage-950 leading-snug">
                {title}
              </h2>

              <p className="text-sm sm:text-base leading-relaxed text-ink-muted">
                {description}
              </p>
            </div>

            {/* Right Actions Block */}
            <div className="flex flex-col sm:flex-row lg:flex-nowrap items-stretch sm:items-center gap-3 shrink-0">
              <button
                type="button"
                disabled={primaryDisabled}
                onClick={!primaryDisabled ? onPrimaryClick : undefined}
                aria-disabled={primaryDisabled}
                className={`inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3.5 text-sm font-semibold transition-colors whitespace-nowrap ${
                  primaryDisabled
                    ? "cursor-not-allowed bg-[#a57979] text-white/95"
                    : "cursor-pointer bg-heritage-800 text-white hover:bg-heritage-900"
                }`}
              >
                <Upload size={16} strokeWidth={2} />
                <span>{primaryButtonLabel}</span>
              </button>

              {secondaryButtonLabel && secondaryTo && (
                <Link
                  to={secondaryTo}
                  className="inline-flex items-center justify-center rounded-xl border border-ivory-300 bg-white px-5 py-3.5 text-sm font-semibold text-heritage-950 transition-colors hover:bg-ivory-100 whitespace-nowrap"
                >
                  {secondaryButtonLabel}
                </Link>
              )}
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}

export default ShareArchiveBannerSection;