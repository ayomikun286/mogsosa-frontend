import { CheckCircle2, FlaskConical } from "lucide-react";
import Container from "../../components/public/layout/Container.jsx";

const DEFAULT_VERIFIED_RECORDS = [
  {
    id: "example-verified-photo",
    category: "Photograph",
    dateLabel: "c. 1985",
    statusLabel: "Verified",
    badgeLabel: "Demo",
    title: "Example: A verified photograph record",
    description:
      "A demonstration of how a verified photograph record is published with its caption, date and source.",
    source: "Source: Demonstration record (not a real archive item)",
    image: null,
    placeholderTitle: "Example illustration",
    placeholderSubtitle: "Demonstration image: no real photograph is stored",
  },
];

function VerifiedRecordsSection({
  title = "Verified records",
  subtitle = "Photographs, milestones and memories published after the association checked their facts, source and copyright.",
  records = DEFAULT_VERIFIED_RECORDS,
}) {
  return (
    <section className="py-12 lg:px-12 sm:py-16 bg-ivory-50">
      <Container size="wide">
        <div className="space-y-8 sm:space-y-10">
          {/* Section Header */}
          <div className="max-w-3xl space-y-2.5">
            <h2 className="font-heading text-3xl sm:text-4xl font-semibold tracking-tight text-heritage-950">
              {title}
            </h2>
            <p className="text-sm sm:text-base leading-relaxed text-ink-muted">
              {subtitle}
            </p>
          </div>

          {/* Records Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {records.map((record) => (
              <article
                key={record.id}
                className="flex flex-col overflow-hidden rounded-2xl border border-ivory-300/80 bg-white shadow-2xs"
              >
                {/* Top Media / Dashed Placeholder Box */}
                <div className="p-4 pb-0">
                  {record.image ? (
                    <div className="h-52 sm:h-56 w-full overflow-hidden rounded-lg bg-[#f3ede2]">
                      <img
                        src={record.image}
                        alt={record.title}
                        className="h-full w-full object-cover"
                      />
                    </div>
                  ) : (
                    <div className="flex h-52 sm:h-56 w-full flex-col items-center justify-center rounded-md border border-dashed border-heritage-800/45 bg-[#f3ede2] px-4 text-center">
                      <p className="font-heading text-base sm:text-lg font-semibold text-heritage-950">
                        {record.placeholderTitle || "Example illustration"}
                      </p>
                      {record.placeholderSubtitle && (
                        <p className="mt-1 text-xs text-ink-muted">
                          {record.placeholderSubtitle}
                        </p>
                      )}
                    </div>
                  )}
                </div>

                {/* Card Body */}
                <div className="flex flex-1 flex-col justify-between p-5 sm:p-6 space-y-3.5">
                  <div className="space-y-3">
                    {/* Metadata & Status Pills */}
                    <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm">
                      {record.category && (
                        <span className="font-semibold text-heritage-800">
                          {record.category}
                        </span>
                      )}

                      {record.category && record.dateLabel && (
                        <span className="text-ink-muted" aria-hidden="true">
                          &middot;
                        </span>
                      )}

                      {record.dateLabel && (
                        <span className="text-ink-muted">
                          {record.dateLabel}
                        </span>
                      )}

                      {record.statusLabel && (
                        <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
                          <CheckCircle2 size={12} />
                          <span>{record.statusLabel}</span>
                        </span>
                      )}

                      {record.badgeLabel && (
                        <span className="inline-flex items-center gap-1 rounded-full border border-sky-200 bg-sky-50 px-2.5 py-0.5 text-xs font-semibold text-sky-800">
                          <FlaskConical size={12} />
                          <span>{record.badgeLabel}</span>
                        </span>
                      )}
                    </div>

                    {/* Record Title */}
                    <h3 className="font-heading text-lg sm:text-xl font-semibold text-heritage-950 leading-snug">
                      {record.title}
                    </h3>

                    {/* Description */}
                    <p className="text-sm sm:text-base leading-relaxed text-ink-muted">
                      {record.description}
                    </p>
                  </div>

                  {/* Source Footnote */}
                  {record.source && (
                    <p className="pt-1 text-xs sm:text-sm italic leading-relaxed text-ink-muted/90">
                      {record.source}
                    </p>
                  )}
                </div>
              </article>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}

export default VerifiedRecordsSection;